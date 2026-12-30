<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Activity, Bot, Link as LinkIcon, Rocket } from '@lucide/vue'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'
import UiStringList from '@/components/ui/UiStringList.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

interface TelegramSettingsModel {
  enableAllowList: boolean
  allowList: string[]
  miniAppUrl: string
  enableGlobalMailPush: boolean
  globalMailPushList: string[]
}

const message = useMessage()
const { t } = useScopedI18n('views.admin.Telegram')
const { t: adminT } = useScopedI18n('views.Admin')

const status = ref<Record<string, unknown> & { fetched: boolean }>({ fetched: false })
const settings = ref<TelegramSettingsModel>({
  enableAllowList: false,
  allowList: [],
  miniAppUrl: '',
  enableGlobalMailPush: false,
  globalMailPushList: [],
})

const initialLoading = ref(true)
const telegramEnabled = ref(false)
const errorInfo = ref('')
const saving = ref(false)
const checkingStatus = ref(false)
const initializing = ref(false)

const fetchStatus = async () => {
  if (checkingStatus.value) return
  checkingStatus.value = true
  try {
    const res = await api.fetch<Record<string, unknown>>('/admin/telegram/status')
    status.value = { ...(res ?? {}), fetched: true }
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    checkingStatus.value = false
  }
}

const init = async () => {
  if (initializing.value) return
  initializing.value = true
  try {
    await api.fetch('/admin/telegram/init', { method: 'POST' })
    message.success(t('successTip'))
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initializing.value = false
  }
}

const getSettings = async () => {
  try {
    const res = await api.fetch<Partial<TelegramSettingsModel>>('/admin/telegram/settings')
    if (res) Object.assign(settings.value, res)
    telegramEnabled.value = true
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
    await api.fetch('/admin/telegram/settings', {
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
  await getSettings()
})
</script>

<template>
  <UiSettingsCard
    :title="adminT('telegram')"
    :save-label="t('save')"
    :saving="saving"
    :loading="initialLoading"
    :show-save="telegramEnabled"
    @save="saveSettings"
  >
    <template v-if="telegramEnabled" #actions>
      <UiButton variant="outline" size="sm" :loading="checkingStatus" @click="fetchStatus">
        <Activity class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span>{{ t('status') }}</span>
      </UiButton>
      <UiButton variant="outline" size="sm" :loading="initializing" @click="init">
        <Rocket class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span>{{ t('init') }}</span>
      </UiButton>
    </template>

    <div
      v-if="!telegramEnabled"
      class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2.5 tw:rounded-xl tw:border tw:border-dashed tw:border-border tw:bg-muted/15 tw:px-6 tw:py-10 tw:text-center"
    >
      <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
        <Bot class="tw:h-6 tw:w-6" />
      </span>
      <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-foreground">{{ adminT('telegram') }}</p>
      <p v-if="errorInfo" class="tw:m-0 tw:max-w-md tw:text-xs tw:text-muted-foreground">{{ errorInfo }}</p>
    </div>

    <!-- Telegram Bot Rules -->
    <div v-else class="tw:divide-y tw:divide-border/70">
      <!-- Allow List -->
      <div class="tw:pb-4">
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableTelegramAllowList') }}</span>
          <UiSwitch v-model="settings.enableAllowList" :aria-label="t('enableTelegramAllowList')" />
        </div>
        <div v-if="settings.enableAllowList" class="tw:mt-3">
          <UiStringList
            v-model="settings.allowList"
            :placeholder="t('telegramAllowList')"
            :empty-text="t('manualInputPrompt')"
          />
        </div>
      </div>

      <!-- Global Mail Push -->
      <div class="tw:py-4">
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
          <div class="tw:min-w-0 tw:flex-1">
            <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableGlobalMailPush') }}</div>
            <p class="tw:mt-0.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('globalMailPushListTip') }}</p>
          </div>
          <UiSwitch v-model="settings.enableGlobalMailPush" :aria-label="t('enableGlobalMailPush')" />
        </div>
        <div v-if="settings.enableGlobalMailPush" class="tw:mt-3">
          <UiStringList
            v-model="settings.globalMailPushList"
            :placeholder="t('globalMailPushList')"
            :empty-text="t('manualInputPrompt')"
          />
        </div>
      </div>

      <!-- Mini App URL -->
      <div class="tw:space-y-2 tw:pt-4">
        <label class="tw:block tw:text-sm tw:font-medium tw:text-foreground">{{ t('miniAppUrl') }}</label>
        <UiInput
          v-model="settings.miniAppUrl"
          size="sm"
          placeholder="https://example.com"
        >
          <template #prefix>
            <LinkIcon class="tw:h-3.5 tw:w-3.5" />
          </template>
        </UiInput>
      </div>
    </div>

    <!-- Live Bot Status Panel -->
    <div
      v-if="status.fetched"
      class="tw:overflow-hidden tw:rounded-xl tw:border tw:border-border tw:bg-background"
    >
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:border-b tw:border-border tw:bg-muted/25 tw:px-4 tw:py-2.5">
        <span class="tw:text-xs tw:font-semibold tw:text-foreground">{{ t('status') }}</span>
        <UiBadge variant="success">Live</UiBadge>
      </div>
      <pre class="tw:m-0 tw:max-h-[320px] tw:overflow-auto tw:p-4 tw:font-mono tw:text-xs tw:leading-relaxed tw:text-foreground">{{ JSON.stringify(status, null, 2) }}</pre>
    </div>
  </UiSettingsCard>
</template>
