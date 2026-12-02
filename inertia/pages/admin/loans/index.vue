<script setup lang="ts">
import AdminLayout from '~/layouts/admin.vue';
import { formatCalendarDate } from '~/lib/date_format';
import { useAdminLayout } from '~/composables/use_admin_layout';
import { useAuth } from '~/composables/use_auth';
import { useI18n } from 'vue-i18n';
import { computed, ref } from 'vue';
import { router } from '@inertiajs/vue3';
import { Link } from '@adonisjs/inertia/vue';
import { urlFor } from '~/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Badge } from '~/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select';
import type { AcceptableValue } from 'reka-ui';
import { ArrowUp, ArrowDown, ArrowUpDown, Building2, Eye, Gem, Paperclip, Plus, FilterX, User } from '@lucide/vue';
import LoanStatusBadge from '~/partials/loans/LoanStatusBadge.vue';
import { LOAN_STATUSES, LOAN_STATUS_CLASSES, formatAmount, type LoanRow, type LoanStatus } from '~/lib/loan_status';

defineOptions({ layout: AdminLayout });

const { t } = useI18n();
const { pageTitle } = useAdminLayout();
const { isAdmin } = useAuth();
pageTitle.value = t('admin.loans.title');

const props = defineProps<{
    loans: LoanRow[];
    meta: { total: number; currentPage: number; lastPage: number; perPage: number };
    filters: { search: string; sort: string; dir: string; status: LoanStatus | null };
    statusCounts: Record<LoanStatus, number>;
}>();

const searchValue = ref(props.filters.search);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function navigate(overrides: Record<string, string | number | undefined>) {
    const params: Record<string, string | number | undefined> = {
        search: searchValue.value || undefined,
        sort: props.filters.sort,
        dir: props.filters.dir,
        status: props.filters.status ?? undefined,
        page: 1,
        ...overrides,
    };
    const clean: Record<string, string | number> = {};
    for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== '') clean[k] = v;
    }
    router.get(urlFor('admin.loans.index'), clean, { preserveState: true, preserveScroll: true });
}

function onStatusFilterChange(value: AcceptableValue) {
    navigate({ status: value === 'all' || value === null ? undefined : String(value), page: 1 });
}

function toggleStatus(status: LoanStatus) {
    navigate({ status: props.filters.status === status ? undefined : status, page: 1 });
}

function onSearchInput(value: string | number) {
    searchValue.value = String(value);
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        navigate({ search: searchValue.value || undefined, page: 1 });
    }, 300);
}

function onSort(column: string) {
    if (props.filters.sort === column) {
        navigate({ sort: column, dir: props.filters.dir === 'asc' ? 'desc' : 'asc', page: 1 });
    } else {
        navigate({ sort: column, dir: 'asc', page: 1 });
    }
}

function sortIcon(column: string) {
    if (props.filters.sort !== column) return ArrowUpDown;
    return props.filters.dir === 'asc' ? ArrowUp : ArrowDown;
}

const hasActiveFilters = computed(() => !!props.filters.search || props.filters.status !== null || props.meta.currentPage !== 1);

function resetFilters() {
    searchValue.value = '';
    router.get(urlFor('admin.loans.index'), {}, { preserveState: true, preserveScroll: true });
}
</script>

<template>
    <div class="space-y-4">
        <div class="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <button
                v-for="status in LOAN_STATUSES"
                :key="status"
                type="button"
                class="rounded-md border p-3 text-left transition-colors hover:bg-muted/50"
                :class="filters.status === status ? 'border-primary bg-muted/50' : ''"
                @click="toggleStatus(status)"
            >
                <Badge :class="LOAN_STATUS_CLASSES[status]">{{ t(`admin.loans.statuses.${status}`) }}</Badge>
                <div class="mt-2 text-2xl font-medium">{{ statusCounts[status] }}</div>
            </button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="outline">{{ meta.total }} {{ t('admin.loans.table.count', meta.total) }}</Badge>

            <Button v-if="isAdmin" size="sm" class="gap-2" as-child>
                <Link :href="urlFor('admin.loans.create')">
                    <Plus class="size-4" />
                    {{ t('admin.loans.add') }}
                </Link>
            </Button>
        </div>

        <div class="flex flex-col gap-2 lg:flex-row lg:items-center">
            <Input :placeholder="t('admin.loans.table.search')" :model-value="searchValue" class="w-full lg:max-w-sm" @update:model-value="onSearchInput" />
            <Select :model-value="filters.status ?? 'all'" @update:model-value="onStatusFilterChange">
                <SelectTrigger class="w-full lg:w-48">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">{{ t('admin.loans.table.allStatuses') }}</SelectItem>
                    <SelectItem v-for="status in LOAN_STATUSES" :key="status" :value="status">{{ t(`admin.loans.statuses.${status}`) }}</SelectItem>
                </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" class="gap-1" :disabled="!hasActiveFilters" @click="resetFilters">
                <FilterX class="size-4" />
                {{ t('admin.common.resetFilters') }}
            </Button>
        </div>

        <div class="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{{ t('admin.loans.table.borrower') }}</TableHead>
                        <TableHead>
                            <Button variant="ghost" class="gap-1 px-2" @click="onSort('amount')">
                                {{ t('admin.loans.table.amount') }}
                                <component :is="sortIcon('amount')" class="size-4" />
                            </Button>
                        </TableHead>
                        <TableHead>{{ t('admin.loans.table.weeklyRate') }}</TableHead>
                        <TableHead>{{ t('admin.loans.table.installment') }}</TableHead>
                        <TableHead>{{ t('admin.loans.table.remaining') }}</TableHead>
                        <TableHead>
                            <Button variant="ghost" class="gap-1 px-2" @click="onSort('startDate')">
                                {{ t('admin.loans.table.startDate') }}
                                <component :is="sortIcon('startDate')" class="size-4" />
                            </Button>
                        </TableHead>
                        <TableHead>{{ t('admin.loans.table.guarantee') }}</TableHead>
                        <TableHead>{{ t('admin.loans.table.status') }}</TableHead>
                        <TableHead>{{ t('admin.loans.table.actions') }}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <template v-if="loans.length">
                        <TableRow v-for="loan in loans" :key="loan.id">
                            <TableCell>
                                <div class="flex items-center gap-1 text-sm font-medium">
                                    <component :is="loan.borrowerType === 'organization' ? Building2 : User" class="size-3.5 text-muted-foreground" />
                                    {{ loan.borrowerName }}
                                </div>
                                <div v-if="loan.borrowerOrganization" class="text-xs text-muted-foreground">{{ loan.borrowerOrganization }}</div>
                            </TableCell>
                            <TableCell class="text-sm font-medium">{{ formatAmount(loan.amount) }}</TableCell>
                            <TableCell class="text-sm text-muted-foreground">{{ t('admin.loans.table.ratePerWeek', { rate: loan.weeklyRate }) }}</TableCell>
                            <TableCell class="text-sm">{{ formatAmount(loan.installment) }} × {{ loan.durationWeeks }}</TableCell>
                            <TableCell class="text-sm">{{ formatAmount(loan.remaining) }}</TableCell>
                            <TableCell class="text-sm text-muted-foreground">{{ formatCalendarDate(loan.startDate) }}</TableCell>
                            <TableCell>
                                <div class="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span v-if="loan.documents.length" class="flex items-center gap-0.5" :title="t('admin.loans.guarantee.documents')">
                                        <Paperclip class="size-3.5" />
                                        {{ loan.documents.length }}
                                    </span>
                                    <span v-if="loan.collateralDescription" class="flex items-center gap-0.5" :title="loan.collateralDescription">
                                        <Gem class="size-3.5" />
                                        {{ formatAmount(loan.collateralValue ?? 0) }}
                                    </span>
                                </div>
                            </TableCell>
                            <TableCell><LoanStatusBadge :status="loan.status" /></TableCell>
                            <TableCell>
                                <Link :route="'admin.loans.show'" :params="{ id: loan.id }">
                                    <Button variant="outline" size="sm" class="gap-1">
                                        <Eye class="size-4" />
                                        {{ t('admin.loans.table.view') }}
                                    </Button>
                                </Link>
                            </TableCell>
                        </TableRow>
                    </template>
                    <TableRow v-else>
                        <TableCell :colspan="9" class="h-24 text-center text-muted-foreground">
                            {{ t('admin.loans.table.empty') }}
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>

        <div class="flex items-center justify-center gap-3">
            <Button variant="outline" size="sm" :disabled="meta.currentPage <= 1" @click="navigate({ page: meta.currentPage - 1 })">&larr;</Button>
            <div class="text-sm text-muted-foreground">{{ meta.currentPage }} / {{ meta.lastPage }}</div>
            <Button variant="outline" size="sm" :disabled="meta.currentPage >= meta.lastPage" @click="navigate({ page: meta.currentPage + 1 })">&rarr;</Button>
        </div>
    </div>
</template>
