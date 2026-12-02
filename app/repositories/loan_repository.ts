import { type DateTime } from 'luxon';
import db from '@adonisjs/lucid/services/db';
import type { TransactionClientContract } from '@adonisjs/lucid/types/database';
import BaseRepository from '#repositories/base/base_repository';
import Loan from '#models/loan';
import LoanPayment from '#models/loan_payment';
import LoanDocument from '#models/loan_document';
import File from '#models/file';
import User from '#models/user';
import Organization from '#models/organization';
import LoanStatusEnum from '#types/enum/loan_status_enum';
import { computeLoanSchedule, gameToday, resolveLoanStatus } from '#helpers/loan_schedule_helper';

export type LoanInput = {
    organizationId: string | null;
    borrowerId: string | null;
    amount: number;
    weeklyRate: number;
    durationWeeks: number;
    startDate: DateTime;
    note: string | null;
    /** Valuables left as a deposit (with their estimated value), if any. */
    collateralDescription: string | null;
    collateralValue: number | null;
};

export type PaymentInput = { installmentIndex: number; amount: number; weekNumber: number; isHistorical: boolean; recordedById: string | null };

function toColumns(data: LoanInput) {
    return {
        organizationId: data.organizationId,
        borrowerId: data.borrowerId,
        amount: data.amount.toFixed(2),
        weeklyRate: data.weeklyRate.toFixed(3),
        durationWeeks: data.durationWeeks,
        startDate: data.startDate,
        note: data.note,
        collateralDescription: data.collateralDescription,
        collateralValue: data.collateralValue === null ? null : data.collateralValue.toFixed(2),
    };
}

function termsOf(loan: Loan) {
    return { amount: Number(loan.amount), weeklyRate: Number(loan.weeklyRate), durationWeeks: loan.durationWeeks };
}

export default class LoanRepository extends BaseRepository<typeof Loan> {
    constructor() {
        super(Loan);
    }

    /** Loans with their borrower (organization or individual) and payments. */
    private queryWithBorrowers() {
        return Loan.query()
            .preload('borrower', (borrower) => borrower.preload('organization'))
            .preload('organization')
            .preload('documents', (documents) => documents.preload('file').orderBy('created_at', 'asc'))
            .preload('payments', (payments) => payments.orderBy('installment_index', 'asc').orderBy('created_at', 'asc'));
    }

    public async paginate(params: { page: number; perPage: number; sort: string; dir: 'asc' | 'desc'; search?: string; status?: LoanStatusEnum }) {
        const { page, perPage, sort, dir, search, status } = params;
        const allowedSorts: Record<string, string> = { amount: 'amount', startDate: 'start_date', createdAt: 'created_at' };
        const sortColumn = allowedSorts[sort] ?? 'created_at';

        const q = this.queryWithBorrowers();
        if (search) {
            q.where((sub) => {
                sub.whereIn('borrowerId', User.query().whereILike('username', `%${search}%`).select('id')).orWhereIn(
                    'organizationId',
                    Organization.query().whereILike('name', `%${search}%`).select('id'),
                );
            });
        }
        if (status) {
            q.where('status', status);
        }
        q.orderBy(sortColumn, dir).orderBy('created_at', 'desc');

        return q.paginate(page, perPage);
    }

    /** Number of loans per status (statuses without loans are missing). */
    public async countByStatus(): Promise<Record<string, number>> {
        const rows = await Loan.query().select('status').count('* as total').groupBy('status');
        return Object.fromEntries(rows.map((row) => [row.status, Number(row.$extras.total)]));
    }

    /** Upcoming loans whose start date has come are now ongoing. */
    public async refreshStartedLoans(): Promise<void> {
        await Loan.query().where('status', LoanStatusEnum.UPCOMING).where('archived', false).where('startDate', '<=', gameToday().toISODate()!).update({ status: LoanStatusEnum.ONGOING });
    }

    public async findWithRelations(id: string): Promise<Loan> {
        return this.queryWithBorrowers().where('id', id).preload('createdBy').firstOrFail();
    }

    /** Re-derives the status from the start date and what has been paid (cancelled and archived loans keep theirs). */
    private async syncStatus(loan: Loan, trx: TransactionClientContract): Promise<void> {
        const paid = await LoanPayment.query({ client: trx }).where('loanId', loan.id).sum('amount as total').first();
        loan.status = resolveLoanStatus({
            current: loan.status,
            archived: loan.archived,
            startDate: loan.startDate,
            paid: Number(paid?.$extras.total ?? 0),
            totalDue: computeLoanSchedule(termsOf(loan)).totalDue,
        });
        await loan.useTransaction(trx).save();
    }

    /** Creates the loan with its already paid past installments (historical, never taxed), or as an archive when it was already repaid. */
    public async createLoan(
        data: LoanInput,
        options: { createdById: string; archived: boolean; historicalPayments: Omit<PaymentInput, 'isHistorical' | 'recordedById'>[]; documentFileIds?: string[] },
    ): Promise<Loan> {
        return db.transaction(async (trx) => {
            const loan = await Loan.create({ ...toColumns(data), archived: options.archived, status: LoanStatusEnum.UPCOMING, createdById: options.createdById }, { client: trx });
            for (const payment of options.archived ? [] : options.historicalPayments) {
                await LoanPayment.create(
                    {
                        loanId: loan.id,
                        installmentIndex: payment.installmentIndex,
                        amount: payment.amount.toFixed(2),
                        weekNumber: payment.weekNumber,
                        isHistorical: true,
                        recordedById: options.createdById,
                    },
                    { client: trx },
                );
            }
            for (const fileId of options.documentFileIds ?? []) {
                await LoanDocument.create({ loanId: loan.id, fileId, uploadedById: options.createdById }, { client: trx });
            }
            await this.syncStatus(loan, trx);
            return loan;
        });
    }

    public async updateLoan(id: string, data: LoanInput): Promise<Loan> {
        return db.transaction(async (trx) => {
            const loan = await Loan.query({ client: trx }).where('id', id).forUpdate().firstOrFail();
            loan.merge(toColumns(data));
            await this.syncStatus(loan, trx);
            return loan;
        });
    }

    /** Cancels the loan, or reopens a cancelled one (its status then follows its dates and payments again). */
    public async setCancelled(id: string, cancelled: boolean): Promise<void> {
        await db.transaction(async (trx) => {
            const loan = await Loan.query({ client: trx }).where('id', id).forUpdate().firstOrFail();
            loan.status = cancelled ? LoanStatusEnum.CANCELLED : LoanStatusEnum.UPCOMING;
            await this.syncStatus(loan, trx);
        });
    }

    public async addPayment(loanId: string, payment: PaymentInput): Promise<void> {
        await db.transaction(async (trx) => {
            const loan = await Loan.query({ client: trx }).where('id', loanId).forUpdate().firstOrFail();
            await LoanPayment.create(
                {
                    loanId,
                    installmentIndex: payment.installmentIndex,
                    amount: payment.amount.toFixed(2),
                    weekNumber: payment.weekNumber,
                    isHistorical: payment.isHistorical,
                    recordedById: payment.recordedById,
                },
                { client: trx },
            );
            await this.syncStatus(loan, trx);
        });
    }

    public async deletePayment(loanId: string, paymentId: string): Promise<void> {
        await db.transaction(async (trx) => {
            const loan = await Loan.query({ client: trx }).where('id', loanId).forUpdate().firstOrFail();
            const payment = await LoanPayment.query({ client: trx }).where('id', paymentId).where('loanId', loanId).firstOrFail();
            await payment.useTransaction(trx).delete();
            await this.syncStatus(loan, trx);
        });
    }

    public async totalPaid(loanId: string): Promise<number> {
        const paid = await LoanPayment.query().where('loanId', loanId).sum('amount as total').first();
        return Number(paid?.$extras.total ?? 0);
    }

    /** Deletes the loan with its payments and documents; returns the storage paths of the documents' files, to remove from disk. */
    public async delete(id: string): Promise<string[]> {
        return db.transaction(async (trx) => {
            const loan = await Loan.query({ client: trx })
                .where('id', id)
                .preload('documents', (documents) => documents.preload('file'))
                .firstOrFail();
            const paths = loan.documents.map((document) => document.file.path);
            const fileIds = loan.documents.map((document) => document.fileId);
            await loan.useTransaction(trx).delete();
            if (fileIds.length) await File.query({ client: trx }).whereIn('id', fileIds).delete();
            return paths;
        });
    }

    public async findOrFail(id: string): Promise<Loan> {
        return Loan.findOrFail(id);
    }

    public async attachDocuments(loanId: string, fileIds: string[], uploadedById: string): Promise<void> {
        await db.transaction(async (trx) => {
            for (const fileId of fileIds) {
                await LoanDocument.create({ loanId, fileId, uploadedById }, { client: trx });
            }
        });
    }

    public async findDocument(loanId: string, documentId: string): Promise<LoanDocument> {
        return LoanDocument.query().where('id', documentId).where('loanId', loanId).preload('file').firstOrFail();
    }

    public async countDocuments(loanId: string): Promise<number> {
        const row = await LoanDocument.query().where('loanId', loanId).count('* as total').first();
        return Number(row?.$extras.total ?? 0);
    }

    /** Deletes the document and its file row; returns the file's storage path, to remove from disk. */
    public async deleteDocument(loanId: string, documentId: string): Promise<string> {
        return db.transaction(async (trx) => {
            const document = await LoanDocument.query({ client: trx }).where('id', documentId).where('loanId', loanId).preload('file').firstOrFail();
            const path = document.file.path;
            await document.useTransaction(trx).delete();
            await File.query({ client: trx }).where('id', document.fileId).delete();
            return path;
        });
    }

    public async existsForBorrower(borrowerId: string): Promise<boolean> {
        return (await Loan.query().where('borrowerId', borrowerId).first()) !== null;
    }

    public async existsForOrganization(organizationId: string): Promise<boolean> {
        return (await Loan.query().where('organizationId', organizationId).first()) !== null;
    }

    /** Loans whose money actually went out (ongoing or repaid, archives excluded), with their payments: the capital's loan side. */
    public async disbursedWithPayments(): Promise<Loan[]> {
        return Loan.query().whereIn('status', [LoanStatusEnum.ONGOING, LoanStatusEnum.REPAID]).where('archived', false).preload('payments');
    }

    public async countOngoing(): Promise<number> {
        const row = await Loan.query().where('status', LoanStatusEnum.ONGOING).count('* as total').first();
        return Number(row?.$extras.total ?? 0);
    }

    /** Principal promised to upcoming loans: money already committed, not available to lend any more. */
    public async upcomingCommitments(): Promise<number> {
        const row = await Loan.query().where('status', LoanStatusEnum.UPCOMING).sum('amount as total').first();
        return Number(row?.$extras.total ?? 0);
    }

    /**
     * Interest collected per game week: the interest share of every payment received in that week. Historical payments
     * (entered afterwards for a loan that was already running) only count for what is left to pay, never here.
     */
    public async weeklyInterest(): Promise<Map<number, number>> {
        const payments = await LoanPayment.query().where('isHistorical', false).preload('loan');
        const interestByWeek = new Map<number, number>();
        for (const payment of payments) {
            const { interestShare } = computeLoanSchedule(termsOf(payment.loan));
            interestByWeek.set(payment.weekNumber, (interestByWeek.get(payment.weekNumber) ?? 0) + Number(payment.amount) * interestShare);
        }
        return new Map([...interestByWeek].map(([week, interest]) => [week, Math.round(interest * 100) / 100]));
    }
}
