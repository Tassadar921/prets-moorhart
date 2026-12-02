import type Loan from '#models/loan';
import type LoanStatusEnum from '#types/enum/loan_status_enum';
import { BaseTransformer } from '@adonisjs/core/transformers';
import { getWeekNumber } from '#helpers/game_week_helper';
import { computeLoanSchedule, dueInstallmentsCount, installmentDueDate } from '#helpers/loan_schedule_helper';

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

export default class LoanTransformer extends BaseTransformer<Loan> {
    toObject() {
        const loan = this.resource;
        const amount = Number(loan.amount);
        const weeklyRate = Number(loan.weeklyRate);
        const schedule = computeLoanSchedule({ amount, weeklyRate, durationWeeks: loan.durationWeeks });
        const payments = loan.payments ?? [];
        const paid = round2(payments.reduce((sum, payment) => sum + Number(payment.amount), 0));

        return {
            id: loan.id,
            borrowerType: (loan.organizationId ? 'organization' : 'individual') as 'organization' | 'individual',
            organizationId: loan.organizationId,
            borrowerId: loan.borrowerId,
            /** Organization name, or the individual's username. */
            borrowerName: loan.organization?.name ?? loan.borrower?.username ?? null,
            /** For an individual who belongs to an organization: that organization. */
            borrowerOrganization: loan.organizationId ? null : (loan.borrower?.organization?.name ?? null),
            amount,
            weeklyRate,
            durationWeeks: loan.durationWeeks,
            installment: schedule.installment,
            totalDue: schedule.totalDue,
            totalInterest: schedule.totalInterest,
            paid: loan.archived ? schedule.totalDue : paid,
            remaining: loan.archived ? 0 : round2(Math.max(0, schedule.totalDue - paid)),
            startDate: loan.startDate.toISODate()!,
            endDate: installmentDueDate(loan.startDate, loan.durationWeeks).toISODate()!,
            dueInstallments: dueInstallmentsCount(loan.startDate, loan.durationWeeks),
            status: loan.status as LoanStatusEnum,
            archived: loan.archived,
            note: loan.note,
            collateralDescription: loan.collateralDescription,
            collateralValue: loan.collateralValue === null ? null : Number(loan.collateralValue),
            documents: (loan.documents ?? []).map((document) => ({
                id: document.id,
                name: document.file.originalName,
                mimeType: document.file.mimeType,
                size: document.file.size,
                isImage: document.file.mimeType.startsWith('image/'),
                createdAt: document.createdAt.toISO()!,
            })),
            createdByUsername: loan.createdBy?.username ?? null,
            createdAt: loan.createdAt.toISO()!,
            updatedAt: loan.updatedAt?.toISO() ?? null,
        };
    }

    /** Weekly schedule with what was paid on each installment (detail page). */
    toSchedule() {
        const loan = this.resource;
        const payments = loan.payments ?? [];

        return Array.from({ length: loan.durationWeeks }, (_, position) => {
            const index = position + 1;
            const dueDate = installmentDueDate(loan.startDate, index);
            const installmentPayments = payments.filter((payment) => payment.installmentIndex === index);

            return {
                index,
                dueDate: dueDate.toISODate()!,
                weekNumber: getWeekNumber(dueDate),
                paid: round2(installmentPayments.reduce((sum, payment) => sum + Number(payment.amount), 0)),
                payments: installmentPayments.map((payment) => ({
                    id: payment.id,
                    amount: Number(payment.amount),
                    weekNumber: payment.weekNumber,
                    isHistorical: payment.isHistorical,
                    createdAt: payment.createdAt.toISO()!,
                })),
            };
        });
    }
}
