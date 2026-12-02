<script setup lang="ts">
import AdminLayout from '~/layouts/admin.vue';
import { formatShortDate } from '~/lib/date_format';
import { useAdminLayout } from '~/composables/use_admin_layout';
import { useAuth } from '~/composables/use_auth';
import { useI18n } from 'vue-i18n';
import { computed, ref, watch } from 'vue';
import { router } from '@inertiajs/vue3';
import { urlFor } from '~/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~/components/ui/tooltip';
import { Checkbox } from '~/components/ui/checkbox';
import { Label } from '~/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select';
import type { AcceptableValue } from 'reka-ui';
import { HelpCircle, Lock } from '@lucide/vue';
import WeeklyMetricChart from '~/partials/admin/WeeklyMetricChart.vue';
import TaxBracketEditor from '~/partials/admin/TaxBracketEditor.vue';
import CapitalKpis from '~/partials/capital/CapitalKpis.vue';
import { formatCapitalAmount, type CapitalOverview } from '~/lib/capital';

defineOptions({ layout: AdminLayout });
const { t } = useI18n();
const { isAdmin } = useAuth();

const { pageTitle } = useAdminLayout();
pageTitle.value = t('admin.dashboard.title');

type TaxReductions = { donation: boolean; sponsorship: boolean; privilege: boolean };

type WeeklyRecap = {
    weekNumber: number;
    startDate: string;
    endDate: string;
    revenue: number;
    profit: number;
    weeklyTax: number;
    taxRate: number;
    topBracket: { index: number; rate: number } | null;
    reductions: TaxReductions | null;
    /** End-of-week capital, frozen once the week is closed. */
    capital: number;
    outstanding: number;
    cash: number;
    netContributions: number;
    hasActivity: boolean;
    capitalFrozen: boolean;
};

type TaxBracketRow = { upperBound: number | null; rate: number };

const props = defineProps<{
    weeklyRecap: WeeklyRecap[];
    flatTaxRate: number;
    /** Untaxed company: the tax settings and columns are hidden (weeks are still closed, to freeze their capital). */
    isTaxed: boolean;
    taxSystem: 'flat' | 'progressive' | 'progressive_full';
    taxBrackets: TaxBracketRow[];
    taxTiers: TaxBracketRow[];
    /** The running week can only be recorded from its Saturday on. */
    canRecordCurrentWeek: boolean;
    currentWeekRecordableFrom: string;
    capitalOverview: CapitalOverview;
}>();

function formatWeekRange(recap: WeeklyRecap): string {
    const format = formatShortDate;
    return `${format(recap.startDate)} - ${format(recap.endDate)}`;
}

function formatAmount(amount: number): string {
    return `${amount.toFixed(2)} s`;
}

const flatTaxRate = ref(String(props.flatTaxRate));
const isSubmittingFlatTax = ref(false);

function submitFlatTax() {
    isSubmittingFlatTax.value = true;
    router.put(urlFor('admin.dashboard.flatTax.update'), { rate: flatTaxRate.value }, { preserveScroll: true, onFinish: () => (isSubmittingFlatTax.value = false) });
}

const isSubmittingBrackets = ref(false);

function submitBrackets(brackets: TaxBracketRow[]) {
    isSubmittingBrackets.value = true;
    router.put(urlFor('admin.dashboard.taxBrackets.update'), { brackets }, { preserveScroll: true, onFinish: () => (isSubmittingBrackets.value = false) });
}

const isSubmittingTiers = ref(false);

function submitTiers(tiers: TaxBracketRow[]) {
    isSubmittingTiers.value = true;
    router.put(urlFor('admin.dashboard.taxTiers.update'), { tiers }, { preserveScroll: true, onFinish: () => (isSubmittingTiers.value = false) });
}

const currentWeekRecap = computed(() => props.weeklyRecap[0]);

const donationReduction = ref(false);
const sponsorshipReduction = ref(false);
const privilegeReduction = ref(false);
const isSubmittingWeeklyTaxRecord = ref(false);

// Weeks without a snapshot can still be recorded afterwards to freeze their tax (past weeks with no activity are left
// out), and recorded weeks can be recorded again to change them.
const pendingWeeks = computed(() =>
    props.weeklyRecap.filter((recap) => recap.reductions === null && (recap.weekNumber === currentWeekRecap.value?.weekNumber || recap.revenue !== 0 || recap.profit !== 0 || recap.hasActivity)),
);
const recordedWeeks = computed(() => props.weeklyRecap.filter((recap) => recap.reductions !== null));
const selectableWeeks = computed(() => [...pendingWeeks.value, ...recordedWeeks.value]);
const selectedSnapshotWeek = ref<number | null>(null);
const snapshotRecap = computed(() => selectableWeeks.value.find((recap) => recap.weekNumber === selectedSnapshotWeek.value) ?? pendingWeeks.value[0] ?? null);
const snapshotWeek = computed(() => snapshotRecap.value?.weekNumber ?? null);
const isEditingRecordedWeek = computed(() => snapshotRecap.value?.reductions != null);
const isTooEarly = computed(() => snapshotWeek.value === currentWeekRecap.value?.weekNumber && !props.canRecordCurrentWeek);

function onSnapshotWeekChange(value: AcceptableValue) {
    selectedSnapshotWeek.value = Number(value);
}

// The reduction boxes show the selected week's recorded reductions (unticked for a week not recorded yet).
watch(
    () => [snapshotWeek.value, snapshotRecap.value?.reductions] as const,
    () => {
        const reductions = snapshotRecap.value?.reductions;
        donationReduction.value = !!reductions?.donation;
        sponsorshipReduction.value = !!reductions?.sponsorship;
        privilegeReduction.value = !!reductions?.privilege;
    },
    { immediate: true },
);

function submitWeeklyTaxRecord() {
    isSubmittingWeeklyTaxRecord.value = true;
    router.post(
        urlFor('admin.dashboard.weeklyTaxRecord.store'),
        {
            weekNumber: snapshotWeek.value,
            donationReduction: donationReduction.value,
            sponsorshipReduction: sponsorshipReduction.value,
            privilegeReduction: privilegeReduction.value,
        },
        { preserveScroll: true, onFinish: () => (isSubmittingWeeklyTaxRecord.value = false) },
    );
}

function reductionBadges(reductions: TaxReductions | null): string[] {
    if (!reductions) return [];
    const labels: string[] = [];
    if (reductions.donation) labels.push(t('admin.dashboard.weeklyTaxRecord.taxReductions.donation.label'));
    if (reductions.sponsorship) labels.push(t('admin.dashboard.weeklyTaxRecord.taxReductions.sponsorship.label'));
    if (reductions.privilege) labels.push(t('admin.dashboard.weeklyTaxRecord.taxReductions.privilege.label'));
    return labels;
}
</script>

<template>
    <div class="space-y-4">
        <CapitalKpis :overview="capitalOverview" />

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div v-if="isTaxed" class="rounded-md border p-5 space-y-4 min-w-0">
                <div class="text-sm font-medium">{{ t('admin.dashboard.tax.title') }}</div>

                <template v-if="taxSystem === 'flat'">
                    <Input v-model="flatTaxRate" type="number" :label="t('admin.dashboard.flatTax.rate')" min="0" :max="100" step="1" :readonly="!isAdmin" />
                    <Button v-if="isAdmin" size="sm" :loading="isSubmittingFlatTax" :disabled="isSubmittingFlatTax" @click="submitFlatTax">
                        {{ t('admin.dashboard.flatTax.save') }}
                    </Button>
                </template>

                <TaxBracketEditor
                    v-else-if="taxSystem === 'progressive'"
                    :rows="taxBrackets"
                    :is-admin="isAdmin"
                    :processing="isSubmittingBrackets"
                    summary-key="admin.dashboard.taxBrackets.summary"
                    :upper-bound-label="t('admin.dashboard.taxBrackets.upperBound')"
                    :beyond-label="t('admin.dashboard.taxBrackets.beyond')"
                    :rate-label="t('admin.dashboard.taxBrackets.rate')"
                    :add-label="t('admin.dashboard.taxBrackets.add')"
                    :save-label="t('admin.dashboard.taxBrackets.save')"
                    @save="submitBrackets"
                />

                <TaxBracketEditor
                    v-else
                    :rows="taxTiers"
                    :is-admin="isAdmin"
                    :processing="isSubmittingTiers"
                    summary-key="admin.dashboard.taxTiers.summary"
                    :upper-bound-label="t('admin.dashboard.taxTiers.upperBound')"
                    :beyond-label="t('admin.dashboard.taxTiers.beyond')"
                    :rate-label="t('admin.dashboard.taxTiers.rate')"
                    :add-label="t('admin.dashboard.taxTiers.add')"
                    :save-label="t('admin.dashboard.taxTiers.save')"
                    @save="submitTiers"
                />
            </div>

            <div class="rounded-md border p-5 space-y-4 min-w-0">
                <div>
                    <div class="text-sm font-medium">{{ t('admin.dashboard.weeklyTaxRecord.title') }}</div>
                    <p class="text-xs text-muted-foreground">{{ t(isTaxed ? 'admin.dashboard.weeklyTaxRecord.freezes' : 'admin.dashboard.weeklyTaxRecord.freezesCapitalOnly') }}</p>
                </div>
                <template v-if="currentWeekRecap?.reductions">
                    <p class="text-xs text-muted-foreground">{{ t('admin.dashboard.weeklyTaxRecord.recorded') }}</p>
                    <div v-if="reductionBadges(currentWeekRecap.reductions).length" class="flex flex-wrap gap-1 pt-1">
                        <Badge v-for="label in reductionBadges(currentWeekRecap.reductions)" :key="label" variant="secondary" class="text-xs">{{ label }}</Badge>
                    </div>
                </template>
                <p v-else class="text-xs text-muted-foreground">{{ t('admin.dashboard.weeklyTaxRecord.notEntered') }}</p>

                <template v-if="isAdmin && selectableWeeks.length">
                    <div v-if="selectableWeeks.length > 1" class="space-y-2 border-t pt-3">
                        <p class="text-xs text-muted-foreground">{{ t('admin.dashboard.weeklyTaxRecord.weekPickerHint') }}</p>
                        <Select :model-value="snapshotWeek ?? undefined" @update:model-value="onSnapshotWeekChange">
                            <SelectTrigger class="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem v-for="recap in selectableWeeks" :key="recap.weekNumber" :value="recap.weekNumber">
                                    S{{ recap.weekNumber }} · {{ formatWeekRange(recap) }}
                                    <span v-if="recap.weekNumber === currentWeekRecap?.weekNumber" class="text-muted-foreground">({{ t('admin.common.weekly.current') }})</span>
                                    <span v-if="recap.reductions" class="text-muted-foreground">({{ t('admin.dashboard.weeklyTaxRecord.recordedTag') }})</span>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div v-if="isTaxed && taxSystem === 'progressive'" class="space-y-2 border-t pt-3">
                        <div class="text-xs font-medium">{{ t('admin.dashboard.weeklyTaxRecord.taxReductions.title') }}</div>
                        <p class="text-xs text-muted-foreground">{{ t('admin.dashboard.weeklyTaxRecord.taxReductions.hint') }}</p>

                        <TooltipProvider>
                            <div class="flex items-start gap-2">
                                <Checkbox id="donationReduction" :model-value="donationReduction" @update:model-value="(v) => (donationReduction = !!v)" />
                                <Label for="donationReduction" class="text-xs cursor-pointer leading-tight">{{ t('admin.dashboard.weeklyTaxRecord.taxReductions.donation.label') }}</Label>
                                <Tooltip>
                                    <TooltipTrigger as-child>
                                        <button type="button" class="text-muted-foreground hover:text-foreground shrink-0">
                                            <HelpCircle class="size-3.5" />
                                        </button>
                                    </TooltipTrigger>
                                    <TooltipContent class="max-w-64">{{ t('admin.dashboard.weeklyTaxRecord.taxReductions.donation.description') }}</TooltipContent>
                                </Tooltip>
                            </div>
                            <div class="flex items-start gap-2">
                                <Checkbox id="sponsorshipReduction" :model-value="sponsorshipReduction" @update:model-value="(v) => (sponsorshipReduction = !!v)" />
                                <Label for="sponsorshipReduction" class="text-xs cursor-pointer leading-tight">{{ t('admin.dashboard.weeklyTaxRecord.taxReductions.sponsorship.label') }}</Label>
                                <Tooltip>
                                    <TooltipTrigger as-child>
                                        <button type="button" class="text-muted-foreground hover:text-foreground shrink-0">
                                            <HelpCircle class="size-3.5" />
                                        </button>
                                    </TooltipTrigger>
                                    <TooltipContent class="max-w-64">{{ t('admin.dashboard.weeklyTaxRecord.taxReductions.sponsorship.description') }}</TooltipContent>
                                </Tooltip>
                            </div>
                            <div class="flex items-start gap-2">
                                <Checkbox id="privilegeReduction" :model-value="privilegeReduction" @update:model-value="(v) => (privilegeReduction = !!v)" />
                                <Label for="privilegeReduction" class="text-xs cursor-pointer leading-tight">{{ t('admin.dashboard.weeklyTaxRecord.taxReductions.privilege.label') }}</Label>
                                <Tooltip>
                                    <TooltipTrigger as-child>
                                        <button type="button" class="text-muted-foreground hover:text-foreground shrink-0">
                                            <HelpCircle class="size-3.5" />
                                        </button>
                                    </TooltipTrigger>
                                    <TooltipContent class="max-w-64">{{ t('admin.dashboard.weeklyTaxRecord.taxReductions.privilege.description') }}</TooltipContent>
                                </Tooltip>
                            </div>
                        </TooltipProvider>
                    </div>

                    <p v-if="isEditingRecordedWeek" class="text-xs text-muted-foreground">{{ t('admin.dashboard.weeklyTaxRecord.editHint') }}</p>
                    <p v-if="isTooEarly" class="text-xs text-muted-foreground">{{ t('admin.dashboard.weeklyTaxRecord.tooEarly', { date: formatShortDate(currentWeekRecordableFrom) }) }}</p>
                    <Button size="sm" :loading="isSubmittingWeeklyTaxRecord" :disabled="isSubmittingWeeklyTaxRecord || isTooEarly" @click="submitWeeklyTaxRecord">
                        {{ t(isEditingRecordedWeek ? 'admin.dashboard.weeklyTaxRecord.updateWeek' : 'admin.dashboard.weeklyTaxRecord.saveWeek', { week: snapshotWeek }) }}
                    </Button>
                </template>
            </div>
        </div>

        <div class="rounded-md border">
            <div class="p-4">
                <div class="text-sm font-medium">{{ t('admin.dashboard.weeklyRecap.title') }}</div>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{{ t('admin.dashboard.weeklyRecap.week') }}</TableHead>
                        <TableHead>{{ t('admin.dashboard.weeklyRecap.revenue') }}</TableHead>
                        <TableHead>
                            <div class="flex items-center gap-1">
                                {{ t('admin.dashboard.weeklyRecap.profit') }}
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger as-child>
                                            <button type="button" class="text-muted-foreground hover:text-foreground">
                                                <HelpCircle class="size-3.5" />
                                            </button>
                                        </TooltipTrigger>
                                        <TooltipContent class="max-w-64">
                                            {{ t('admin.dashboard.weeklyRecap.profitHelp') }}
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </div>
                        </TableHead>
                        <template v-if="isTaxed">
                            <TableHead>{{ t('admin.dashboard.weeklyRecap.weeklyTax') }}</TableHead>
                            <TableHead v-if="taxSystem === 'progressive'">{{ t('admin.dashboard.weeklyRecap.topBracket') }}</TableHead>
                            <TableHead v-else>{{ t('admin.dashboard.weeklyRecap.taxRate') }}</TableHead>
                        </template>
                        <TableHead v-if="isTaxed && taxSystem === 'progressive'">{{ t('admin.dashboard.weeklyRecap.reductions') }}</TableHead>
                        <TableHead>{{ t('admin.dashboard.weeklyRecap.capital') }}</TableHead>
                        <TableHead>{{ t('admin.dashboard.weeklyRecap.outstanding') }}</TableHead>
                        <TableHead>{{ t('admin.dashboard.weeklyRecap.cash') }}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <template v-if="weeklyRecap.length">
                        <TableRow v-for="(recap, index) in weeklyRecap" :key="recap.weekNumber">
                            <TableCell>
                                <div class="flex items-center gap-2">
                                    <Badge variant="secondary">S{{ recap.weekNumber }}</Badge>
                                    <Badge v-if="index === 0" variant="outline" class="text-xs">{{ t('admin.common.weekly.current') }}</Badge>
                                    <span class="text-xs text-muted-foreground">{{ formatWeekRange(recap) }}</span>
                                </div>
                            </TableCell>
                            <TableCell class="text-sm">{{ formatAmount(recap.revenue) }}</TableCell>
                            <TableCell class="text-sm" :class="recap.profit >= 0 ? 'text-green-600' : 'text-destructive'">
                                {{ formatAmount(recap.profit) }}
                            </TableCell>
                            <TableCell v-if="isTaxed" class="text-sm">{{ formatAmount(recap.weeklyTax) }}</TableCell>
                            <TableCell v-if="isTaxed && taxSystem === 'progressive'" class="text-sm text-muted-foreground">
                                <template v-if="recap.topBracket">{{ t('admin.dashboard.weeklyRecap.topBracketValue', { index: recap.topBracket.index, rate: recap.topBracket.rate }) }}</template>
                                <template v-else>{{ t('admin.dashboard.weeklyRecap.notAvailable') }}</template>
                            </TableCell>
                            <TableCell v-else-if="isTaxed" class="text-sm text-muted-foreground">{{ recap.taxRate }} %</TableCell>
                            <TableCell v-if="isTaxed && taxSystem === 'progressive'">
                                <div v-if="reductionBadges(recap.reductions).length" class="flex flex-wrap gap-1">
                                    <Badge v-for="label in reductionBadges(recap.reductions)" :key="label" variant="secondary" class="text-xs">{{ label }}</Badge>
                                </div>
                                <span v-else class="text-xs text-muted-foreground">{{ t('admin.dashboard.weeklyRecap.reductionsNone') }}</span>
                            </TableCell>
                            <TableCell class="text-sm font-medium">
                                <div class="flex items-center gap-1">
                                    {{ formatCapitalAmount(recap.capital) }}
                                    <Lock v-if="recap.capitalFrozen" class="size-3 text-muted-foreground" :aria-label="t('admin.dashboard.weeklyRecap.frozen')" />
                                </div>
                                <div v-if="recap.netContributions !== 0" class="text-xs text-muted-foreground">
                                    {{ t('admin.dashboard.weeklyRecap.contributions', { amount: `${recap.netContributions > 0 ? '+' : ''}${formatCapitalAmount(recap.netContributions)}` }) }}
                                </div>
                            </TableCell>
                            <TableCell class="text-sm">{{ formatCapitalAmount(recap.outstanding) }}</TableCell>
                            <TableCell class="text-sm">{{ formatCapitalAmount(recap.cash) }}</TableCell>
                        </TableRow>
                    </template>
                    <TableRow v-else>
                        <TableCell :colspan="!isTaxed ? 6 : taxSystem === 'progressive' ? 9 : 8" class="text-center text-sm text-muted-foreground py-6">
                            {{ t('admin.dashboard.weeklyRecap.empty') }}
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>

        <WeeklyMetricChart :weekly-recap="weeklyRecap" :is-taxed="isTaxed" />
    </div>
</template>
