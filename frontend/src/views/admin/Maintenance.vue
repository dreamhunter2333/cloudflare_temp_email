<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Code, Plus, Sparkles, Terminal, Trash2 } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

interface CustomSqlCleanupItem {
  id: string
  name: string
  sql: string
  enabled: boolean
}

interface CleanupModel {
  enableMailsAutoCleanup: boolean
  cleanMailsDays: number | null
  enableUnknowMailsAutoCleanup: boolean
  cleanUnknowMailsDays: number | null
  enableSendBoxAutoCleanup: boolean
  cleanSendBoxDays: number | null
  enableAddressAutoCleanup: boolean
  cleanAddressDays: number | null
  enableInactiveAddressAutoCleanup: boolean
  cleanInactiveAddressDays: number | null
  enableUnboundAddressAutoCleanup: boolean
  cleanUnboundAddressDays: number | null
  enableEmptyAddressAutoCleanup: boolean
  cleanEmptyAddressDays: number | null
  customSqlCleanupList: CustomSqlCleanupItem[]
}

const { openSettings } = useGlobalState()
const message = useMessage()
const { t } = useScopedI18n('views.admin.Maintenance')
const { t: adminT } = useScopedI18n('views.Admin')

const activeTab = ref<'basic' | 'custom_sql'>('basic')
const initialLoading = ref(true)
const saving = ref(false)
const runningCleanType = ref<string | null>(null)

const cleanupModel = ref<CleanupModel>({
  enableMailsAutoCleanup: false,
  cleanMailsDays: 30,
  enableUnknowMailsAutoCleanup: false,
  cleanUnknowMailsDays: 30,
  enableSendBoxAutoCleanup: false,
  cleanSendBoxDays: 30,
  enableAddressAutoCleanup: false,
  cleanAddressDays: 30,
  enableInactiveAddressAutoCleanup: false,
  cleanInactiveAddressDays: 30,
  enableUnboundAddressAutoCleanup: false,
  cleanUnboundAddressDays: 30,
  enableEmptyAddressAutoCleanup: false,
  cleanEmptyAddressDays: 30,
  customSqlCleanupList: [],
})

type EnableKey =
  | 'enableMailsAutoCleanup'
  | 'enableUnknowMailsAutoCleanup'
  | 'enableSendBoxAutoCleanup'
  | 'enableAddressAutoCleanup'
  | 'enableInactiveAddressAutoCleanup'
  | 'enableUnboundAddressAutoCleanup'
  | 'enableEmptyAddressAutoCleanup'

type DaysKey =
  | 'cleanMailsDays'
  | 'cleanUnknowMailsDays'
  | 'cleanSendBoxDays'
  | 'cleanAddressDays'
  | 'cleanInactiveAddressDays'
  | 'cleanUnboundAddressDays'
  | 'cleanEmptyAddressDays'

const basicCleanupCards = computed<Array<{
  cleanType: string
  label: string
  enableKey: EnableKey
  daysKey: DaysKey
}>>(() => [
  { cleanType: 'mails', label: t('mailBoxLabel'), enableKey: 'enableMailsAutoCleanup', daysKey: 'cleanMailsDays' },
  { cleanType: 'mails_unknow', label: t('mailUnknowLabel'), enableKey: 'enableUnknowMailsAutoCleanup', daysKey: 'cleanUnknowMailsDays' },
  { cleanType: 'sendbox', label: t('sendBoxLabel'), enableKey: 'enableSendBoxAutoCleanup', daysKey: 'cleanSendBoxDays' },
  { cleanType: 'addressCreated', label: t('addressCreateLabel'), enableKey: 'enableAddressAutoCleanup', daysKey: 'cleanAddressDays' },
  { cleanType: 'inactiveAddress', label: t('inactiveAddressLabel'), enableKey: 'enableInactiveAddressAutoCleanup', daysKey: 'cleanInactiveAddressDays' },
  { cleanType: 'unboundAddress', label: t('unboundAddressLabel'), enableKey: 'enableUnboundAddressAutoCleanup', daysKey: 'cleanUnboundAddressDays' },
  { cleanType: 'emptyAddress', label: t('emptyAddressLabel'), enableKey: 'enableEmptyAddressAutoCleanup', daysKey: 'cleanEmptyAddressDays' },
])

const cleanup = async (cleanType: string, cleanDays: number | null) => {
  if (runningCleanType.value) return
  if (cleanType !== 'expiredAddress' && (typeof cleanDays !== 'number' || !Number.isFinite(cleanDays) || cleanDays < 0)) {
    message.error(t('tip'))
    return
  }
  runningCleanType.value = cleanType
  try {
    await api.fetch('/admin/cleanup', {
      method: 'POST',
      body: JSON.stringify({ cleanType, cleanDays: cleanDays ?? 0 }),
    })
    message.success(t('cleanupSuccess'))
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    runningCleanType.value = null
  }
}

const addCustomSql = () => {
  if (!cleanupModel.value.customSqlCleanupList) {
    cleanupModel.value.customSqlCleanupList = []
  }
  cleanupModel.value.customSqlCleanupList.push({
    id: Date.now().toString(),
    name: '',
    sql: '',
    enabled: false,
  })
}

const removeCustomSql = (index: number) => {
  cleanupModel.value.customSqlCleanupList.splice(index, 1)
}

const fetchData = async () => {
  try {
    const res = await api.fetch<Partial<CleanupModel>>('/admin/auto_cleanup')
    if (res) Object.assign(cleanupModel.value, res)
    if (!cleanupModel.value.customSqlCleanupList) {
      cleanupModel.value.customSqlCleanupList = []
    }
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initialLoading.value = false
  }
}

const save = async () => {
  if (saving.value) return
  const hasInvalidDays = basicCleanupCards.value.some(({ daysKey, enableKey }) => {
    const value = cleanupModel.value[daysKey]
    return cleanupModel.value[enableKey] && (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
  })
  if (hasInvalidDays) {
    message.error(t('tip'))
    return
  }
  saving.value = true
  try {
    await api.fetch('/admin/auto_cleanup', {
      method: 'POST',
      body: JSON.stringify(cleanupModel.value),
    })
    message.success(t('saveSuccess'))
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
    :title="adminT('maintenance')"
    :save-label="t('save')"
    :saving="saving"
    :loading="initialLoading"
    @save="save"
  >
    <UiAlert variant="warning">
      {{ t('cronTip') }}
    </UiAlert>

    <!-- Segmented Tabs -->
    <div class="tw:inline-flex tw:rounded-lg tw:border tw:border-border tw:bg-muted/40 tw:p-0.5">
      <button
        type="button"
        :aria-pressed="activeTab === 'basic'"
        class="tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-md tw:border-0 tw:px-3 tw:py-1.5 tw:text-xs tw:font-medium tw:transition-colors"
        :class="activeTab === 'basic'
          ? 'tw:bg-card tw:text-foreground tw:shadow-2xs'
          : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground'"
        @click="activeTab = 'basic'"
      >
        <Sparkles class="tw:h-3.5 tw:w-3.5" />
        <span>{{ t('basicCleanup') }}</span>
      </button>
      <button
        type="button"
        :aria-pressed="activeTab === 'custom_sql'"
        class="tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-md tw:border-0 tw:px-3 tw:py-1.5 tw:text-xs tw:font-medium tw:transition-colors"
        :class="activeTab === 'custom_sql'
          ? 'tw:bg-card tw:text-foreground tw:shadow-2xs'
          : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground'"
        @click="activeTab = 'custom_sql'"
      >
        <Code class="tw:h-3.5 tw:w-3.5" />
        <span>{{ t('customSqlCleanup') }}</span>
      </button>
    </div>

    <!-- Basic Cleanup Cards Grid -->
    <div v-if="activeTab === 'basic'" class="tw:grid tw:grid-cols-1 tw:gap-3">
      <div
        v-for="item in basicCleanupCards"
        :key="item.cleanType"
        class="tw:flex tw:flex-col tw:justify-between tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4"
      >
        <div class="tw:flex tw:items-start tw:justify-between tw:gap-3">
          <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ item.label }}</div>
          <UiSwitch
            :model-value="cleanupModel[item.enableKey]"
            :aria-label="`${item.label} - ${t('autoCleanup')}`"
            @update:model-value="(val) => { cleanupModel[item.enableKey] = val }"
          />
        </div>
        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
          <UiNumberInput
            :model-value="cleanupModel[item.daysKey]"
            size="sm"
            :aria-label="item.label"
            :placeholder="t('tip')"
            class="tw:min-w-32 tw:flex-1"
            @update:model-value="(val) => { cleanupModel[item.daysKey] = val }"
          />
          <UiButton
            variant="outline"
            size="sm"
            :loading="runningCleanType === item.cleanType"
            :disabled="runningCleanType !== null || cleanupModel[item.daysKey] === null || (cleanupModel[item.daysKey] ?? 0) < 0"
            @click="cleanup(item.cleanType, cleanupModel[item.daysKey])"
          >
            <Sparkles class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('cleanupNow') }}</span>
          </UiButton>
        </div>
      </div>

      <!-- Expired Address Cleanup Card -->
      <div
        v-if="openSettings.enableAddressExpiry"
        class="tw:flex tw:flex-col tw:justify-between tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4"
      >
        <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('expiredAddressLabel') }}</div>
        <div class="tw:flex tw:justify-end">
          <UiButton
            variant="destructive-outline"
            size="sm"
            :loading="runningCleanType === 'expiredAddress'"
            :disabled="runningCleanType !== null"
            @click="cleanup('expiredAddress', 0)"
          >
            <Sparkles class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('cleanupNow') }}</span>
          </UiButton>
        </div>
      </div>
    </div>

    <!-- Custom SQL Cleanup -->
    <div v-else class="tw:space-y-3">
      <UiAlert variant="info">
        {{ t('customSqlTip') }}
      </UiAlert>

      <div
        v-if="cleanupModel.customSqlCleanupList.length === 0"
        class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:rounded-xl tw:border tw:border-dashed tw:border-border tw:bg-muted/15 tw:px-6 tw:py-10 tw:text-center"
      >
        <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
          <Terminal class="tw:h-6 tw:w-6" />
        </span>
        <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-muted-foreground">{{ t('customSqlCleanup') }}</p>
        <UiButton variant="brand" size="sm" @click="addCustomSql">
          <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ t('addCustomSql') }}</span>
        </UiButton>
      </div>

      <template v-else>
        <div
          v-for="(item, index) in cleanupModel.customSqlCleanupList"
          :key="item.id"
          class="tw:space-y-3 tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4"
        >
          <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2.5">
            <div class="tw:flex tw:min-w-0 tw:flex-1 tw:items-center tw:gap-2.5">
              <UiSwitch v-model="item.enabled" :aria-label="t('autoCleanup')" />
              <UiInput
                v-model="item.name"
                size="sm"
                :placeholder="t('sqlNamePlaceholder')"
                class="tw:max-w-[260px] tw:flex-1"
              />
            </div>
            <UiButton
              variant="destructive-outline"
              size="xs"
              @click="removeCustomSql(index)"
            >
              <Trash2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
              <span>{{ t('deleteCustomSql') }}</span>
            </UiButton>
          </div>
          <textarea
            v-model="item.sql"
            rows="2"
            :placeholder="t('sqlPlaceholder')"
            class="tw:box-border tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-muted/20 tw:px-3 tw:py-2 tw:font-mono tw:text-xs tw:text-foreground tw:outline-none tw:transition-colors tw:focus:border-ring"
          />
        </div>

        <UiButton variant="outline" size="sm" @click="addCustomSql">
          <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ t('addCustomSql') }}</span>
        </UiButton>
      </template>
    </div>
  </UiSettingsCard>
</template>
