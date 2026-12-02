<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { FileText, Image, Paperclip, X } from '@lucide/vue';
import { Button } from '~/components/ui/button';
import { GUARANTEE_ACCEPT, GUARANTEE_MAX_FILES, GUARANTEE_MAX_SIZE, formatFileSize } from '~/lib/loan_status';

/** Files chosen before the loan exists: sent with the creation form. */
const files = defineModel<File[]>({ required: true });

defineProps<{ errors?: string[] }>();

const { t } = useI18n();
const input = ref<HTMLInputElement | null>(null);
const rejected = ref<string[]>([]);

function onChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const chosen = Array.from(target.files ?? []);
    rejected.value = chosen.filter((file) => file.size > GUARANTEE_MAX_SIZE).map((file) => file.name);
    files.value = [...files.value, ...chosen.filter((file) => file.size <= GUARANTEE_MAX_SIZE)].slice(0, GUARANTEE_MAX_FILES);
    target.value = '';
}

function remove(index: number) {
    files.value = files.value.filter((_, position) => position !== index);
}
</script>

<template>
    <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" class="gap-1" :disabled="files.length >= GUARANTEE_MAX_FILES" @click="input?.click()">
                <Paperclip class="size-4" />
                {{ t('admin.loans.guarantee.addDocuments') }}
            </Button>
            <span class="text-xs text-muted-foreground">{{ t('admin.loans.guarantee.documentsHint') }}</span>
        </div>
        <input ref="input" type="file" multiple :accept="GUARANTEE_ACCEPT" class="hidden" @change="onChange" />

        <ul v-if="files.length" class="space-y-1">
            <li v-for="(file, index) in files" :key="`${file.name}-${index}`" class="flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
                <component :is="file.type.startsWith('image/') ? Image : FileText" class="size-4 shrink-0 text-muted-foreground" />
                <span class="truncate">{{ file.name }}</span>
                <span class="ml-auto shrink-0 text-xs text-muted-foreground">{{ formatFileSize(file.size) }}</span>
                <button type="button" class="shrink-0 hover:text-destructive" :aria-label="t('admin.loans.guarantee.removeDocument')" @click="remove(index)">
                    <X class="size-4" />
                </button>
            </li>
        </ul>
        <p v-if="rejected.length" class="text-xs text-destructive">{{ t('admin.loans.guarantee.tooLarge', { files: rejected.join(', ') }) }}</p>
        <p v-for="error in errors ?? []" :key="error" class="text-xs text-destructive">{{ error }}</p>
    </div>
</template>
