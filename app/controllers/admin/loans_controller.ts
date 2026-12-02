import { type HttpContext } from '@adonisjs/core/http';
import { DateTime } from 'luxon';
import logger from '@adonisjs/core/services/logger';
import LoanRepository, { type LoanInput } from '#repositories/loan_repository';
import UserRepository from '#repositories/user_repository';
import OrganizationRepository from '#repositories/organization_repository';
import LoanTransformer from '#transformers/loan_transformer';
import LoanStatusEnum from '#types/enum/loan_status_enum';
import UserRoleEnum from '#types/enum/user_role_enum';
import { getWeekNumber } from '#helpers/game_week_helper';
import { computeLoanSchedule, dueInstallmentsCount, gameToday, installmentDueDate } from '#helpers/loan_schedule_helper';
import { cancelLoanValidator, indexLoanValidator, storeLoanDocumentsValidator, storeLoanPaymentValidator, storeLoanValidator, updateLoanValidator } from '#validators/admin/loans';
import FileRepository from '#repositories/file_repository';
import CapitalService from '#services/capital_service';
import { deletePrivateFile, privateFilePath, storePrivateUploadedFile } from '#helpers/file_storage_helper';
import type { Infer } from '@vinejs/vine/types';

const PER_PAGE = 20;

type LoanPayload = Infer<typeof updateLoanValidator>;
type Failure = { input: null; error: string };

export default class LoansController {
    constructor(
        private readonly loanRepository: LoanRepository = new LoanRepository(),
        private readonly userRepository: UserRepository = new UserRepository(),
        private readonly organizationRepository: OrganizationRepository = new OrganizationRepository(),
        private readonly fileRepository: FileRepository = new FileRepository(),
        private readonly capitalService: CapitalService = new CapitalService(),
    ) {}

    /** Moves uploaded guarantee documents to private storage and records them; returns the file ids. */
    private async persistDocuments(documents: { clientName: string; type?: string; subtype?: string; size: number; extname?: string; move: (...args: any[]) => Promise<void> }[]): Promise<string[]> {
        const fileIds: string[] = [];
        for (const document of documents) {
            const path = await storePrivateUploadedFile(document, 'loan_documents');
            const file = await this.fileRepository.create({ path, originalName: document.clientName, mimeType: `${document.type}/${document.subtype}`, size: document.size });
            fileIds.push(file.id);
        }
        return fileIds;
    }

    private async discardFiles(fileIds: string[]): Promise<void> {
        for (const fileId of fileIds) {
            const file = await this.fileRepository.find(fileId);
            if (!file) continue;
            await deletePrivateFile(file.path);
            await file.delete();
        }
    }

    /** Organizations and individual clients a loan can be granted to; disabled ones are flagged (kept for the current borrower of a loan). */
    private async borrowerOptions() {
        const [organizations, individuals] = await Promise.all([this.organizationRepository.all(), this.userRepository.findBorrowers()]);
        return {
            organizations: organizations.map((organization) => ({ id: organization.id, name: organization.name, enabled: organization.enabled })),
            individuals: individuals.map((user) => ({ id: user.id, name: user.username, organization: user.organization?.name ?? null, enabled: user.enabled })),
        };
    }

    /** Checks what the validator can't (calendar date, borrower exists and fits its kind); the error key when invalid. */
    private async toLoanInput(data: LoanPayload): Promise<{ input: LoanInput; error: null } | Failure> {
        const startDate = DateTime.fromISO(data.startDate, { zone: 'utc' });
        if (!startDate.isValid) return { input: null, error: 'invalidDate' };

        let organizationId: string | null = null;
        let borrowerId: string | null = null;
        if (data.borrowerType === 'organization') {
            const organization = data.organizationId ? await this.organizationRepository.find(data.organizationId) : null;
            if (!organization) return { input: null, error: 'invalidBorrower' };
            organizationId = organization.id;
        } else {
            const borrower = data.borrowerId ? await this.userRepository.find(data.borrowerId) : null;
            if (!borrower || borrower.role !== UserRoleEnum.CLIENT) return { input: null, error: 'invalidBorrower' };
            borrowerId = borrower.id;
        }

        // Valuables as a deposit: described, and worth at least what the borrower will pay back in total.
        const collateralDescription = data.collateralDescription?.length ? data.collateralDescription : null;
        const collateralValue = collateralDescription ? (data.collateralValue ?? null) : null;
        if (collateralDescription && collateralValue === null) return { input: null, error: 'collateralValueRequired' };
        const { totalDue } = computeLoanSchedule({ amount: data.amount, weeklyRate: data.weeklyRate, durationWeeks: data.durationWeeks });
        if (collateralValue !== null && Math.round(collateralValue * 100) < Math.round(totalDue * 100)) return { input: null, error: 'collateralTooLow' };

        return {
            input: {
                organizationId,
                borrowerId,
                amount: data.amount,
                weeklyRate: data.weeklyRate,
                durationWeeks: data.durationWeeks,
                startDate,
                note: data.note?.length ? data.note : null,
                collateralDescription,
                collateralValue,
            },
            error: null,
        };
    }

    public async index({ inertia, request }: HttpContext) {
        const { page, sort, dir, search, status } = await request.validateUsing(indexLoanValidator);
        await this.loanRepository.refreshStartedLoans();

        const currentSort = sort ?? 'createdAt';
        const currentDir = dir ?? 'desc';
        const currentPage = page ?? 1;

        const [loans, statusCounts] = await Promise.all([
            this.loanRepository.paginate({ page: currentPage, perPage: PER_PAGE, sort: currentSort, dir: currentDir, search, status: status as LoanStatusEnum | undefined }),
            this.loanRepository.countByStatus(),
        ]);

        return inertia.render('admin/loans/index', {
            loans: loans.all().map((loan) => new LoanTransformer(loan).toObject()),
            meta: { total: loans.total, currentPage: loans.currentPage, lastPage: loans.lastPage, perPage: loans.perPage },
            filters: { search: search ?? '', sort: currentSort, dir: currentDir, status: status ?? null },
            statusCounts: Object.fromEntries(Object.values(LoanStatusEnum).map((value) => [value, statusCounts[value] ?? 0])) as Record<LoanStatusEnum, number>,
        });
    }

    public async create({ inertia }: HttpContext) {
        const [options, capital] = await Promise.all([this.borrowerOptions(), this.capitalService.overview()]);
        return inertia.render('admin/loans/create', {
            ...options,
            /** What can be lent right now (cash not promised to upcoming loans): a loan above it only gets a warning. */
            available: capital.available,
            today: gameToday().toISODate()!,
        });
    }

    public async store({ request, response, session, i18n, auth }: HttpContext) {
        const data = await request.validateUsing(storeLoanValidator);
        const result = await this.toLoanInput(data);
        if (result.error !== null) {
            session.flash('error', i18n.t(`messages.admin.loans.validation.${result.error}`));
            return response.redirect().back();
        }
        const { input } = result;

        // Started before today: either an archive (already repaid) or a running loan whose past installments are entered now.
        const today = gameToday();
        const isPast = input.startDate < today;
        const archived = isPast && !!data.alreadyRepaid;
        const historical = isPast && !archived ? (data.historicalPayments ?? []) : [];

        const dueCount = dueInstallmentsCount(input.startDate, input.durationWeeks, today);
        const { totalDue } = computeLoanSchedule(input);
        const historicalTotal = historical.reduce((sum, payment) => sum + payment.amount, 0);
        if (historical.some((payment) => payment.installmentIndex > dueCount) || Math.round(historicalTotal * 100) > Math.round(totalDue * 100)) {
            session.flash('error', i18n.t('messages.admin.loans.validation.invalidHistory'));
            return response.redirect().back();
        }

        const documents = data.documents ?? [];
        if (!documents.length && !input.collateralDescription) {
            session.flash('error', i18n.t('messages.admin.loans.validation.guaranteeRequired'));
            return response.redirect().back();
        }

        let documentFileIds: string[] = [];
        try {
            documentFileIds = await this.persistDocuments(documents);
            const loan = await this.loanRepository.createLoan(input, {
                documentFileIds,
                createdById: auth.user!.id,
                archived,
                historicalPayments: historical.map((payment) => ({
                    installmentIndex: payment.installmentIndex,
                    amount: payment.amount,
                    weekNumber: getWeekNumber(installmentDueDate(input.startDate, payment.installmentIndex)),
                })),
            });
            session.flash('success', i18n.t('messages.admin.loans.create.success'));
            return response.redirect().toRoute('admin.loans.show', { id: loan.id });
        } catch (e) {
            logger.error({ err: e }, 'loans.store failed');
            await this.discardFiles(documentFileIds);
            session.flash('error', i18n.t('messages.admin.loans.create.error'));
            return response.redirect().back();
        }
    }

    public async show({ inertia, params }: HttpContext) {
        await this.loanRepository.refreshStartedLoans();
        const [loan, options] = await Promise.all([this.loanRepository.findWithRelations(params.id), this.borrowerOptions()]);
        const transformer = new LoanTransformer(loan);

        return inertia.render('admin/loans/show', {
            loan: transformer.toObject(),
            schedule: transformer.toSchedule(),
            currentWeek: getWeekNumber(DateTime.now()),
            ...options,
        });
    }

    public async update({ request, params, response, session, i18n }: HttpContext) {
        const data = await request.validateUsing(updateLoanValidator);
        const result = await this.toLoanInput(data);
        if (result.error !== null) {
            session.flash('error', i18n.t(`messages.admin.loans.validation.${result.error}`));
            return response.redirect().back();
        }

        if (!result.input.collateralDescription && (await this.loanRepository.countDocuments(params.id)) === 0) {
            session.flash('error', i18n.t('messages.admin.loans.validation.guaranteeRequired'));
            return response.redirect().back();
        }

        try {
            await this.loanRepository.updateLoan(params.id, result.input);
            session.flash('success', i18n.t('messages.admin.loans.update.success'));
        } catch (e) {
            logger.error({ err: e }, 'loans.update failed');
            session.flash('error', i18n.t('messages.admin.loans.update.error'));
        }

        return response.redirect().back();
    }

    public async cancel({ request, params, response, session, i18n }: HttpContext) {
        const { cancelled } = await request.validateUsing(cancelLoanValidator);

        try {
            await this.loanRepository.setCancelled(params.id, cancelled);
            session.flash('success', i18n.t(cancelled ? 'messages.admin.loans.cancel.success' : 'messages.admin.loans.cancel.reopened'));
        } catch (e) {
            logger.error({ err: e }, 'loans.cancel failed');
            session.flash('error', i18n.t('messages.admin.loans.cancel.error'));
        }

        return response.redirect().back();
    }

    /** Records a payment received now, on one installment: its interest share counts in the current week's taxable profit. */
    public async storePayment({ request, params, response, session, i18n, auth }: HttpContext) {
        const { installmentIndex, amount } = await request.validateUsing(storeLoanPaymentValidator);

        try {
            const loan = await this.loanRepository.findWithRelations(params.id);
            const { totalDue } = computeLoanSchedule({ amount: Number(loan.amount), weeklyRate: Number(loan.weeklyRate), durationWeeks: loan.durationWeeks });
            const paid = await this.loanRepository.totalPaid(loan.id);

            if (loan.status !== LoanStatusEnum.ONGOING) {
                session.flash('error', i18n.t('messages.admin.loans.payments.notOngoing'));
                return response.redirect().back();
            }
            if (installmentIndex > loan.durationWeeks || Math.round((paid + amount) * 100) > Math.round(totalDue * 100)) {
                session.flash('error', i18n.t('messages.admin.loans.payments.tooMuch'));
                return response.redirect().back();
            }

            await this.loanRepository.addPayment(loan.id, { installmentIndex, amount, weekNumber: getWeekNumber(DateTime.now()), isHistorical: false, recordedById: auth.user!.id });
            session.flash('success', i18n.t('messages.admin.loans.payments.create.success'));
        } catch (e) {
            logger.error({ err: e }, 'loans.storePayment failed');
            session.flash('error', i18n.t('messages.admin.loans.payments.create.error'));
        }

        return response.redirect().back();
    }

    public async destroyPayment({ params, response, session, i18n }: HttpContext) {
        try {
            await this.loanRepository.deletePayment(params.id, params.paymentId);
            session.flash('success', i18n.t('messages.admin.loans.payments.destroy.success'));
        } catch (e) {
            logger.error({ err: e }, 'loans.destroyPayment failed');
            session.flash('error', i18n.t('messages.admin.loans.payments.destroy.error'));
        }

        return response.redirect().back();
    }

    public async storeDocuments({ request, params, response, session, i18n, auth }: HttpContext) {
        const { documents } = await request.validateUsing(storeLoanDocumentsValidator);
        await this.loanRepository.findOrFail(params.id);

        let fileIds: string[] = [];
        try {
            fileIds = await this.persistDocuments(documents);
            await this.loanRepository.attachDocuments(params.id, fileIds, auth.user!.id);
            session.flash('success', i18n.t('messages.admin.loans.documents.create.success'));
        } catch (e) {
            logger.error({ err: e }, 'loans.storeDocuments failed');
            await this.discardFiles(fileIds);
            session.flash('error', i18n.t('messages.admin.loans.documents.create.error'));
        }

        return response.redirect().back();
    }

    /** Serves a guarantee document inline (PDF or image), to the back office only: the file is not in the public folder. */
    public async showDocument({ params, response }: HttpContext) {
        const document = await this.loanRepository.findDocument(params.id, params.documentId);
        response.header('X-Content-Type-Options', 'nosniff');
        response.header('Cache-Control', 'private, no-store');
        return response.attachment(privateFilePath(document.file.path), document.file.originalName, 'inline');
    }

    public async destroyDocument({ params, response, session, i18n }: HttpContext) {
        try {
            const loan = await this.loanRepository.findOrFail(params.id);
            // The loan must keep a guarantee: its last document can only go if valuables are described.
            if (!loan.collateralDescription && (await this.loanRepository.countDocuments(loan.id)) <= 1) {
                session.flash('error', i18n.t('messages.admin.loans.validation.guaranteeRequired'));
                return response.redirect().back();
            }
            const path = await this.loanRepository.deleteDocument(loan.id, params.documentId);
            await deletePrivateFile(path);
            session.flash('success', i18n.t('messages.admin.loans.documents.destroy.success'));
        } catch (e) {
            logger.error({ err: e }, 'loans.destroyDocument failed');
            session.flash('error', i18n.t('messages.admin.loans.documents.destroy.error'));
        }

        return response.redirect().back();
    }

    public async destroy({ params, response, session, i18n }: HttpContext) {
        try {
            const paths = await this.loanRepository.delete(params.id);
            for (const path of paths) await deletePrivateFile(path);
            session.flash('success', i18n.t('messages.admin.loans.destroy.success'));
        } catch (e) {
            logger.error({ err: e }, 'loans.destroy failed');
            session.flash('error', i18n.t('messages.admin.loans.destroy.error'));
            return response.redirect().back();
        }

        return response.redirect().toRoute('admin.loans.index');
    }
}
