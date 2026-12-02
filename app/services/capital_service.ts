import { DateTime } from 'luxon';
import CapitalMovementRepository from '#repositories/capital_movement_repository';
import CompanyExpenseRepository from '#repositories/company_expense_repository';
import LoanRepository from '#repositories/loan_repository';
import WeeklyTaxService from '#services/weekly_tax_service';
import WeeklyTaxRecordRepository from '#repositories/weekly_tax_record_repository';
import CapitalMovementTypeEnum from '#types/enum/capital_movement_type_enum';
import { getWeekNumber } from '#helpers/game_week_helper';
import { computeLoanSchedule } from '#helpers/loan_schedule_helper';

export type CapitalWeek = {
    weekNumber: number;
    /** Capital at the end of the week: cash + outstanding. */
    capital: number;
    /** Principal still owed on the loans that went out. */
    outstanding: number;
    /** Money in hand. */
    cash: number;
    /** Owners' contributions minus withdrawals during the week (not a performance of the business). */
    netContributions: number;
    /** Whether any money moved during the week. */
    hasActivity: boolean;
};

export type CapitalOverview = CapitalWeek & {
    /** Principal promised to upcoming loans. */
    upcomingCommitments: number;
    /** What can be lent right now: cash not already promised to upcoming loans. */
    available: number;
    ongoingLoans: number;
    /** Last full week compared with the one before (null until there are two weeks to compare). */
    lastWeek: WeekComparison | null;
};

export type WeekComparison = {
    weekNumber: number;
    capital: number;
    previousWeekNumber: number;
    previousCapital: number;
    /** Capital variation, in % of the previous week's capital. */
    change: number | null;
    /** Same, without the owners' contributions/withdrawals of the week: what the business itself made. */
    performance: number | null;
};

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

function add(map: Map<number, number>, week: number, amount: number): void {
    map.set(week, (map.get(week) ?? 0) + amount);
}

/**
 * Follows the company's capital week by week, from every money movement:
 *   cash  = contributions − withdrawals − principal lent + payments received − expenses − tax
 *   outstanding = principal lent − principal share of the payments (each payment repays principal and interest in the loan's proportion)
 *   capital = cash + outstanding, so it only moves with the profit after tax and the owners' contributions/withdrawals.
 * Archived loans (entered already repaid) and cancelled ones never moved money here; upcoming ones have not yet.
 */
export default class CapitalService {
    constructor(
        private readonly loanRepository: LoanRepository = new LoanRepository(),
        private readonly capitalMovementRepository: CapitalMovementRepository = new CapitalMovementRepository(),
        private readonly companyExpenseRepository: CompanyExpenseRepository = new CompanyExpenseRepository(),
        private readonly weeklyTaxService: WeeklyTaxService = new WeeklyTaxService(),
        private readonly weeklyTaxRecordRepository: WeeklyTaxRecordRepository = new WeeklyTaxRecordRepository(),
    ) {}

    /**
     * End-of-week figures from `fromWeek` to `toWeek` (everything before is carried over). `taxOverrides` replaces the
     * tax of some weeks, e.g. the one being closed with its new reductions.
     */
    public async weeklySeries(fromWeek: number, toWeek: number, taxOverrides: Map<number, number> = new Map()): Promise<CapitalWeek[]> {
        const [loans, movements, expenseTotals, taxByWeek] = await Promise.all([
            this.loanRepository.disbursedWithPayments(),
            this.capitalMovementRepository.all(),
            this.companyExpenseRepository.getWeeklyTotals(),
            this.weeklyTaxService.taxByWeek(),
        ]);
        for (const [week, tax] of taxOverrides) taxByWeek.set(week, tax);

        const cashFlow = new Map<number, number>();
        const outstandingFlow = new Map<number, number>();
        const contributions = new Map<number, number>();
        const active = new Set<number>();

        for (const movement of movements) {
            const week = getWeekNumber(movement.occurredOn);
            const amount = Number(movement.amount) * (movement.type === CapitalMovementTypeEnum.DEPOSIT ? 1 : -1);
            add(cashFlow, week, amount);
            add(contributions, week, amount);
            active.add(week);
        }
        for (const loan of loans) {
            const amount = Number(loan.amount);
            const { interestShare } = computeLoanSchedule({ amount, weeklyRate: Number(loan.weeklyRate), durationWeeks: loan.durationWeeks });
            const startWeek = getWeekNumber(loan.startDate);
            add(cashFlow, startWeek, -amount);
            add(outstandingFlow, startWeek, amount);
            active.add(startWeek);
            for (const payment of loan.payments) {
                const paid = Number(payment.amount);
                add(cashFlow, payment.weekNumber, paid);
                add(outstandingFlow, payment.weekNumber, -paid * (1 - interestShare));
                active.add(payment.weekNumber);
            }
        }
        for (const { weekNumber, totalAmount } of expenseTotals) {
            add(cashFlow, weekNumber, -totalAmount);
            active.add(weekNumber);
        }
        for (const [weekNumber, tax] of taxByWeek) {
            if (weekNumber > toWeek) continue;
            add(cashFlow, weekNumber, -tax);
        }

        const firstWeek = Math.min(fromWeek, ...cashFlow.keys(), ...outstandingFlow.keys());
        let cash = 0;
        let outstanding = 0;
        const series: CapitalWeek[] = [];
        for (let week = firstWeek; week <= toWeek; week++) {
            cash += cashFlow.get(week) ?? 0;
            outstanding += outstandingFlow.get(week) ?? 0;
            if (week < fromWeek) continue;
            const roundedOutstanding = round2(Math.max(0, outstanding));
            series.push({
                weekNumber: week,
                cash: round2(cash),
                outstanding: roundedOutstanding,
                capital: round2(cash + roundedOutstanding),
                netContributions: round2(contributions.get(week) ?? 0),
                hasActivity: active.has(week),
            });
        }
        return series;
    }

    public async forWeek(weekNumber: number, taxOverrides?: Map<number, number>): Promise<CapitalWeek> {
        const [week] = await this.weeklySeries(weekNumber, weekNumber, taxOverrides);
        return week;
    }

    /** Where the capital stands right now (end of the running week so far). */
    public async overview(): Promise<CapitalOverview> {
        const currentWeek = getWeekNumber(DateTime.now());
        await this.loanRepository.refreshStartedLoans();
        const [series, records, upcomingCommitments, ongoingLoans] = await Promise.all([
            this.weeklySeries(currentWeek - 2, currentWeek),
            this.weeklyTaxRecordRepository.allByWeek(),
            this.loanRepository.upcomingCommitments(),
            this.loanRepository.countOngoing(),
        ]);
        const [previous, last, week] = series;

        // Closed weeks compare with their frozen capital, like the dashboard's recap.
        const capitalAt = (entry: CapitalWeek) => {
            const record = records.get(entry.weekNumber);
            return record && record.capital !== null ? Number(record.capital) : entry.capital;
        };
        let lastWeek: WeekComparison | null = null;
        if (previous.weekNumber >= 1) {
            const capital = capitalAt(last);
            const previousCapital = capitalAt(previous);
            const percent = (delta: number) => (previousCapital > 0 ? round2((delta / previousCapital) * 100) : null);
            lastWeek = {
                weekNumber: last.weekNumber,
                capital,
                previousWeekNumber: previous.weekNumber,
                previousCapital,
                change: percent(capital - previousCapital),
                performance: percent(capital - previousCapital - last.netContributions),
            };
        }

        return { ...week, upcomingCommitments, available: round2(Math.max(0, week.cash - upcomingCommitments)), ongoingLoans, lastWeek };
    }
}
