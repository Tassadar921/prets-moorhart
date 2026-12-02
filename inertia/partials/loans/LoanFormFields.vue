<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Building2, User } from '@lucide/vue';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Textarea } from '~/components/ui/textarea';
import { DatePicker } from '~/components/ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select';
import { formatCalendarDate } from '~/lib/date_format';
import { computeLoanSchedule, installmentDueDate } from '~/lib/loan_schedule';
import { formatAmount, type IndividualOption, type LoanFormValues, type OrganizationOption } from '~/lib/loan_status';

const props = defineProps<{
    organizations: OrganizationOption[];
    individuals: IndividualOption[];
    errors: Partial<Record<string, string>>;
    readonly?: boolean;
}>();

const form = defineModel<LoanFormValues>({ required: true });

const { t } = useI18n();

// Disabled borrowers can't get a new loan, but the current borrower of an existing one stays listed.
const organizationOptions = computed(() => props.organizations.filter((option) => option.enabled || option.id === form.value.organizationId));
const individualOptions = computed(() => props.individuals.filter((option) => option.enabled || option.id === form.value.borrowerId));

const schedule = computed(() => computeLoanSchedule(Number(form.value.amount), Number(form.value.weeklyRate || 0), Number(form.value.durationWeeks)));
const endDate = computed(() => (form.value.startDate && Number(form.value.durationWeeks) >= 1 ? installmentDueDate(form.value.startDate, Math.round(Number(form.value.durationWeeks))) : null));
</script>

<template>
    <div class="space-y-4">
        <div class="space-y-2">
            <Label>{{ t('admin.loans.fields.borrower') }}</Label>
            <div class="flex gap-2">
                <Button type="button" size="sm" class="gap-1" :variant="form.borrowerType === 'organization' ? 'default' : 'outline'" :disabled="readonly" @click="form.borrowerType = 'organization'">
                    <Building2 class="size-4" />
                    {{ t('admin.loans.borrowerTypes.organization') }}
                </Button>
                <Button type="button" size="sm" class="gap-1" :variant="form.borrowerType === 'individual' ? 'default' : 'outline'" :disabled="readonly" @click="form.borrowerType = 'individual'">
                    <User class="size-4" />
                    {{ t('admin.loans.borrowerTypes.individual') }}
                </Button>
            </div>

            <Select v-if="form.borrowerType === 'organization'" v-model="form.organizationId" :disabled="readonly">
                <SelectTrigger class="w-full">
                    <SelectValue :placeholder="t('admin.loans.fields.organizationPlaceholder')" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem v-for="option in organizationOptions" :key="option.id" :value="option.id">{{ option.name }}</SelectItem>
                </SelectContent>
            </Select>
            <Select v-else v-model="form.borrowerId" :disabled="readonly">
                <SelectTrigger class="w-full">
                    <SelectValue :placeholder="t('admin.loans.fields.individualPlaceholder')" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem v-for="option in individualOptions" :key="option.id" :value="option.id">
                        {{ option.name }}
                        <span v-if="option.organization" class="text-muted-foreground">({{ option.organization }})</span>
                    </SelectItem>
                </SelectContent>
            </Select>
            <p v-if="form.borrowerType === 'organization' ? !organizationOptions.length : !individualOptions.length" class="text-xs text-muted-foreground">
                {{ t(form.borrowerType === 'organization' ? 'admin.loans.fields.noOrganization' : 'admin.loans.fields.noIndividual') }}
            </p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input v-model="form.amount" type="number" min="0.01" step="0.01" :label="t('admin.loans.fields.amount')" :error="errors.amount" :readonly="readonly" />
            <Input v-model="form.weeklyRate" type="number" min="0" step="0.1" :label="t('admin.loans.fields.weeklyRate')" :error="errors.weeklyRate" :readonly="readonly" />
            <Input v-model="form.durationWeeks" type="number" min="1" step="1" :label="t('admin.loans.fields.durationWeeks')" :error="errors.durationWeeks" :readonly="readonly" />
        </div>

        <div class="space-y-1">
            <Label>{{ t('admin.loans.fields.startDate') }}</Label>
            <DatePicker v-model="form.startDate" :disabled="readonly" :placeholder="t('admin.loans.fields.datePlaceholder')" class="w-full sm:max-w-xs" />
            <p v-if="errors.startDate" class="text-sm text-destructive">{{ errors.startDate }}</p>
        </div>

        <div v-if="schedule" class="grid grid-cols-2 gap-3 rounded-md bg-muted/40 p-3 text-sm sm:grid-cols-4">
            <div>
                <div class="text-xs text-muted-foreground">{{ t('admin.loans.summary.installment') }}</div>
                <div class="font-medium">{{ formatAmount(schedule.installment) }}</div>
            </div>
            <div>
                <div class="text-xs text-muted-foreground">{{ t('admin.loans.summary.totalDue') }}</div>
                <div class="font-medium">{{ formatAmount(schedule.totalDue) }}</div>
            </div>
            <div>
                <div class="text-xs text-muted-foreground">{{ t('admin.loans.summary.totalInterest') }}</div>
                <div class="font-medium">{{ formatAmount(schedule.totalInterest) }}</div>
            </div>
            <div v-if="endDate">
                <div class="text-xs text-muted-foreground">{{ t('admin.loans.summary.endDate') }}</div>
                <div class="font-medium">{{ formatCalendarDate(endDate) }}</div>
            </div>
        </div>

        <div class="space-y-1">
            <Label>{{ t('admin.loans.fields.note') }}</Label>
            <Textarea v-model="form.note" maxlength="1000" auto-resize :readonly="readonly" />
            <p v-if="errors.note" class="text-sm text-destructive">{{ errors.note }}</p>
        </div>
    </div>
</template>
