<script setup lang="ts">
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
    <form method="post" :aria-label="t('customAiModel')" @submit.prevent="saveModel" @input="status = ''">
        <n-space v-if="!draft.useProxy && !profile?.useProxy" vertical>
            <n-text depth="2">{{ t('customAiNotice') }}</n-text>
        </n-space>
        <n-form-item :label="t('customAiProtocol')" :label-props="{ id: id + '-protocol' }">
            <n-radio-group v-model:value="draft.protocol" name="protocol" :aria-labelledby="id + '-protocol'"
                @update:value="connectionChanged">
                <n-space>
                    <n-radio v-for="option in customProtocols" :key="option.value" :value="option.value">{{ option.label }}</n-radio>
                </n-space>
            </n-radio-group>
        </n-form-item>
        <n-form-item label="API Base URL" required :label-props="{ for: id + '-url' }"
            :validation-status="invalidUrl ? 'error' : undefined">
            <n-input v-model:value="draft.baseUrl" placeholder="https://ai.example.com/v1"
                :input-props="{ id: id + '-url', name: 'baseUrl', inputmode: 'url', required: true,
                    spellcheck: false, autocapitalize: 'none', 'aria-invalid': invalidUrl,
                    'aria-describedby': invalidUrl ? id + '-url-error' : undefined }"
                @update:value="connectionChanged" />
            <template #feedback>
                <span v-if="invalidUrl" :id="id + '-url-error'" role="alert">{{ t('customAiInvalidUrl') }}</span>
            </template>
        </n-form-item>
        <n-form-item v-if="isHttps || draft.useProxy" :show-label="false">
            <n-space vertical>
                <n-checkbox v-model:checked="draft.useProxy" :aria-describedby="id + '-proxy-help'">{{ t('customAiUseProxy') }}</n-checkbox>
                <n-text :id="id + '-proxy-help'" :type="isHttps ? 'default' : 'warning'" depth="2">
                    {{ isHttps ? t('customAiProxyHelp') : aiT('customProxyUnavailable') }}
                </n-text>
            </n-space>
        </n-form-item>
        <n-form-item :label="t('customAiModelName')" required :label-props="{ for: id + '-model' }">
            <n-input v-model:value="draft.model"
                :input-props="{ id: id + '-model', name: 'model', required: true, pattern: '.*\\S.*', spellcheck: false, autocapitalize: 'none' }" />
        </n-form-item>
        <n-form-item label="API Key" required :label-props="{ for: id + '-key' }">
            <n-input v-model:value="draft.apiKey" type="password" show-password-on="click"
                :input-props="{ id: id + '-key', name: 'apiKey', required: true, pattern: '.*\\S.*', autocomplete: 'off' }" />
        </n-form-item>
        <n-form-item :label="t('customAiSummaryPrompt')" :label-props="{ for: id + '-prompt' }">
            <n-input v-model:value="draft.summaryPrompt" type="textarea" :rows="2" maxlength="2000"
                :input-props="{ id: id + '-prompt', name: 'summaryPrompt' }" />
        </n-form-item>
        <n-space align="center">
            <n-button type="primary" attr-type="submit">{{ t('customAiSave') }}</n-button>
            <n-button v-if="profile" attr-type="button" quaternary @click="clearModel">{{ t('customAiClear') }}</n-button>
            <n-text role="status" depth="3">{{ status ? t(status) : '' }}</n-text>
        </n-space>
    </form>
</template>
