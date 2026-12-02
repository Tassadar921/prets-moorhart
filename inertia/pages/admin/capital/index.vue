<script setup lang="ts">
import AdminLayout from '~/layouts/admin.vue';
import { useAdminLayout } from '~/composables/use_admin_layout';
import { useAuth } from '~/composables/use_auth';
import { useI18n } from 'vue-i18n';
import { router, useForm } from '@inertiajs/vue3';
import { urlFor } from '~/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { DatePicker } from '~/components/ui/date-picker';
import DeleteButton from '~/components/ui/DeleteButton.vue';
import { ArrowDownLeft, ArrowUpRight } from '@lucide/vue';
import { formatCalendarDate } from '~/lib/date_format';
import { formatCapitalAmount, type CapitalMovementRow, type CapitalMovementType, type CapitalOverview } from '~/lib/capital';
import CapitalKpis from '~/partials/capital/CapitalKpis.vue';

defineOptions({ layout: AdminLayout });

const { t } = useI18n();
const { pageTitle } = useAdminLayout();
const { isAdmin } = useAuth();
pageTitle.value = t('admin.capital.title');

const props = defineProps<{
    overview: CapitalOverview;
    movements: CapitalMovementRow[];
    today: string;
}>();

const form = useForm<{ type: CapitalMovementType; amount: string; label: string; occurredOn: string }>({
    type: 'deposit',
    amount: '',
    label: '',
    occurredOn: props.today,
});

function submit() {
    form.transform((data) => ({ ...data, amount: Number(data.amount) })).post(urlFor('admin.capital.store'), {
        preserveScroll: true,
        onSuccess: () => form.reset('amount', 'label'),
    });
}

function destroyMovement(id: string) {
    router.delete(urlFor('admin.capital.destroy', { id }), { preserveScroll: true });
}
</script>

<template>
    <div class="space-y-4">
        <CapitalKpis :overview="overview" />

        <div v-if="isAdmin" class="rounded-md border p-5 space-y-4">
            <div>
                <div class="text-sm font-medium">{{ t('admin.capital.form.title') }}</div>
                <p class="text-xs text-muted-foreground">{{ t('admin.capital.form.hint') }}</p>
            </div>
            <div class="flex gap-2">
                <Button type="button" size="sm" class="gap-1" :variant="form.type === 'deposit' ? 'default' : 'outline'" @click="form.type = 'deposit'">
                    <ArrowDownLeft class="size-4" />
                    {{ t('admin.capital.types.deposit') }}
                </Button>
                <Button type="button" size="sm" class="gap-1" :variant="form.type === 'withdrawal' ? 'default' : 'outline'" @click="form.type = 'withdrawal'">
                    <ArrowUpRight class="size-4" />
                    {{ t('admin.capital.types.withdrawal') }}
                </Button>
            </div>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input v-model="form.amount" type="number" min="0.01" step="0.01" :label="t('admin.capital.form.amount')" :error="form.errors.amount" />
                <Input v-model="form.label" maxlength="255" :label="t('admin.capital.form.label')" :error="form.errors.label" :placeholder="t('admin.capital.form.labelPlaceholder')" />
                <div class="space-y-1">
                    <Label>{{ t('admin.capital.form.occurredOn') }}</Label>
                    <DatePicker v-model="form.occurredOn" :placeholder="t('admin.capital.form.occurredOn')" class="w-full" />
                    <p v-if="form.errors.occurredOn" class="text-sm text-destructive">{{ form.errors.occurredOn }}</p>
                </div>
            </div>
            <p v-if="form.type === 'withdrawal'" class="text-xs text-muted-foreground">{{ t('admin.capital.form.withdrawalLimit', { amount: formatCapitalAmount(overview.available) }) }}</p>
            <div class="flex justify-end">
                <Button :loading="form.processing" :disabled="form.processing || !form.amount || !form.label.trim() || !form.occurredOn" @click="submit">
                    {{ t(form.type === 'deposit' ? 'admin.capital.form.submitDeposit' : 'admin.capital.form.submitWithdrawal') }}
                </Button>
            </div>
        </div>

        <div class="rounded-md border">
            <div class="p-4">
                <div class="text-sm font-medium">{{ t('admin.capital.table.title') }}</div>
                <p class="text-xs text-muted-foreground">{{ t('admin.capital.table.hint') }}</p>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{{ t('admin.capital.table.date') }}</TableHead>
                        <TableHead>{{ t('admin.capital.table.type') }}</TableHead>
                        <TableHead>{{ t('admin.capital.table.label') }}</TableHead>
                        <TableHead class="text-right">{{ t('admin.capital.table.amount') }}</TableHead>
                        <TableHead>{{ t('admin.capital.table.by') }}</TableHead>
                        <TableHead v-if="isAdmin"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <template v-if="movements.length">
                        <TableRow v-for="movement in movements" :key="movement.id">
                            <TableCell class="text-sm">
                                {{ formatCalendarDate(movement.occurredOn) }}
                                <Badge variant="secondary" class="ml-1 text-xs">S{{ movement.weekNumber }}</Badge>
                            </TableCell>
                            <TableCell>
                                <Badge :variant="movement.type === 'deposit' ? 'default' : 'outline'">{{ t(`admin.capital.types.${movement.type}`) }}</Badge>
                            </TableCell>
                            <TableCell class="text-sm">{{ movement.label }}</TableCell>
                            <TableCell class="text-right text-sm font-medium" :class="movement.type === 'deposit' ? 'text-green-600' : 'text-destructive'">
                                {{ movement.type === 'deposit' ? '+' : '−' }}{{ formatCapitalAmount(movement.amount) }}
                            </TableCell>
                            <TableCell class="text-sm text-muted-foreground">{{ movement.createdByUsername ?? '—' }}</TableCell>
                            <TableCell v-if="isAdmin" class="text-right">
                                <DeleteButton
                                    :label="t('admin.capital.delete.label')"
                                    :title="t('admin.capital.delete.title')"
                                    :description="t('admin.capital.delete.description', { label: movement.label, amount: formatCapitalAmount(movement.amount) })"
                                    :cancel-label="t('admin.capital.delete.cancel')"
                                    :confirm-label="t('admin.capital.delete.confirm')"
                                    @confirm="destroyMovement(movement.id)"
                                />
                            </TableCell>
                        </TableRow>
                    </template>
                    <TableRow v-else>
                        <TableCell :colspan="isAdmin ? 6 : 5" class="h-24 text-center text-muted-foreground">{{ t('admin.capital.table.empty') }}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
    </div>
</template>
