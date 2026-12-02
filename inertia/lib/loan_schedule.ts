/** Same computation as the server's (app/helpers/loan_schedule_helper.ts): keep both in step. */

export type LoanSchedule = { installment: number; totalDue: number; totalInterest: number };

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

/** Weekly annuity: the rate applies every week on what is still owed; without interest the principal is split evenly. */
export function computeLoanSchedule(amount: number, weeklyRate: number, durationWeeks: number): LoanSchedule | null {
    if (!(amount > 0) || !(durationWeeks >= 1) || !(weeklyRate >= 0)) return null;
    const rate = weeklyRate / 100;
    const weeks = Math.round(durationWeeks);
    const installment = round2(rate === 0 ? amount / weeks : (amount * rate) / (1 - Math.pow(1 + rate, -weeks)));
    const totalDue = round2(installment * weeks);
    return { installment, totalDue, totalInterest: round2(Math.max(0, totalDue - amount)) };
}

/** Calendar date ("YYYY-MM-DD") moved by a number of days, computed in UTC so it never slips a day. */
export function addDays(isoDate: string, days: number): string {
    const [year, month, day] = isoDate.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** Installment `index` (1-based) falls due `index` weeks after the start. */
export function installmentDueDate(startDate: string, index: number): string {
    return addDays(startDate, index * 7);
}

/** Number of installments already due on `today`, capped by the duration. */
export function dueInstallmentsCount(startDate: string, durationWeeks: number, today: string): number {
    const days = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / 86_400_000);
    return Math.min(durationWeeks, Math.max(0, Math.floor(days / 7)));
}
