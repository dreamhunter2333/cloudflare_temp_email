<script setup lang="ts">
import { ref, useId } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { getLocaleOptions } from '@/i18n/locale-registry'
import { useGlobalState } from '../../store'
import CustomMailModelForm from './CustomMailModelForm.vue'
import { useCustomMailModel } from './useCustomMailModel'

const { t } = useScopedI18n('views.index.AccountSettings')
const { mailTranslationLanguage } = useGlobalState()
const languageOptions = getLocaleOptions()
const { available } = useCustomMailModel()
const showCustomModel = ref(false)
const modelDescriptionId = useId()
const modelDialogTitleId = useId()
</script>

<template>
    <n-card embedded>
        <details :data-custom-model-editing="available && showCustomModel || undefined">
            <summary class="mail-ai-settings-heading"><n-text strong>{{ t('mailAiAssistant') }}</n-text></summary>
            <n-form-item class="mail-ai-language" :label="t('translationLanguage')" label-placement="left" label-align="left" :show-feedback="false"
                :label-props="{ for: 'mail-translation-language' }">
                <n-select v-model:value="mailTranslationLanguage" filterable class="translation-language-select"
                    :input-props="{ id: 'mail-translation-language' }"
                    :options="[{ label: t('followInterfaceLanguage'), value: '' }, ...languageOptions]" />
            </n-form-item>
            <template v-if="available">
                <n-divider />
                <n-space align="center" justify="space-between">
                    <n-space vertical :size="2">
                        <n-text strong>{{ t('customAiModel') }}</n-text>
                        <n-text :id="modelDescriptionId" depth="2">{{ t('customAiDescription') }}</n-text>
                    </n-space>
                    <n-button secondary aria-haspopup="dialog" :aria-describedby="modelDescriptionId"
                        @click="showCustomModel = true">{{ t('customAiConfigure') }}</n-button>
                </n-space>
            </template>
        </details>
        <n-modal v-if="available" v-model:show="showCustomModel" preset="card" closable :mask-closable="false"
            :aria-labelledby="modelDialogTitleId" style="width: min(640px, calc(100vw - 32px));">
            <template #header><span :id="modelDialogTitleId">{{ t('customAiModel') }}</span></template>
            <CustomMailModelForm />
        </n-modal>
    </n-card>
</template>

<style scoped>
.mail-ai-settings-heading {
    cursor: pointer;
}

.mail-ai-language {
    margin-block-start: 12px;
}

.translation-language-select {
    min-width: 0;
    max-width: 220px;
    margin-inline-start: auto;
}
</style>
