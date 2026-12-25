<script setup>
import { api } from '../../api'
import MailFolders from '../../components/MailFolders.vue';

const deleteMail = async (curMailId) => {
    await api.fetch(`/admin/mails/${curMailId}`, { method: 'DELETE' });
};
</script>

<template>
    <div style="margin-top: 10px;">
        <MailFolders endpoint="/admin/mails_unknow" :enableUserDeleteEmail="true" :deleteMail="deleteMail" />
    </div>
</template>
