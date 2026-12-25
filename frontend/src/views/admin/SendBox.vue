<script setup lang="ts">
import { ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import SendBox from '../../components/SendBox.vue';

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
    <div>
        <n-input-group>
            <n-input v-model:value="adminSendBoxTabAddress" :placeholder="t('queryTip')" @keydown.enter="querySendBox" />
            <n-button @click="querySendBox" type="primary" tertiary>
                {{ t('query') }}
            </n-button>
        </n-input-group>
        <SendBox :key="sendBoxKey" style="margin-top: 10px;" :enableUserDeleteEmail="true" :deleteMail="deleteSenboxMail"
            :fetchMailData="fetchData" :showEMailFrom="true" />
    </div>
</template>

<style scoped>
.n-pagination {
    margin-top: 10px;
    margin-bottom: 10px;
}
</style>
