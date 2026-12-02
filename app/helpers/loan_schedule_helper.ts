import { DateTime } from 'luxon';
import { GAME_TIMEZONE } from '#helpers/game_week_helper';
import LoanStatusEnum from '#types/enum/loan_status_enum';

/** Same computation as the front end's (inertia/lib/loan_schedule.ts): keep both in step. */

export type LoanTerms = { amount: number; weeklyRate: number; durationWeeks: number };

export type LoanSchedule = {
    /** Fixed weekly installment ("hebdalité"). */
    installment: number;
    /** What the borrower pays back in total: installment × number of weeks. */
    totalDue: number;
    totalInterest: number;
    /** Share of every payment that is interest (the rest repays the principal): totalInterest / totalDue. */
    interestShare: number;
};

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

/**
 * Weekly annuity: the rate applies every week on what is still owed, and the installment is the constant amount that
 * pays everything back in `durationWeeks` weeks. Without interest, the principal is simply split evenly.
 */
export function computeLoanSchedule({ amount, weeklyRate, durationWeeks }: LoanTerms): LoanSchedule {
    const rate = weeklyRate / 100;
    const weeks = Math.max(1, Math.round(durationWeeks));
    const installment = round2(rate === 0 ? amount / weeks : (amount * rate) / (1 - Math.pow(1 + rate, -weeks)));
    const totalDue = round2(installment * weeks);
    const totalInterest = round2(Math.max(0, totalDue - amount));

    return { installment, totalDue, totalInterest, interestShare: totalDue > 0 ? totalInterest / totalDue : 0 };
}

/** Today as a calendar day in the game's timezone, anchored at UTC midnight like DATE columns are compared. */
export function gameToday(): DateTime {
    return DateTime.fromISO(DateTime.now().setZone(GAME_TIMEZONE).toISODate()!, { zone: 'utc' });
}

function asCalendarDay(date: DateTime): DateTime {
    return DateTime.fromISO(date.toISODate()!, { zone: 'utc' });
}

/** Installment `index` (1-based) falls due `index` weeks after the start. */
export function installmentDueDate(startDate: DateTime, index: number): DateTime {
    return asCalendarDay(startDate).plus({ weeks: index });
}

/** Number of installments already due on `today` (due date reached), capped by the duration. */
export function dueInstallmentsCount(startDate: DateTime, durationWeeks: number, today: DateTime = gameToday()): number {
    const days = Math.floor(today.diff(asCalendarDay(startDate), 'days').days);
    return Math.min(durationWeeks, Math.max(0, Math.floor(days / 7)));
}

/**
 * Status following the loan's state: cancelled stays cancelled, an archive stays repaid, a loan whose payments cover
 * the total is repaid, otherwise it is upcoming until its start date and ongoing from then on.
 */
export function resolveLoanStatus(params: { current: string; archived: boolean; startDate: DateTime; paid: number; totalDue: number; today?: DateTime }): LoanStatusEnum {
    if (params.current === LoanStatusEnum.CANCELLED) return LoanStatusEnum.CANCELLED;
    if (params.archived) return LoanStatusEnum.REPAID;
    if (params.totalDue > 0 && round2(params.paid) >= params.totalDue) return LoanStatusEnum.REPAID;
    return asCalendarDay(params.startDate) > (params.today ?? gameToday()) ? LoanStatusEnum.UPCOMING : LoanStatusEnum.ONGOING;
}
