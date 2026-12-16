<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useScopedI18n } from '@/i18n/app'
import { ArrowBackIosNewFilled } from '@vicons/material'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { onMounted, watch } from 'vue';
import { processItem } from '../../utils/email-parser'
import { utcToLocalDate } from '../../utils';

const { telegramApp, loading, useUTCDate } = useGlobalState()
const route = useRoute()
const router = useRouter()
const { t } = useScopedI18n('components.MailBox')

const curMail = ref({});

watch(telegramApp, async () => {
    if (telegramApp.value.initData) {
        curMail.value = await fetchMailData();
    }
});

const fetchMailData = async () => {
    try {
        const res = await api.fetch(`/telegram/get_mail`, {
            method: 'POST',
            body: JSON.stringify({
                initData: telegramApp.value.initData,
                mailId: route.query.mail_id
            })
        });
        loading.value = true;
        return await processItem(res);
    }
    catch (error) {
        console.error(error);
        return {};
    }
    finally {
        loading.value = false;
    }
};

const openMailbox = () => {
    router.push('/')
}

onMounted(async () => {
    curMail.value = await fetchMailData();
});
</script>

<template>
    <div class="mail-page">
        <div class="mail-toolbar">
            <n-button size="small" tertiary type="primary" @click="openMailbox">
                <template #icon>
                    <n-icon :component="ArrowBackIosNewFilled" />
                </template>
                {{ t('backToList') }}
            </n-button>
        </div>
        <n-card :bordered="false" embedded v-if="curMail.message" class="mail-card">
            <div class="mail-meta">
                <n-tag type="info">
                    ID: {{ curMail.id }}
                </n-tag>
                <n-tag type="info">
                    Date: {{ utcToLocalDate(curMail.created_at, useUTCDate) }}
                </n-tag>
                <n-tag type="info">
                    FROM: {{ curMail.source }}
                </n-tag>
                <n-tag v-if="curMail.address" type="info">
                    TO: {{ curMail.address }}
                </n-tag>
            </div>
            <iframe :srcdoc="curMail.message" class="mail-frame"></iframe>
        </n-card>
    </div>
</template>

<style scoped>
.mail-page {
    max-width: 800px;
    width: 100%;
    margin: 0 auto;
    padding: 0 8px;
    box-sizing: border-box;
}

.mail-toolbar {
    display: flex;
    justify-content: flex-start;
    margin: 8px 0;
}

.mail-card {
    width: 100%;
    box-sizing: border-box;
}

.mail-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.mail-meta :deep(.n-tag) {
    max-width: 100%;
    height: auto;
    white-space: normal;
    overflow-wrap: anywhere;
    text-align: start;
}

.mail-frame {
    margin-top: 10px;
    width: 100%;
    height: 70vh;
    border: 0;
    display: block;
}
</style>
