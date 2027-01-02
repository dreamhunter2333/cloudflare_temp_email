<script setup lang="ts">
import UiButton from '@/components/ui/UiButton.vue'
import UiCard from '@/components/ui/UiCard.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'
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
</script>

<template>
    <UiCard>
        <details :data-custom-model-editing="available && showCustomModel || undefined">
            <summary class="tw:cursor-pointer tw:text-sm tw:font-semibold">{{ t('mailAiAssistant') }}</summary>
            <div class="tw:mt-3 tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:text-sm">
                <span>{{ t('translationLanguage') }}</span>
                <UiSelect v-model="mailTranslationLanguage" filterable flip class="tw:min-w-0 tw:max-w-[220px] tw:flex-auto tw:basis-36"
                    :aria-label="t('translationLanguage')"
                    :options="[{ label: t('followInterfaceLanguage'), value: '' }, ...languageOptions]" />
            </div>
            <template v-if="available">
                <UiSeparator class="tw:my-4" />
                <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3">
                    <div class="tw:min-w-0 tw:flex-1 tw:basis-56">
                        <div class="tw:text-sm tw:font-medium">{{ t('customAiModel') }}</div>
                        <div :id="modelDescriptionId" class="tw:text-xs tw:text-muted-foreground">{{ t('customAiDescription') }}</div>
                    </div>
                    <UiButton variant="outline" aria-haspopup="dialog" :aria-describedby="modelDescriptionId"
                        @click="showCustomModel = true">{{ t('customAiConfigure') }}</UiButton>
                </div>
            </template>
        </details>
        <UiDialog v-if="available" v-model:show="showCustomModel" :title="t('customAiModel')"
            :mask-closable="false" class="tw:max-w-[640px]">
            <CustomMailModelForm />
        </UiDialog>
    </UiCard>
</template>
