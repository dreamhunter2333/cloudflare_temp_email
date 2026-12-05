<script setup>
import { ref, useId, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { customProtocols, normalizeModelBaseUrl } from './customMailModel'
import { useCustomMailModel } from './useCustomMailModel'

const { t } = useScopedI18n('views.index.AccountSettings')
const { address, profile, apiKey, save, clear } = useCustomMailModel()
const id = useId()
const draft = ref({})
const invalidUrl = ref(false)
const status = ref('')

watch([address, profile, apiKey], () => {
    draft.value = {
        protocol: profile.value?.protocol || 'openai-chat',
        baseUrl: profile.value?.baseUrl || '',
        model: profile.value?.model || '',
        apiKey: apiKey.value,
        summaryPrompt: profile.value?.summaryPrompt || '',
    }
    invalidUrl.value = false
}, { immediate: true })
watch(address, () => { status.value = '' })

function connectionChanged() {
    draft.value.apiKey = ''
    invalidUrl.value = false
    status.value = ''
}

function saveModel(event) {
    const { protocol, baseUrl, model, apiKey: key, summaryPrompt } = draft.value
    const url = normalizeModelBaseUrl(baseUrl)
    if (!url) {
        invalidUrl.value = true
        event.currentTarget.elements.namedItem('baseUrl')?.focus()
        return
    }
    if (!model.trim() || !key.trim()) return
    save({ protocol, baseUrl: url, model: model.trim(), summaryPrompt: summaryPrompt.trim() }, key.trim())
    status.value = 'customAiSaved'
}

function clearModel() {
    clear()
    status.value = 'customAiCleared'
}
</script>

<template>
    <form method="post" :aria-labelledby="id + '-heading'" @submit.prevent="saveModel" @input="status = ''">
        <n-space vertical>
            <n-text :id="id + '-heading'" strong>{{ t('customAiModel') }}</n-text>
            <n-text depth="3">{{ t('customAiNotice') }}</n-text>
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
