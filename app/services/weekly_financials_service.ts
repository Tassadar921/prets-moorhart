import CompanyExpenseRepository from '#repositories/company_expense_repository';
import LoanRepository from '#repositories/loan_repository';

export type WeeklyFinancials = {
    weekNumber: number;
    /** Revenue of the week: the interest collected on loan payments received that week. */
    revenue: number;
    /** Expenses recorded for the week. */
    expenses: number;
    /** Taxable profit of the week: revenue minus expenses. */
    profit: number;
};

/**
 * Single source of the weekly figures the dashboard and the tax system work from.
 *
 * Revenue is the interest share of the loan payments received each week (principal coming back is not income, and
 * payments entered afterwards for already running loans are never counted); expenses come from the expenses section.
 */
export default class WeeklyFinancialsService {
    constructor(
        private readonly companyExpenseRepository: CompanyExpenseRepository = new CompanyExpenseRepository(),
        private readonly loanRepository: LoanRepository = new LoanRepository(),
    ) {}

    /** Revenue per week number. */
    protected async weeklyRevenue(): Promise<Map<number, number>> {
        return this.loanRepository.weeklyInterest();
    }

    public async allWeeks(): Promise<WeeklyFinancials[]> {
        const [revenueByWeek, expenseTotals] = await Promise.all([this.weeklyRevenue(), this.companyExpenseRepository.getWeeklyTotals()]);
        const expensesByWeek = new Map(expenseTotals.map((entry) => [entry.weekNumber, entry.totalAmount]));
        const weekNumbers = new Set([...revenueByWeek.keys(), ...expensesByWeek.keys()]);

        return [...weekNumbers].map((weekNumber) => {
            const revenue = revenueByWeek.get(weekNumber) ?? 0;
            const expenses = expensesByWeek.get(weekNumber) ?? 0;
            return { weekNumber, revenue, expenses, profit: revenue - expenses };
        });
    }

    public async forWeek(weekNumber: number): Promise<WeeklyFinancials> {
        const weeks = await this.allWeeks();
        return weeks.find((week) => week.weekNumber === weekNumber) ?? { weekNumber, revenue: 0, expenses: 0, profit: 0 };
    }
}
