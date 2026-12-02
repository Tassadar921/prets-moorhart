<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { HandCoins, Landmark, TrendingUp, Wallet } from '@lucide/vue';
import { formatCapitalAmount, formatSignedPercent, percentClass, type CapitalOverview } from '~/lib/capital';

defineProps<{ overview: CapitalOverview }>();

const { t } = useI18n();
</script>

<template>
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-md border p-4 space-y-1">
            <div class="flex items-center gap-2 text-xs text-muted-foreground">
                <Landmark class="size-4" />
                {{ t('admin.capital.kpis.capital') }}
            </div>
            <div class="text-2xl font-medium">{{ formatCapitalAmount(overview.capital) }}</div>
            <div class="text-xs text-muted-foreground">{{ t('admin.capital.kpis.capitalHint') }}</div>
        </div>

        <div class="rounded-md border p-4 space-y-1">
            <div class="flex items-center gap-2 text-xs text-muted-foreground">
                <HandCoins class="size-4" />
                {{ t('admin.capital.kpis.outstanding') }}
            </div>
            <div class="text-2xl font-medium">{{ formatCapitalAmount(overview.outstanding) }}</div>
            <div class="text-xs text-muted-foreground">{{ t('admin.capital.kpis.ongoingLoans', overview.ongoingLoans) }}</div>
        </div>

        <div class="rounded-md border p-4 space-y-1">
            <div class="flex items-center gap-2 text-xs text-muted-foreground">
                <Wallet class="size-4" />
                {{ t('admin.capital.kpis.available') }}
            </div>
            <div class="text-2xl font-medium">{{ formatCapitalAmount(overview.available) }}</div>
            <div class="text-xs text-muted-foreground">
                {{ t('admin.capital.kpis.cash', { amount: formatCapitalAmount(overview.cash) }) }}
                <template v-if="overview.upcomingCommitments > 0">· {{ t('admin.capital.kpis.committed', { amount: formatCapitalAmount(overview.upcomingCommitments) }) }}</template>
            </div>
        </div>

        <div class="rounded-md border p-4 space-y-1">
            <div class="flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp class="size-4" />
                <template v-if="overview.lastWeek">{{ t('admin.capital.kpis.lastWeek', { week: overview.lastWeek.weekNumber, previous: overview.lastWeek.previousWeekNumber }) }}</template>
                <template v-else>{{ t('admin.capital.kpis.lastWeekTitle') }}</template>
            </div>
            <template v-if="overview.lastWeek && overview.lastWeek.change !== null">
                <div class="text-2xl font-medium" :class="percentClass(overview.lastWeek.change)">{{ formatSignedPercent(overview.lastWeek.change) }}</div>
                <div class="text-xs text-muted-foreground">
                    {{ formatCapitalAmount(overview.lastWeek.previousCapital) }} → {{ formatCapitalAmount(overview.lastWeek.capital) }}
                    <template v-if="overview.lastWeek.performance !== null && overview.lastWeek.performance !== overview.lastWeek.change">
                        · {{ t('admin.capital.kpis.performance') }}
                        <span :class="percentClass(overview.lastWeek.performance)">{{ formatSignedPercent(overview.lastWeek.performance) }}</span>
                    </template>
                </div>
            </template>
            <template v-else>
                <div class="text-2xl font-medium text-muted-foreground">—</div>
                <div class="text-xs text-muted-foreground">{{ t('admin.capital.kpis.notEnoughWeeks') }}</div>
            </template>
        </div>
    </div>
</template>
