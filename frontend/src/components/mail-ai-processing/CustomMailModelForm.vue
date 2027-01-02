<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiChoiceRow from '@/components/ui/UiChoiceRow.vue'
import { ref, useId, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { customProtocols, normalizeModelBaseUrl, type CustomModelProtocol } from './customMailModel'
import { useCustomMailModel } from './useCustomMailModel'

const { t } = useScopedI18n('views.index.AccountSettings')
const { t: aiT } = useScopedI18n('components.MailProcessing')
const { address, profile, apiKey, save, clear } = useCustomMailModel()
const isHttps = window.location.protocol === 'https:'
const id = useId()
interface CustomMailModelDraft {
    protocol: CustomModelProtocol
    baseUrl: string
    model: string
    apiKey: string
    summaryPrompt: string
    useProxy: boolean
}

const draft = ref<CustomMailModelDraft>({
    protocol: 'openai-chat',
    baseUrl: '',
    model: '',
    apiKey: '',
    summaryPrompt: '',
    useProxy: false,
})
const invalidUrl = ref(false)
const status = ref('')

watch([address, profile, apiKey], () => {
    draft.value = {
        protocol: profile.value?.protocol || 'openai-chat',
        baseUrl: profile.value?.baseUrl || '',
        model: profile.value?.model || '',
        apiKey: apiKey.value,
        summaryPrompt: profile.value?.summaryPrompt || '',
        useProxy: profile.value?.useProxy === true,
    }
    invalidUrl.value = false
}, { immediate: true })
watch(address, () => { status.value = '' })

function connectionChanged() {
    draft.value.apiKey = ''
    invalidUrl.value = false
    status.value = ''
}

function saveModel(event: Event) {
    const { protocol, baseUrl, model, apiKey: key, summaryPrompt, useProxy } = draft.value
    const url = normalizeModelBaseUrl(baseUrl)
    if (!url) {
        invalidUrl.value = true
        const form = event.currentTarget instanceof HTMLFormElement ? event.currentTarget : null
        const input = form?.elements.namedItem('baseUrl')
        if (input instanceof HTMLElement) {
            input.focus()
        }
        return
    }
    if (!model.trim() || !key.trim()) return
    save({ protocol, baseUrl: url, model: model.trim(), summaryPrompt: summaryPrompt.trim(), useProxy }, key.trim())
    status.value = 'customAiSaved'
}

function clearModel() {
    clear()
    status.value = 'customAiCleared'
}
</script>

<template>
    <form method="post" :aria-label="t('customAiModel')" class="tw:space-y-4 tw:text-sm"
        @submit.prevent="saveModel" @input="status = ''">
        <div v-if="!draft.useProxy && !profile?.useProxy" class="tw:text-muted-foreground">{{ t('customAiNotice') }}</div>
        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-x-3 tw:gap-y-1.5">
            <span class="tw:font-medium">{{ t('customAiProtocol') }}</span>
            <UiChoiceRow v-model="draft.protocol" :name="id + '-protocol'" :label="t('customAiProtocol')" :options="customProtocols"
                hide-label class="tw:min-w-0 tw:grow tw:basis-56" @update:model-value="connectionChanged" />
        </div>
        <div class="tw:space-y-1.5">
            <label :for="id + '-url'">API Base URL <span class="tw:text-destructive">*</span></label>
            <UiInput :id="id + '-url'" v-model="draft.baseUrl" placeholder="https://ai.example.com/v1"
                name="baseUrl" inputmode="url" required spellcheck="false" autocapitalize="none"
                :aria-invalid="invalidUrl" :aria-describedby="invalidUrl ? id + '-url-error' : undefined"
                :class="{ 'tw:border-destructive': invalidUrl }" @update:model-value="connectionChanged" />
            <div v-if="invalidUrl" :id="id + '-url-error'" role="alert" class="tw:text-destructive">{{ t('customAiInvalidUrl') }}</div>
        </div>
        <div v-if="isHttps || draft.useProxy" class="tw:space-y-1">
            <UiCheckbox v-model="draft.useProxy" :aria-describedby="id + '-proxy-help'" @update:model-value="status = ''">{{ t('customAiUseProxy') }}</UiCheckbox>
            <div :id="id + '-proxy-help'" class="tw:text-xs" :class="isHttps ? 'tw:text-muted-foreground' : 'tw:text-amber-600'">
                {{ isHttps ? t('customAiProxyHelp') : aiT('customProxyUnavailable') }}
            </div>
        </div>
        <div class="tw:space-y-1.5">
            <label :for="id + '-model'">{{ t('customAiModelName') }} <span class="tw:text-destructive">*</span></label>
            <UiInput :id="id + '-model'" v-model="draft.model" name="model" required pattern=".*\S.*"
                spellcheck="false" autocapitalize="none" />
        </div>
        <div class="tw:space-y-1.5">
            <label :for="id + '-key'">API Key <span class="tw:text-destructive">*</span></label>
            <UiInput :id="id + '-key'" v-model="draft.apiKey" type="password" show-password-toggle
                name="apiKey" required pattern=".*\S.*" autocomplete="off" />
        </div>
        <div class="tw:space-y-1.5">
            <label :for="id + '-prompt'">{{ t('customAiSummaryPrompt') }}</label>
            <textarea :id="id + '-prompt'" v-model="draft.summaryPrompt" name="summaryPrompt" rows="2" maxlength="2000"
                class="tw:box-border tw:block tw:w-full tw:rounded-lg tw:border tw:border-input tw:bg-background tw:px-3 tw:py-2 tw:text-sm tw:text-foreground tw:focus:border-brand tw:focus:outline-none tw:focus:ring-2 tw:focus:ring-ring/30" />
        </div>
        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
            <UiButton variant="brand" type="submit">{{ t('customAiSave') }}</UiButton>
            <UiButton v-if="profile" variant="ghost" @click="clearModel">{{ t('customAiClear') }}</UiButton>
            <span role="status" class="tw:text-muted-foreground">{{ status ? t(status) : '' }}</span>
        </div>
    </form>
</template>
