<script setup lang="ts">
import { ref } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { Search } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import type { MailItem } from '../../utils/email-parser'
import MailBox from '../../components/MailBox.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiInput from '@/components/ui/UiInput.vue';

interface MailboxItem extends MailItem {
    id: string | number
    is_unread?: number
    checked?: boolean
}

interface FetchMailResult {
    results: MailboxItem[]
    count?: number
    hasMore?: boolean
}

const { adminMailTabAddress } = useGlobalState()

const { t } = useScopedI18n('views.admin.Mails')

const mailBoxKey = ref<string | number>("")

const queryMail = () => {
    adminMailTabAddress.value = adminMailTabAddress.value.trim();
    mailBoxKey.value = Date.now();
}

const fetchMailData = async (limit: number, offset: number): Promise<FetchMailResult> => {
    return await api.fetch<FetchMailResult>(
        `/admin/mails`
        + `?limit=${limit}`
        + `&offset=${offset}`
        + (adminMailTabAddress.value ? `&address=${adminMailTabAddress.value}` : '')
    );
}

const deleteMail = async (curMailId: string | number) => {
    await api.fetch(`/admin/mails/${curMailId}`, { method: 'DELETE' });
};
</script>

<template>
    <div class="tw:mt-2.5 tw:space-y-3">
        <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
            <UiInput
                v-model="adminMailTabAddress"
                size="sm"
                clearable
                :placeholder="t('addressQueryTip')"
                class="tw:min-w-[180px] tw:flex-1"
                @enter="queryMail"
            >
                <template #prefix>
                    <Search class="tw:h-3.5 tw:w-3.5" />
                </template>
            </UiInput>
            <UiButton variant="brand" size="sm" @click="queryMail">
                <Search class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('query') }}</span>
            </UiButton>
        </div>
        <MailBox :key="mailBoxKey" :enableUserDeleteEmail="true" :fetchMailData="fetchMailData"
            :deleteMail="deleteMail" :showFilterInput="true" />
    </div>
</template>
