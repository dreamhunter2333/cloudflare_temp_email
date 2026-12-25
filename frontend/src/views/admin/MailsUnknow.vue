<script setup lang="ts">
import { api } from '../../api'
import type { MailItem } from '../../utils/email-parser'
import MailBox from '../../components/MailBox.vue';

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

const fetchMailUnknowData = async (limit: number, offset: number): Promise<FetchMailResult> => {
    return await api.fetch<FetchMailResult>(
        `/admin/mails_unknow`
        + `?limit=${limit}`
        + `&offset=${offset}`
    );
}

const deleteMail = async (curMailId: string | number) => {
    await api.fetch(`/admin/mails/${curMailId}`, { method: 'DELETE' });
};
</script>

<template>
    <div style="margin-top: 10px;">
        <MailBox :enableUserDeleteEmail="true" :fetchMailData="fetchMailUnknowData" :deleteMail="deleteMail" />
    </div>
</template>
