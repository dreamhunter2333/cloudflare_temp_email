<script setup lang="ts">
import { useScopedI18n } from '@/i18n/app'
import { onMounted, ref, useId } from 'vue'
import { Save } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSkeleton from '@/components/ui/UiSkeleton.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

interface AutoReplyResponse {
    source_prefix?: string
    enabled?: boolean
    name?: string
    message?: string
    subject?: string
}

const message = useMessage()
const sourcePrefix = ref("")
const enableAutoReply = ref(false)
const autoReplyMessage = ref("")
const subject = ref("")
const name = ref("")
const initialLoading = ref(true)

const { settings } = useGlobalState()


const { t } = useScopedI18n('views.index.AutoReply')
const fieldIdPrefix = useId()
const switchLabelId = `${fieldIdPrefix}-enable`
const nameInputId = `${fieldIdPrefix}-name`
const sourcePrefixInputId = `${fieldIdPrefix}-source-prefix`
const subjectInputId = `${fieldIdPrefix}-subject`
const messageInputId = `${fieldIdPrefix}-message`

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
    } finally {
        initialLoading.value = false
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
    <div class="tw:mx-auto tw:w-full tw:max-w-[800px] tw:text-start" v-if="settings.address">
        <div class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-5 tw:shadow-xs">
            <div class="tw:mb-4 tw:flex tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:pb-3.5">
                <h2 class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground">{{ t("settings") }}</h2>
                <UiButton v-if="!initialLoading" variant="brand" size="sm" @click="saveData">
                    <Save class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                    <span>{{ t('save') }}</span>
                </UiButton>
            </div>
            <UiSkeleton v-if="initialLoading" :lines="5" />
            <div v-else class="tw:space-y-4">
                <div class="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:rounded-lg tw:border tw:border-border tw:bg-muted/30 tw:px-3.5 tw:py-2.5">
                    <span :id="switchLabelId" class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableAutoReply') }}</span>
                    <UiSwitch v-model="enableAutoReply" :aria-labelledby="switchLabelId" />
                </div>
                <div class="tw:space-y-1.5">
                    <label :for="nameInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('name') }}</label>
                    <UiInput v-model="name" :input-id="nameInputId" :disabled="!enableAutoReply" />
                </div>
                <div class="tw:space-y-1.5">
                    <label :for="sourcePrefixInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('sourcePrefix') }}</label>
                    <UiInput v-model="sourcePrefix" :input-id="sourcePrefixInputId" :disabled="!enableAutoReply" :placeholder="t('sourcePrefixPlaceholder')" />
                </div>
                <div class="tw:space-y-1.5">
                    <label :for="subjectInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('subject') }}</label>
                    <UiInput v-model="subject" :input-id="subjectInputId" :disabled="!enableAutoReply" />
                </div>
                <div class="tw:space-y-1.5">
                    <label :for="messageInputId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('autoReply') }}</label>
                    <textarea
                        :id="messageInputId"
                        v-model="autoReplyMessage"
                        :disabled="!enableAutoReply"
                        rows="5"
                        class="tw:box-border tw:w-full tw:rounded-lg tw:border tw:border-input tw:bg-background tw:px-3 tw:py-2 tw:text-sm tw:text-foreground tw:placeholder:text-muted-foreground tw:transition-colors tw:focus:border-brand tw:focus:outline-none tw:focus:ring-2 tw:focus:ring-ring/30 tw:disabled:cursor-not-allowed tw:disabled:opacity-60 tw:disabled:bg-muted/60"
                    />
                </div>
            </div>
        </div>
    </div>
</template>
