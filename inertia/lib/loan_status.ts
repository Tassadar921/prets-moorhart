export const LOAN_STATUSES = ['upcoming', 'ongoing', 'repaid', 'cancelled'] as const;

export type LoanStatus = (typeof LOAN_STATUSES)[number];

/** Badge colours per status (Tailwind classes, light and dark). */
export const LOAN_STATUS_CLASSES: Record<LoanStatus, string> = {
    upcoming: 'border-transparent bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
    ongoing: 'border-transparent bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    repaid: 'border-transparent bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
    cancelled: 'border-transparent bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export type BorrowerType = 'organization' | 'individual';

export type LoanDocumentRow = { id: string; name: string; mimeType: string; size: number; isImage: boolean; createdAt: string };

export type LoanRow = {
    id: string;
    borrowerType: BorrowerType;
    organizationId: string | null;
    borrowerId: string | null;
    borrowerName: string | null;
    borrowerOrganization: string | null;
    amount: number;
    weeklyRate: number;
    durationWeeks: number;
    installment: number;
    totalDue: number;
    totalInterest: number;
    paid: number;
    remaining: number;
    startDate: string;
    endDate: string;
    dueInstallments: number;
    status: LoanStatus;
    archived: boolean;
    note: string | null;
    collateralDescription: string | null;
    collateralValue: number | null;
    documents: LoanDocumentRow[];
    createdByUsername: string | null;
    createdAt: string;
    updatedAt: string | null;
};

export type ScheduleRow = {
    index: number;
    dueDate: string;
    weekNumber: number;
    paid: number;
    payments: { id: string; amount: number; weekNumber: number; isHistorical: boolean; createdAt: string }[];
};

export type OrganizationOption = { id: string; name: string; enabled: boolean };
export type IndividualOption = { id: string; name: string; organization: string | null; enabled: boolean };

export type LoanFormValues = {
    borrowerType: BorrowerType;
    organizationId: string;
    borrowerId: string;
    amount: string;
    weeklyRate: string;
    durationWeeks: string;
    startDate: string;
    note: string;
    collateralDescription: string;
    collateralValue: string;
};

/** Payload sent to the server for the loan's own fields. */
export function loanPayload(values: LoanFormValues) {
    return {
        borrowerType: values.borrowerType,
        organizationId: values.borrowerType === 'organization' ? values.organizationId || undefined : undefined,
        borrowerId: values.borrowerType === 'individual' ? values.borrowerId || undefined : undefined,
        amount: Number(values.amount),
        weeklyRate: Number(values.weeklyRate || 0),
        durationWeeks: Number(values.durationWeeks),
        startDate: values.startDate,
        note: values.note || undefined,
        collateralDescription: values.collateralDescription.trim() || undefined,
        collateralValue: values.collateralDescription.trim() && values.collateralValue !== '' ? Number(values.collateralValue) : undefined,
    };
}

export function formatAmount(amount: number): string {
    return `${amount.toFixed(2)} s`;
}

/** Accepted guarantee documents (same list as the server's validator). */
export const GUARANTEE_ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp';
export const GUARANTEE_MAX_FILES = 10;
export const GUARANTEE_MAX_SIZE = 10 * 1024 * 1024;

export function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
    return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
}
