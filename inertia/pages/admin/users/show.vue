<script setup lang="ts">
import AdminLayout from '~/layouts/admin.vue';
import { formatDateTime } from '~/lib/date_format';
import { useAdminLayout } from '~/composables/use_admin_layout';
import { useAuth } from '~/composables/use_auth';
import { useI18n } from 'vue-i18n';
import { ref } from 'vue';
import { router } from '@inertiajs/vue3';
import { urlFor } from '~/client';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Checkbox } from '~/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select';
import DeleteButton from '~/components/ui/DeleteButton.vue';
import { Link } from '@adonisjs/inertia/vue';
import { ArrowLeft } from '@lucide/vue';
import type { Data } from '@generated/data';

defineOptions({ layout: AdminLayout });

const { t } = useI18n();
const { pageTitle } = useAdminLayout();
const { isAdmin } = useAuth();

const props = defineProps<{
    targetUser: Data.User;
}>();

pageTitle.value = `${t('admin.users.show.title')} - ${props.targetUser.username}`;

const ALL_ROLES = ['admin', 'auditor', 'client'] as const;
const canManageTarget = isAdmin;

const username = ref(props.targetUser.username);
const role = ref(props.targetUser.role);
const enabled = ref(props.targetUser.enabled);
const isSubmitting = ref(false);

function submit() {
    isSubmitting.value = true;
    router.put(
        urlFor('admin.users.update', { id: props.targetUser.id }),
        { username: username.value, role: role.value, enabled: enabled.value },
        {
            onFinish: () => {
                isSubmitting.value = false;
            },
        },
    );
}

function destroyUser() {
    router.delete(urlFor('admin.users.destroy', { id: props.targetUser.id }));
}
</script>

<template>
    <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
            <Button variant="outline" class="gap-2" as-child>
                <Link :href="urlFor('admin.users.index')">
                    <ArrowLeft class="size-4" />
                    {{ $t('admin.users.show.back') }}
                </Link>
            </Button>
            <div v-if="canManageTarget" class="flex items-center gap-4">
                <DeleteButton
                    :label="t('admin.users.show.delete')"
                    :title="t('admin.users.show.deleteConfirm.title')"
                    :description="t('admin.users.show.deleteConfirm.description', { username: props.targetUser.username })"
                    :cancel-label="t('admin.users.show.deleteConfirm.cancel')"
                    :confirm-label="t('admin.users.show.deleteConfirm.confirm')"
                    @confirm="destroyUser"
                />
                <Button :loading="isSubmitting" :disabled="isSubmitting" @click="submit">
                    {{ $t('admin.users.show.save') }}
                </Button>
            </div>
        </div>

        <div class="rounded-md border p-5 space-y-4">
            <div class="space-y-1">
                <Label for="username">{{ $t('admin.users.show.fields.username') }}</Label>
                <Input id="username" v-model="username" type="text" maxlength="50" :readonly="!canManageTarget" />
                <p class="text-xs text-muted-foreground text-right">{{ username.length }}/50</p>
            </div>

            <div class="space-y-1">
                <Label>{{ $t('admin.users.show.fields.role') }}</Label>
                <Select v-model="role" :disabled="!canManageTarget">
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem v-for="roleOption in ALL_ROLES" :key="roleOption" :value="roleOption">{{ $t(`admin.users.show.fields.roles.${roleOption}`) }}</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div class="flex items-center gap-2">
                <Checkbox id="enabled" :disabled="!canManageTarget" :model-value="enabled" @update:model-value="(v) => (enabled = !!v)" />
                <Label for="enabled" class="cursor-pointer">{{ $t('admin.users.show.fields.enabled') }}</Label>
            </div>
        </div>

        <div class="text-xs text-muted-foreground space-y-0.5 px-1">
            <div>
                {{ $t('admin.users.show.fields.id') }} :
                <span class="font-mono">{{ targetUser.id }}</span>
            </div>
            <div>{{ $t('admin.users.show.fields.createdAt') }} : {{ formatDateTime(targetUser.createdAt) }}</div>
            <div v-if="targetUser.updatedAt">{{ $t('admin.users.show.fields.updatedAt') }} : {{ formatDateTime(targetUser.updatedAt) }}</div>
            <div v-if="isAdmin">
                {{ $t('admin.users.show.fields.lastActivity') }} :
                {{ targetUser.lastActivity ? formatDateTime(targetUser.lastActivity) : $t('admin.users.table.never') }}
            </div>
        </div>
    </div>
</template>
