<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Textarea } from '~/components/ui/textarea';
import { formatAmount, type LoanFormValues } from '~/lib/loan_status';

const props = defineProps<{
    /** What the borrower will pay back in total: the valuables must be worth at least that. */
    totalDue: number | null;
    errors: Partial<Record<string, string>>;
    readonly?: boolean;
}>();

const form = defineModel<LoanFormValues>({ required: true });

const { t } = useI18n();

const MAX_LENGTH = 1024;

const hasCollateral = computed(() => form.value.collateralDescription.trim().length > 0);
const tooLow = computed(() => hasCollateral.value && props.totalDue !== null && form.value.collateralValue !== '' && Number(form.value.collateralValue) < props.totalDue);
const missingValue = computed(() => hasCollateral.value && form.value.collateralValue === '');
</script>

<template>
    <div class="space-y-3">
        <div class="space-y-1">
            <Label>{{ t('admin.loans.guarantee.collateralDescription') }}</Label>
            <Textarea v-model="form.collateralDescription" :maxlength="MAX_LENGTH" auto-resize :readonly="readonly" :placeholder="t('admin.loans.guarantee.collateralPlaceholder')" />
            <div class="flex justify-between gap-2 text-xs text-muted-foreground">
                <span>{{ t('admin.loans.guarantee.collateralHint') }}</span>
                <span>{{ form.collateralDescription.length }} / {{ MAX_LENGTH }}</span>
            </div>
            <p v-if="errors.collateralDescription" class="text-sm text-destructive">{{ errors.collateralDescription }}</p>
        </div>

        <div v-if="hasCollateral" class="space-y-1">
            <Input
                v-model="form.collateralValue"
                type="number"
                min="0"
                step="0.01"
                class="sm:max-w-xs"
                :label="t('admin.loans.guarantee.collateralValue')"
                :error="errors.collateralValue"
                :readonly="readonly"
            />
            <p v-if="totalDue !== null" class="text-xs" :class="tooLow || missingValue ? 'text-destructive' : 'text-muted-foreground'">
                {{ t('admin.loans.guarantee.collateralMinimum', { amount: formatAmount(totalDue) }) }}
            </p>
        </div>
    </div>
</template>
