<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Webhook as WebhookIcon } from '@lucide/vue'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'
import UiStringList from '@/components/ui/UiStringList.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

interface WebhookSettingsModel {
  enableAllowList: boolean
  allowList: string[]
}

const message = useMessage()
const { t } = useScopedI18n('views.admin.Webhook')
const { t: adminT } = useScopedI18n('views.Admin')

const webhookSettings = ref<WebhookSettingsModel>({
  enableAllowList: false,
  allowList: [],
})
const webhookEnabled = ref(false)
const initialLoading = ref(true)
const saving = ref(false)
const errorInfo = ref('')

const getSettings = async () => {
  try {
    const res = await api.fetch<Partial<WebhookSettingsModel>>('/admin/webhook/settings')
    if (res) Object.assign(webhookSettings.value, res)
    webhookEnabled.value = true
  } catch (error) {
    errorInfo.value = getErrorMessage(error)
  } finally {
    initialLoading.value = false
  }
}

const saveSettings = async () => {
  if (saving.value) return
  saving.value = true
  try {
    await api.fetch('/admin/webhook/settings', {
      method: 'POST',
      body: JSON.stringify(webhookSettings.value),
    })
    message.success(t('successTip'))
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await getSettings()
})
</script>

<template>
  <UiSettingsCard
    :title="adminT('webhookSettings')"
    :save-label="t('save')"
    :saving="saving"
    :loading="initialLoading"
    :show-save="webhookEnabled"
    @save="saveSettings"
  >
    <div
      v-if="!webhookEnabled"
      class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2.5 tw:rounded-xl tw:border tw:border-dashed tw:border-border tw:bg-muted/15 tw:px-6 tw:py-10 tw:text-center"
    >
      <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
        <WebhookIcon class="tw:h-6 tw:w-6" />
      </span>
      <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-foreground">{{ t('notEnabled') }}</p>
      <p v-if="errorInfo" class="tw:m-0 tw:max-w-md tw:text-xs tw:text-muted-foreground">{{ errorInfo }}</p>
    </div>

    <div v-else class="tw:space-y-4">
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
        <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableAllowList') }}</span>
        <UiSwitch v-model="webhookSettings.enableAllowList" :aria-label="t('enableAllowList')" />
      </div>

      <div class="tw:space-y-2 tw:border-t tw:border-border tw:pt-4">
        <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('webhookAllowList') }}</label>
        <UiStringList
          v-model="webhookSettings.allowList"
          :placeholder="t('webhookAllowList')"
          :empty-text="t('manualInputPrompt')"
        />
      </div>
    </div>
  </UiSettingsCard>
</template>
