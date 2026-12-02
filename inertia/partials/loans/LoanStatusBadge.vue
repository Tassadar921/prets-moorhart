<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { Badge } from '~/components/ui/badge';
import { LOAN_STATUS_CLASSES, type LoanStatus } from '~/lib/loan_status';

defineProps<{ status: LoanStatus }>();

const { t } = useI18n();
</script>

<template>
    <Badge :class="LOAN_STATUS_CLASSES[status]">{{ t(`admin.loans.statuses.${status}`) }}</Badge>
</template>
