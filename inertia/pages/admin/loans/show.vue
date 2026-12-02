<script setup lang="ts">
import AdminLayout from '~/layouts/admin.vue';
import { formatCalendarDate, formatDateTime } from '~/lib/date_format';
import { useAdminLayout } from '~/composables/use_admin_layout';
import { useAuth } from '~/composables/use_auth';
import { useI18n } from 'vue-i18n';
import { computed, reactive } from 'vue';
import { router, useForm } from '@inertiajs/vue3';
import { Link } from '@adonisjs/inertia/vue';
import { urlFor } from '~/client';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Badge } from '~/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import DeleteButton from '~/components/ui/DeleteButton.vue';
import { ArrowLeft, Ban, RotateCcw, ShieldCheck, X } from '@lucide/vue';
import LoanStatusBadge from '~/partials/loans/LoanStatusBadge.vue';
import LoanFormFields from '~/partials/loans/LoanFormFields.vue';
import LoanCollateralFields from '~/partials/loans/LoanCollateralFields.vue';
import LoanDocumentList from '~/partials/loans/LoanDocumentList.vue';
import { computeLoanSchedule } from '~/lib/loan_schedule';
import { formatAmount, loanPayload, type IndividualOption, type LoanFormValues, type LoanRow, type OrganizationOption, type ScheduleRow } from '~/lib/loan_status';

defineOptions({ layout: AdminLayout });

const { t } = useI18n();
const { pageTitle } = useAdminLayout();
const { isAdmin } = useAuth();

const props = defineProps<{
    loan: LoanRow;
    schedule: ScheduleRow[];
    currentWeek: number;
    organizations: OrganizationOption[];
    individuals: IndividualOption[];
}>();

pageTitle.value = `${t('admin.loans.show.title')} - ${props.loan.borrowerName ?? ''}`;

const form = useForm<LoanFormValues>({
    borrowerType: props.loan.borrowerType,
    organizationId: props.loan.organizationId ?? '',
    borrowerId: props.loan.borrowerId ?? '',
    amount: String(props.loan.amount),
    weeklyRate: String(props.loan.weeklyRate),
    durationWeeks: String(props.loan.durationWeeks),
    startDate: props.loan.startDate,
    note: props.loan.note ?? '',
    collateralDescription: props.loan.collateralDescription ?? '',
    collateralValue: props.loan.collateralValue === null ? '' : String(props.loan.collateralValue),
});

/** Total due under the terms being edited: the valuables must cover it. */
const editedTotalDue = computed(() => computeLoanSchedule(Number(form.amount), Number(form.weeklyRate || 0), Number(form.durationWeeks))?.totalDue ?? null);

function submit() {
    form.transform((data) => loanPayload(data)).put(urlFor('admin.loans.update', { id: props.loan.id }), { preserveScroll: true });
}

function setCancelled(cancelled: boolean) {
    router.put(urlFor('admin.loans.cancel', { id: props.loan.id }), { cancelled }, { preserveScroll: true });
}

function destroyLoan() {
    router.delete(urlFor('admin.loans.destroy', { id: props.loan.id }));
}

const canCollect = computed(() => isAdmin.value && props.loan.status === 'ongoing');
const paymentAmounts = reactive<Record<number, string>>({});

/** What is left on an installment, without going over what is left on the whole loan. */
function rowRemaining(row: ScheduleRow): number {
    return Math.max(0, Math.min(props.loan.installment - row.paid, props.loan.remaining));
}

type RowState = 'paid' | 'partial' | 'late' | 'upcoming';

function rowState(row: ScheduleRow): RowState {
    if (props.loan.archived || row.paid >= props.loan.installment - 0.005 || rowRemaining(row) === 0) return 'paid';
    if (row.paid > 0) return 'partial';
    // A cancelled loan is no longer owed: nothing is late on it.
    return row.index <= props.loan.dueInstallments && props.loan.status !== 'cancelled' ? 'late' : 'upcoming';
}

const ROW_STATE_CLASSES: Record<RowState, string> = {
    paid: 'border-transparent bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
    partial: 'border-transparent bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    late: 'border-transparent bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    upcoming: '',
};

function collect(row: ScheduleRow) {
    const typed = paymentAmounts[row.index];
    const amount = typed !== undefined && typed !== '' ? Number(typed) : rowRemaining(row);
    router.post(urlFor('admin.loans.payments.store', { id: props.loan.id }), { installmentIndex: row.index, amount }, { preserveScroll: true, onSuccess: () => delete paymentAmounts[row.index] });
}

function deletePayment(paymentId: string) {
    router.delete(urlFor('admin.loans.payments.destroy', { id: props.loan.id, paymentId }), { preserveScroll: true });
}
</script>

<template>
    <div class="space-y-4 max-w-4xl">
        <div class="flex flex-wrap items-center justify-between gap-2">
            <Button variant="outline" class="gap-2" as-child>
                <Link :href="urlFor('admin.loans.index')">
                    <ArrowLeft class="size-4" />
                    {{ t('admin.loans.show.back') }}
                </Link>
            </Button>
            <div v-if="isAdmin" class="flex flex-wrap items-center gap-2">
                <Button v-if="loan.status === 'cancelled'" variant="outline" class="gap-1" @click="setCancelled(false)">
                    <RotateCcw class="size-4" />
                    {{ t('admin.loans.show.reopen') }}
                </Button>
                <Button v-else-if="loan.status !== 'repaid'" variant="outline" class="gap-1" @click="setCancelled(true)">
                    <Ban class="size-4" />
                    {{ t('admin.loans.show.cancel') }}
                </Button>
                <DeleteButton
                    :label="t('admin.loans.show.delete')"
                    :title="t('admin.loans.show.deleteConfirm.title')"
                    :description="t('admin.loans.show.deleteConfirm.description', { borrower: loan.borrowerName ?? '', amount: formatAmount(loan.amount) })"
                    :cancel-label="t('admin.loans.show.deleteConfirm.cancel')"
                    :confirm-label="t('admin.loans.show.deleteConfirm.confirm')"
                    @confirm="destroyLoan"
                />
            </div>
        </div>

        <div class="rounded-md border p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div class="text-lg font-medium">{{ loan.borrowerName }}</div>
                    <div class="text-sm text-muted-foreground">
                        {{ t(`admin.loans.borrowerTypes.${loan.borrowerType}`) }}
                        <template v-if="loan.borrowerOrganization">· {{ loan.borrowerOrganization }}</template>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <Badge v-if="loan.archived" variant="outline">{{ t('admin.loans.show.archived') }}</Badge>
                    <LoanStatusBadge :status="loan.status" />
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                <div>
                    <div class="text-muted-foreground">{{ t('admin.loans.summary.installment') }}</div>
                    <div class="font-medium">{{ formatAmount(loan.installment) }}</div>
                </div>
                <div>
                    <div class="text-muted-foreground">{{ t('admin.loans.summary.totalDue') }}</div>
                    <div class="font-medium">{{ formatAmount(loan.totalDue) }}</div>
                </div>
                <div>
                    <div class="text-muted-foreground">{{ t('admin.loans.summary.paid') }}</div>
                    <div class="font-medium">{{ formatAmount(loan.paid) }}</div>
                </div>
                <div>
                    <div class="text-muted-foreground">{{ t('admin.loans.summary.remaining') }}</div>
                    <div class="font-medium">{{ formatAmount(loan.remaining) }}</div>
                </div>
            </div>
        </div>

        <div class="rounded-md border">
            <div class="p-4">
                <div class="text-sm font-medium">{{ t('admin.loans.schedule.title') }}</div>
                <p class="text-xs text-muted-foreground">{{ t('admin.loans.schedule.hint', { week: currentWeek }) }}</p>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{{ t('admin.loans.schedule.installment') }}</TableHead>
                        <TableHead>{{ t('admin.loans.schedule.dueDate') }}</TableHead>
                        <TableHead>{{ t('admin.loans.schedule.paidAmount') }}</TableHead>
                        <TableHead>{{ t('admin.loans.schedule.state') }}</TableHead>
                        <TableHead v-if="canCollect">{{ t('admin.loans.schedule.collect') }}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow v-for="row in schedule" :key="row.index">
                        <TableCell class="text-sm font-medium">{{ t('admin.loans.schedule.installmentNumber', { index: row.index }) }}</TableCell>
                        <TableCell class="text-sm text-muted-foreground">
                            {{ formatCalendarDate(row.dueDate) }}
                            <span class="text-xs">(S{{ row.weekNumber }})</span>
                        </TableCell>
                        <TableCell>
                            <div class="text-sm">{{ formatAmount(row.paid) }} / {{ formatAmount(loan.installment) }}</div>
                            <div v-if="row.payments.length" class="mt-1 flex flex-wrap gap-1">
                                <Badge v-for="payment in row.payments" :key="payment.id" variant="outline" class="gap-1 text-xs">
                                    {{ formatAmount(payment.amount) }} · {{ payment.isHistorical ? t('admin.loans.schedule.historical') : `S${payment.weekNumber}` }}
                                    <button v-if="isAdmin" type="button" class="hover:text-destructive" :aria-label="t('admin.loans.schedule.deletePayment')" @click="deletePayment(payment.id)">
                                        <X class="size-3" />
                                    </button>
                                </Badge>
                            </div>
                        </TableCell>
                        <TableCell>
                            <Badge v-if="rowState(row) !== 'upcoming'" :class="ROW_STATE_CLASSES[rowState(row)]">{{ t(`admin.loans.schedule.states.${rowState(row)}`) }}</Badge>
                            <span v-else class="text-xs text-muted-foreground">{{ t('admin.loans.schedule.states.upcoming') }}</span>
                        </TableCell>
                        <TableCell v-if="canCollect">
                            <div v-if="rowRemaining(row) > 0" class="flex items-center gap-2">
                                <Input v-model="paymentAmounts[row.index]" type="number" min="0.01" step="0.01" class="w-28" :placeholder="rowRemaining(row).toFixed(2)" />
                                <Button size="sm" variant="outline" @click="collect(row)">{{ t('admin.loans.schedule.collectAction') }}</Button>
                            </div>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>

        <div class="rounded-md border p-5 space-y-3">
            <div class="flex items-center gap-2 text-sm font-medium">
                <ShieldCheck class="size-4" />
                {{ t('admin.loans.guarantee.title') }}
            </div>
            <div class="text-sm">{{ t('admin.loans.guarantee.documents') }}</div>
            <LoanDocumentList :loan-id="loan.id" :documents="loan.documents" :can-edit="isAdmin" />
            <template v-if="loan.collateralDescription">
                <div class="pt-2 text-sm">{{ t('admin.loans.guarantee.collateral') }}</div>
                <div class="rounded-md bg-muted/40 p-3 text-sm whitespace-pre-line">{{ loan.collateralDescription }}</div>
                <div class="text-xs text-muted-foreground">
                    {{ t('admin.loans.guarantee.collateralValueShort', { amount: formatAmount(loan.collateralValue ?? 0) }) }}
                    <span v-if="(loan.collateralValue ?? 0) >= loan.totalDue">· {{ t('admin.loans.guarantee.covers') }}</span>
                </div>
            </template>
        </div>

        <div class="rounded-md border p-5 space-y-4">
            <div class="text-sm font-medium">{{ t('admin.loans.show.editTitle') }}</div>
            <LoanFormFields v-model="form" :organizations="organizations" :individuals="individuals" :errors="form.errors" :readonly="!isAdmin" />
            <LoanCollateralFields v-model="form" :total-due="editedTotalDue" :errors="form.errors" :readonly="!isAdmin" />
            <div v-if="isAdmin" class="flex justify-end">
                <Button :loading="form.processing" :disabled="form.processing" @click="submit">{{ t('admin.loans.show.save') }}</Button>
            </div>
        </div>

        <div class="text-xs text-muted-foreground space-y-0.5 px-1">
            <div v-if="loan.createdByUsername">{{ t('admin.loans.show.createdBy', { username: loan.createdByUsername }) }}</div>
            <div>{{ t('admin.loans.show.createdAt') }} : {{ formatDateTime(loan.createdAt) }}</div>
            <div v-if="loan.updatedAt">{{ t('admin.loans.show.updatedAt') }} : {{ formatDateTime(loan.updatedAt) }}</div>
        </div>
    </div>
</template>
