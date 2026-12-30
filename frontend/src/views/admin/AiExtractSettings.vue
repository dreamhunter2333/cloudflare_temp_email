<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'
import UiStringList from '@/components/ui/UiStringList.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

interface AiExtractSettingsModel {
  enableAllowList: boolean
  allowList: string[]
}

const message = useMessage()
const { t } = useScopedI18n('views.admin.AiExtractSettings')

const settings = ref<AiExtractSettingsModel>({
  enableAllowList: false,
  allowList: [],
})
const initialLoading = ref(true)
const saving = ref(false)

const fetchData = async () => {
  try {
    const res = await api.fetch<Partial<AiExtractSettingsModel>>('/admin/ai_extract/settings')
    if (res) Object.assign(settings.value, res)
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initialLoading.value = false
  }
}

const saveSettings = async () => {
  if (saving.value) return
  saving.value = true
  try {
    await api.fetch('/admin/ai_extract/settings', {
      method: 'POST',
      body: JSON.stringify(settings.value),
    })
    message.success(t('successTip'))
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await fetchData()
})
</script>

<template>
  <UiSettingsCard
    :title="t('title')"
    :save-label="t('save')"
    :saving="saving"
    :loading="initialLoading"
    @save="saveSettings"
  >
    <div class="tw:space-y-4">
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
        <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableAllowList') }}</span>
        <UiSwitch v-model="settings.enableAllowList" :aria-label="t('enableAllowList')" />
      </div>

      <UiAlert v-if="!settings.enableAllowList" variant="info">
        {{ t('disabledTip') }}
      </UiAlert>

      <div v-else class="tw:space-y-4 tw:border-t tw:border-border tw:pt-4">
        <UiAlert variant="warning">
          {{ t('enableAllowListTip') }}
        </UiAlert>
        <div class="tw:space-y-2">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('allowList') }}</label>
          <UiStringList
            v-model="settings.allowList"
            :placeholder="t('allowListTip')"
            :empty-text="t('manualInputPrompt')"
          />
        </div>
      </div>
    </div>
  </UiSettingsCard>
</template>
