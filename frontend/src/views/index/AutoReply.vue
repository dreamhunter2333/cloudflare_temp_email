<script setup lang="ts">
import { useScopedI18n } from '@/i18n/app'
import { onMounted, ref } from 'vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'

interface AutoReplyResponse {
    source_prefix?: string
    enabled?: boolean
    name?: string
    message?: string
    subject?: string
}

const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error && error.message) return error.message;
    if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' && error.message) {
        return error.message;
    }
    return "error";
}

const message = useMessage()
const sourcePrefix = ref("")
const enableAutoReply = ref(false)
const autoReplyMessage = ref("")
const subject = ref("")
const name = ref("")

const { settings } = useGlobalState()


const { t } = useScopedI18n('views.index.AutoReply')

const fetchData = async () => {
    try {
        const res = await api.fetch<AutoReplyResponse>("/api/auto_reply")
        sourcePrefix.value = res.source_prefix || ""
        enableAutoReply.value = res.enabled || false
        name.value = res.name || ""
        autoReplyMessage.value = res.message || ""
        subject.value = res.subject || ""
    } catch (error) {
        message.error(getErrorMessage(error));
    }
}

const saveData = async () => {
    try {
        await api.fetch("/api/auto_reply", {
            method: "POST",
            body: JSON.stringify({
                auto_reply: {
                    enabled: enableAutoReply.value,
                    source_prefix: sourcePrefix.value,
                    name: name.value,
                    message: autoReplyMessage.value,
                    subject: subject.value,
                }
            })
        })
        message.success(t("success"))
    } catch (error) {
        message.error(getErrorMessage(error));
    }
}

onMounted(async () => {
    await fetchData()
})
</script>

<template>
    <div class="center">
        <n-card :bordered="false" embedded v-if="settings.address" :title='t("settings")'>
            <div class="right">
                <n-button type="primary" @click="saveData">{{ t('save') }}</n-button>
            </div>
            <div class="left">
                <n-form-item :label="t('enableAutoReply')" label-placement="left">
                    <n-switch v-model:value="enableAutoReply" />
                </n-form-item>
                <n-form-item :label="t('name')" label-placement="left">
                    <n-input :disabled="!enableAutoReply" v-model:value="name" />
                </n-form-item>
                <n-form-item :label="t('sourcePrefix')" label-placement="left">
                    <n-input :disabled="!enableAutoReply" v-model:value="sourcePrefix"
                        :placeholder="t('sourcePrefixPlaceholder')" />
                </n-form-item>
                <n-form-item :label="t('subject')" label-placement="left">
                    <n-input :disabled="!enableAutoReply" v-model:value="subject" />
                </n-form-item>
                <n-form-item :label="t('autoReply')" label-placement="left">
                    <n-input :disabled="!enableAutoReply" type="textarea" v-model:value="autoReplyMessage" />
                </n-form-item>
            </div>
        </n-card>
    </div>
</template>

<style scoped>
.n-card {
    max-width: 800px;
}

.n-button {
    text-align: start;
}

.center {
    display: flex;
    text-align: center;
    place-items: center;
    justify-content: center;
}

.left {
    text-align: start;
    place-items: left;
    justify-content: left;
}

.right {
    text-align: end;
    place-items: right;
    justify-content: right;
}
</style>
