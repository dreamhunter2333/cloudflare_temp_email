<script setup lang="ts">
import { useRoute } from 'vue-router'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { onMounted, ref, watch } from 'vue';
import { processItem, type MailItem } from '../../utils/email-parser'
import { utcToLocalDate } from '../../utils';
import UiBadge from '@/components/ui/UiBadge.vue'
import UiCard from '@/components/ui/UiCard.vue'

const props = withDefaults(defineProps<{
    showEMailTo?: boolean
}>(), {
    showEMailTo: false
})

const { telegramApp, loading, useUTCDate } = useGlobalState()
const route = useRoute()

const curMail = ref<Partial<MailItem>>({});

watch(telegramApp, async () => {
    if (telegramApp.value.initData) {
        curMail.value = await fetchMailData();
    }
});

const fetchMailData = async (): Promise<Partial<MailItem>> => {
    try {
        const res = await api.fetch<MailItem>(`/telegram/get_mail`, {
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

onMounted(async () => {
    curMail.value = await fetchMailData();
});
</script>

<template>
    <div class="center">
        <UiCard v-if="curMail.message" :padded="false" class="tw:w-full tw:max-w-[800px] tw:border-0">
            <div class="tw:box-border tw:flex tw:h-[80vh] tw:flex-col tw:gap-2.5 tw:p-5">
                <div class="tw:flex tw:flex-wrap tw:gap-1 tw:wrap-anywhere">
                    <UiBadge variant="brand">ID: {{ curMail.id }}</UiBadge>
                    <UiBadge variant="brand">Date: {{ utcToLocalDate(curMail.created_at, useUTCDate) }}</UiBadge>
                    <UiBadge variant="brand">FROM: {{ curMail.source }}</UiBadge>
                    <UiBadge v-if="showEMailTo" variant="brand">TO: {{ curMail.address }}</UiBadge>
                </div>
                <iframe :srcdoc="curMail.message" class="tw:box-border tw:w-full tw:min-h-0 tw:flex-1"></iframe>
            </div>
        </UiCard>
    </div>
</template>


<style scoped>
.center {
    display: flex;
    text-align: start;
    place-items: center;
    justify-content: center;
}
</style>
