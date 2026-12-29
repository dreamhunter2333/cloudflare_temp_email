<script setup lang="ts">
import { ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Search } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import SendBox from '../../components/SendBox.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiInput from '@/components/ui/UiInput.vue';

interface SentMailItem {
    id: string | number
    address: string
    raw: string
    created_at: string
    to_mail?: string
    subject?: string
    is_html?: boolean
    content?: string
    checked?: boolean
}

interface FetchSentMailResult {
    results: SentMailItem[]
    count: number
}

const { adminSendBoxTabAddress } = useGlobalState()

const { t } = useScopedI18n('views.admin.SendBox')

const sendBoxKey = ref<string | number>('')

const querySendBox = () => {
    adminSendBoxTabAddress.value = adminSendBoxTabAddress.value.trim();
    sendBoxKey.value = Date.now();
}

const fetchData = async (limit: number, offset: number): Promise<FetchSentMailResult> => {
    adminSendBoxTabAddress.value = adminSendBoxTabAddress.value.trim();
    return await api.fetch<FetchSentMailResult>(
        `/admin/sendbox?limit=${limit}&offset=${offset}`
        + (adminSendBoxTabAddress.value ? `&address=${adminSendBoxTabAddress.value}` : '')
    );
}

const deleteSenboxMail = async (curMailId: string | number) => {
    await api.fetch(`/admin/sendbox/${curMailId}`, { method: 'DELETE' });
};
</script>

<template>
    <div class="tw:mt-2.5 tw:space-y-3">
        <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
            <UiInput
                v-model="adminSendBoxTabAddress"
                size="sm"
                clearable
                :placeholder="t('queryTip')"
                class="tw:min-w-[180px] tw:flex-1"
                @enter="querySendBox"
            >
                <template #prefix>
                    <Search class="tw:h-3.5 tw:w-3.5" />
                </template>
            </UiInput>
            <UiButton variant="brand" size="sm" @click="querySendBox">
                <Search class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('query') }}</span>
            </UiButton>
        </div>
        <SendBox :key="sendBoxKey" :enableUserDeleteEmail="true" :deleteMail="deleteSenboxMail"
            :fetchMailData="fetchData" :showEMailFrom="true" />
    </div>
</template>
