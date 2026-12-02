export type WeekComparison = {
    weekNumber: number;
    capital: number;
    previousWeekNumber: number;
    previousCapital: number;
    change: number | null;
    performance: number | null;
};

export type CapitalOverview = {
    weekNumber: number;
    capital: number;
    outstanding: number;
    cash: number;
    netContributions: number;
    hasActivity: boolean;
    upcomingCommitments: number;
    available: number;
    ongoingLoans: number;
    lastWeek: WeekComparison | null;
};

export type CapitalMovementType = 'deposit' | 'withdrawal';

export type CapitalMovementRow = {
    id: string;
    type: CapitalMovementType;
    amount: number;
    label: string;
    occurredOn: string;
    weekNumber: number;
    createdByUsername: string | null;
};

const amountFormat = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatCapitalAmount(amount: number): string {
    return `${amountFormat.format(amount)} s`;
}

export function formatSignedPercent(value: number): string {
    return `${value > 0 ? '+' : ''}${value.toFixed(2).replace('.', ',')} %`;
}

export function percentClass(value: number | null): string {
    if (value === null || value === 0) return 'text-muted-foreground';
    return value > 0 ? 'text-green-600' : 'text-destructive';
}
