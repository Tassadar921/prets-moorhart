import vine from '@vinejs/vine';
import LoanStatusEnum from '#types/enum/loan_status_enum';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Guarantee documents: PDF or images. */
const guaranteeDocuments = () => vine.array(vine.file({ size: '10mb', extnames: ['pdf', 'jpg', 'jpeg', 'png', 'webp'] })).maxLength(10);

export const indexLoanValidator = vine.create({
    page: vine.number().min(1).optional(),
    sort: vine.enum(['amount', 'startDate', 'createdAt']).optional(),
    dir: vine.enum(['asc', 'desc']).optional(),
    search: vine.string().trim().maxLength(100).optional(),
    status: vine.enum(Object.values(LoanStatusEnum)).optional(),
});

const loanFields = {
    borrowerType: vine.enum(['organization', 'individual']),
    organizationId: vine.string().uuid().optional(),
    borrowerId: vine.string().uuid().optional(),
    amount: vine.number().min(0.01).max(9_999_999_999),
    weeklyRate: vine.number().min(0).max(100),
    durationWeeks: vine.number().withoutDecimals().min(1).max(520),
    startDate: vine.string().trim().regex(ISO_DATE),
    note: vine.string().trim().maxLength(1000).optional(),
    /** Valuables left as a deposit, and their estimated value (at least the total due). */
    collateralDescription: vine.string().trim().maxLength(1024).optional(),
    collateralValue: vine.number().min(0).max(9_999_999_999).optional(),
};

export const storeLoanValidator = vine.create({
    ...loanFields,
    /** Start date in the past: the loan was already fully repaid (archive). */
    alreadyRepaid: vine.boolean().optional(),
    /** Start date in the past, still running: installments already paid before it was entered. */
    historicalPayments: vine
        .array(
            vine.object({
                installmentIndex: vine.number().withoutDecimals().min(1),
                amount: vine.number().min(0.01),
            }),
        )
        .optional(),
    documents: guaranteeDocuments().optional(),
});

export const updateLoanValidator = vine.create(loanFields);

export const storeLoanPaymentValidator = vine.create({
    installmentIndex: vine.number().withoutDecimals().min(1),
    amount: vine.number().min(0.01),
});

export const cancelLoanValidator = vine.create({
    cancelled: vine.boolean(),
});

export const storeLoanDocumentsValidator = vine.create({
    documents: guaranteeDocuments().minLength(1),
});
