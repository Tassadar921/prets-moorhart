<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { router, useForm } from '@inertiajs/vue3';
import { FileText, Paperclip, Trash2 } from '@lucide/vue';
import { urlFor } from '~/client';
import { Button } from '~/components/ui/button';
import { formatDateTime } from '~/lib/date_format';
import { GUARANTEE_ACCEPT, GUARANTEE_MAX_FILES, GUARANTEE_MAX_SIZE, formatFileSize, type LoanDocumentRow } from '~/lib/loan_status';

const props = defineProps<{
    loanId: string;
    documents: LoanDocumentRow[];
    canEdit: boolean;
}>();

const { t } = useI18n();
const input = ref<HTMLInputElement | null>(null);
const rejected = ref<string[]>([]);
const upload = useForm<{ documents: File[] }>({ documents: [] });

function documentUrl(documentId: string): string {
    return urlFor('admin.loans.documents.show', { id: props.loanId, documentId });
}

function onChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const chosen = Array.from(target.files ?? []);
    target.value = '';
    rejected.value = chosen.filter((file) => file.size > GUARANTEE_MAX_SIZE).map((file) => file.name);
    upload.documents = chosen.filter((file) => file.size <= GUARANTEE_MAX_SIZE).slice(0, GUARANTEE_MAX_FILES);
    if (!upload.documents.length) return;
    upload.post(urlFor('admin.loans.documents.store', { id: props.loanId }), { preserveScroll: true, onFinish: () => upload.reset() });
}

function remove(documentId: string) {
    router.delete(urlFor('admin.loans.documents.destroy', { id: props.loanId, documentId }), { preserveScroll: true });
}

/** Errors on documents[0], documents[1]… come back under their own keys. */
function uploadErrors(): string[] {
    return Object.entries(upload.errors as Record<string, string>)
        .filter(([key]) => key.startsWith('documents'))
        .map(([, message]) => message);
}
</script>

<template>
    <div class="space-y-3">
        <div v-if="documents.length" class="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div v-for="document in documents" :key="document.id" class="flex items-center gap-3 rounded-md border p-2">
                <a :href="documentUrl(document.id)" target="_blank" rel="noopener" class="flex min-w-0 flex-1 items-center gap-3 hover:underline">
                    <img v-if="document.isImage" :src="documentUrl(document.id)" :alt="document.name" class="size-12 shrink-0 rounded border bg-muted/30 object-cover" loading="lazy" />
                    <div v-else class="flex size-12 shrink-0 items-center justify-center rounded border bg-muted/30">
                        <FileText class="size-6 text-muted-foreground" />
                    </div>
                    <div class="min-w-0">
                        <div class="truncate text-sm font-medium">{{ document.name }}</div>
                        <div class="text-xs text-muted-foreground">{{ formatFileSize(document.size) }} · {{ formatDateTime(document.createdAt) }}</div>
                    </div>
                </a>
                <Button v-if="canEdit" type="button" variant="ghost" size="icon" class="shrink-0" :aria-label="t('admin.loans.guarantee.removeDocument')" @click="remove(document.id)">
                    <Trash2 class="size-4" />
                </Button>
            </div>
        </div>
        <p v-else class="text-sm text-muted-foreground">{{ t('admin.loans.guarantee.noDocuments') }}</p>

        <div v-if="canEdit" class="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" class="gap-1" :loading="upload.processing" :disabled="upload.processing" @click="input?.click()">
                <Paperclip class="size-4" />
                {{ t('admin.loans.guarantee.addDocuments') }}
            </Button>
            <span class="text-xs text-muted-foreground">{{ t('admin.loans.guarantee.documentsHint') }}</span>
            <input ref="input" type="file" multiple :accept="GUARANTEE_ACCEPT" class="hidden" @change="onChange" />
        </div>
        <p v-if="rejected.length" class="text-xs text-destructive">{{ t('admin.loans.guarantee.tooLarge', { files: rejected.join(', ') }) }}</p>
        <p v-for="error in uploadErrors()" :key="error" class="text-xs text-destructive">{{ error }}</p>
    </div>
</template>
