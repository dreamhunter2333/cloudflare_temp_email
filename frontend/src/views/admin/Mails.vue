<script setup>
import { ref } from 'vue';
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import MailFolders from '../../components/MailFolders.vue';

const { adminMailTabAddress } = useGlobalState()

const { t } = useScopedI18n('views.admin.Mails')

const mailBoxKey = ref("")
const addressInput = ref(adminMailTabAddress.value)

const queryMail = () => {
    addressInput.value = addressInput.value.trim();
    adminMailTabAddress.value = addressInput.value;
    mailBoxKey.value = Date.now();
}

const deleteMail = async (curMailId) => {
    await api.fetch(`/admin/mails/${curMailId}`, { method: 'DELETE' });
};
</script>

<template>
    <div style="margin-top: 10px;">
        <n-input-group>
            <n-input v-model:value="addressInput" :placeholder="t('addressQueryTip')"
                @keydown.enter="queryMail" clearable />
            <n-button @click="queryMail" type="primary" tertiary>
                {{ t('query') }}
            </n-button>
        </n-input-group>
        <div style="margin-top: 10px;"></div>
        <MailFolders endpoint="/admin/mails" :queryKey="mailBoxKey" :address="adminMailTabAddress"
            :enableUserDeleteEmail="true" :deleteMail="deleteMail" :showFilterInput="true" />
    </div>
</template>
