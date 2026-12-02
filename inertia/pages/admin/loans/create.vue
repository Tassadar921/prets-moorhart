<script setup lang="ts">
import AdminLayout from '~/layouts/admin.vue';
import { useAdminLayout } from '~/composables/use_admin_layout';
import { useI18n } from 'vue-i18n';
import { computed, reactive } from 'vue';
import { useForm } from '@inertiajs/vue3';
import { Link } from '@adonisjs/inertia/vue';
import { urlFor } from '~/client';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Checkbox } from '~/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { ArrowLeft, Archive, CalendarClock, ShieldCheck } from '@lucide/vue';
import { formatCalendarDate } from '~/lib/date_format';
import { computeLoanSchedule, dueInstallmentsCount, installmentDueDate } from '~/lib/loan_schedule';
import { formatAmount, loanPayload, type IndividualOption, type LoanFormValues, type OrganizationOption } from '~/lib/loan_status';
import LoanFormFields from '~/partials/loans/LoanFormFields.vue';
import LoanStatusBadge from '~/partials/loans/LoanStatusBadge.vue';
import LoanCollateralFields from '~/partials/loans/LoanCollateralFields.vue';
import LoanDocumentPicker from '~/partials/loans/LoanDocumentPicker.vue';

defineOptions({ layout: AdminLayout });

const { t } = useI18n();
const { pageTitle } = useAdminLayout();
pageTitle.value = t('admin.loans.create.title');

const props = defineProps<{
    organizations: OrganizationOption[];
    individuals: IndividualOption[];
    /** Today in the game's timezone ("YYYY-MM-DD"): the default start date. */
    today: string;
    /** What can be lent right now. */
    available: number;
}>();

const form = useForm<LoanFormValues & { documents: File[] }>({
    borrowerType: 'organization',
    organizationId: '',
    borrowerId: '',
    amount: '',
    weeklyRate: '0',
    durationWeeks: '4',
    startDate: props.today,
    note: '',
    collateralDescription: '',
    collateralValue: '',
    documents: [],
});

/** Started before today: either already repaid (archive) or still running with past installments to enter. */
type PastMode = 'running' | 'repaid';
const pastState = reactive<{ mode: PastMode; paid: Record<number, boolean>; amounts: Record<number, string> }>({ mode: 'running', paid: {}, amounts: {} });

const timing = computed<'future' | 'today' | 'past'>(() => (form.startDate > props.today ? 'future' : form.startDate === props.today ? 'today' : 'past'));
const schedule = computed(() => computeLoanSchedule(Number(form.amount), Number(form.weeklyRate || 0), Number(form.durationWeeks)));
const resultingStatus = computed(() => (timing.value === 'future' ? 'upcoming' : timing.value === 'past' && pastState.mode === 'repaid' ? 'repaid' : 'ongoing'));

const pastInstallments = computed(() => {
    if (timing.value !== 'past' || !schedule.value) return [];
    const count = dueInstallmentsCount(form.startDate, Math.round(Number(form.durationWeeks)), props.today);
    return Array.from({ length: count }, (_, position) => ({ index: position + 1, dueDate: installmentDueDate(form.startDate, position + 1) }));
});

function amountOf(index: number): number {
    const typed = pastState.amounts[index];
    return typed !== undefined && typed !== '' ? Number(typed) : (schedule.value?.installment ?? 0);
}

const historicalPayments = computed(() =>
    pastState.mode === 'running' ? pastInstallments.value.filter((row) => pastState.paid[row.index]).map((row) => ({ installmentIndex: row.index, amount: amountOf(row.index) })) : [],
);
const historicalTotal = computed(() => historicalPayments.value.reduce((sum, payment) => sum + payment.amount, 0));
const remaining = computed(() => (schedule.value ? Math.max(0, schedule.value.totalDue - historicalTotal.value) : 0));
const allPastChecked = computed(() => pastInstallments.value.length > 0 && pastInstallments.value.every((row) => pastState.paid[row.index]));

function toggleAllPast() {
    const value = !allPastChecked.value;
    for (const row of pastInstallments.value) pastState.paid[row.index] = value;
}

/** Every loan needs a guarantee: documents and/or valuables worth at least the total due. */
const hasCollateral = computed(() => form.collateralDescription.trim().length > 0);
const collateralValid = computed(() => !hasCollateral.value || (form.collateralValue !== '' && (!schedule.value || Number(form.collateralValue) >= schedule.value.totalDue)));
const hasGuarantee = computed(() => form.documents.length > 0 || hasCollateral.value);
const documentErrors = computed(() =>
    Object.entries(form.errors as Record<string, string>)
        .filter(([key]) => key.startsWith('documents'))
        .map(([, message]) => message),
);

const hasBorrower = computed(() => (form.borrowerType === 'organization' ? !!form.organizationId : !!form.borrowerId));

function submit() {
    form.transform((data) => ({
        ...loanPayload(data),
        documents: data.documents,
        alreadyRepaid: timing.value === 'past' && pastState.mode === 'repaid',
        historicalPayments: timing.value === 'past' ? historicalPayments.value : [],
    })).post(urlFor('admin.loans.store'));
}
</script>

<template>
    <div class="space-y-4 max-w-3xl">
        <Button variant="outline" class="gap-2" as-child>
            <Link :href="urlFor('admin.loans.index')">
                <ArrowLeft class="size-4" />
                {{ t('admin.loans.create.back') }}
            </Link>
        </Button>

        <div class="rounded-md border p-5">
            <LoanFormFields v-model="form" :organizations="organizations" :individuals="individuals" :errors="form.errors" />
            <div class="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed p-3 text-sm">
                <span class="text-muted-foreground">{{ t('admin.loans.create.available') }}</span>
                <span class="font-medium">{{ formatAmount(available) }}</span>
                <p v-if="Number(form.amount) > available" class="w-full text-xs text-destructive">{{ t('admin.loans.create.overAvailable') }}</p>
            </div>
        </div>

        <div class="rounded-md border p-5 space-y-4">
            <div>
                <div class="flex items-center gap-2 text-sm font-medium">
                    <ShieldCheck class="size-4" />
                    {{ t('admin.loans.guarantee.title') }}
                </div>
                <p class="text-xs" :class="hasGuarantee ? 'text-muted-foreground' : 'text-destructive'">{{ t('admin.loans.guarantee.required') }}</p>
            </div>
            <div class="space-y-1">
                <div class="text-sm">{{ t('admin.loans.guarantee.documents') }}</div>
                <LoanDocumentPicker v-model="form.documents" :errors="documentErrors" />
            </div>
            <LoanCollateralFields v-model="form" :total-due="schedule?.totalDue ?? null" :errors="form.errors" />
        </div>

        <div class="rounded-md border p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="text-sm font-medium">{{ t('admin.loans.create.statusTitle') }}</div>
                <LoanStatusBadge :status="resultingStatus" />
            </div>
            <p class="text-sm text-muted-foreground">{{ t(`admin.loans.create.timing.${timing}`, { date: formatCalendarDate(form.startDate) }) }}</p>

            <template v-if="timing === 'past'">
                <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                        type="button"
                        class="flex items-start gap-3 rounded-md border p-3 text-left transition-colors hover:bg-muted/50"
                        :class="pastState.mode === 'running' ? 'border-primary bg-muted/50' : ''"
                        @click="pastState.mode = 'running'"
                    >
                        <CalendarClock class="mt-0.5 size-4 shrink-0" />
                        <span>
                            <span class="block text-sm font-medium">{{ t('admin.loans.create.past.running.title') }}</span>
                            <span class="block text-xs text-muted-foreground">{{ t('admin.loans.create.past.running.hint') }}</span>
                        </span>
                    </button>
                    <button
                        type="button"
                        class="flex items-start gap-3 rounded-md border p-3 text-left transition-colors hover:bg-muted/50"
                        :class="pastState.mode === 'repaid' ? 'border-primary bg-muted/50' : ''"
                        @click="pastState.mode = 'repaid'"
                    >
                        <Archive class="mt-0.5 size-4 shrink-0" />
                        <span>
                            <span class="block text-sm font-medium">{{ t('admin.loans.create.past.repaid.title') }}</span>
                            <span class="block text-xs text-muted-foreground">{{ t('admin.loans.create.past.repaid.hint') }}</span>
                        </span>
                    </button>
                </div>

                <div v-if="pastState.mode === 'running'" class="space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div class="text-sm font-medium">{{ t('admin.loans.create.history.title') }}</div>
                            <p class="text-xs text-muted-foreground">{{ t('admin.loans.create.history.hint') }}</p>
                        </div>
                        <Button v-if="pastInstallments.length" variant="outline" size="sm" type="button" @click="toggleAllPast">
                            {{ t(allPastChecked ? 'admin.loans.create.history.uncheckAll' : 'admin.loans.create.history.checkAll') }}
                        </Button>
                    </div>

                    <p v-if="!schedule" class="text-sm text-muted-foreground">{{ t('admin.loans.create.history.fillTerms') }}</p>
                    <p v-else-if="!pastInstallments.length" class="text-sm text-muted-foreground">{{ t('admin.loans.create.history.none') }}</p>
                    <div v-else class="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead class="w-12"></TableHead>
                                    <TableHead>{{ t('admin.loans.schedule.installment') }}</TableHead>
                                    <TableHead>{{ t('admin.loans.schedule.dueDate') }}</TableHead>
                                    <TableHead>{{ t('admin.loans.schedule.paidAmount') }}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow v-for="row in pastInstallments" :key="row.index">
                                    <TableCell>
                                        <Checkbox :model-value="!!pastState.paid[row.index]" @update:model-value="(value) => (pastState.paid[row.index] = !!value)" />
                                    </TableCell>
                                    <TableCell class="text-sm font-medium">{{ t('admin.loans.schedule.installmentNumber', { index: row.index }) }}</TableCell>
                                    <TableCell class="text-sm text-muted-foreground">{{ formatCalendarDate(row.dueDate) }}</TableCell>
                                    <TableCell>
                                        <Input
                                            v-model="pastState.amounts[row.index]"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            class="w-32"
                                            :placeholder="schedule ? schedule.installment.toFixed(2) : ''"
                                            :readonly="!pastState.paid[row.index]"
                                        />
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>

                    <div v-if="schedule" class="flex flex-wrap justify-end gap-6 text-sm">
                        <span>
                            <span class="text-muted-foreground">{{ t('admin.loans.summary.paid') }} :</span>
                            <span class="font-medium">{{ formatAmount(historicalTotal) }}</span>
                        </span>
                        <span>
                            <span class="text-muted-foreground">{{ t('admin.loans.summary.remaining') }} :</span>
                            <span class="font-medium">{{ formatAmount(remaining) }}</span>
                        </span>
                    </div>
                    <p v-if="schedule && historicalTotal > schedule.totalDue" class="text-sm text-destructive">{{ t('admin.loans.create.history.tooMuch') }}</p>
                </div>
            </template>
        </div>

        <div class="flex justify-end">
            <Button
                :loading="form.processing"
                :disabled="form.processing || !hasBorrower || !schedule || !hasGuarantee || !collateralValid || (schedule && historicalTotal > schedule.totalDue)"
                @click="submit"
            >
                {{ t('admin.loans.create.submit') }}
            </Button>
        </div>
    </div>
</template>
