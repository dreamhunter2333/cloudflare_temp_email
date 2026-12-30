<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { ArrowUpCircle, Database, HardDrive } from '@lucide/vue'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'

type StoragePlan = 'free' | 'paid'

interface DbVersionData {
  need_initialization: boolean
  need_migration: boolean | null
  current_db_version: string | null
  code_db_version: string
  database_size: number | null
}

interface PlanConfigResponse {
  value?: string | null
}

const message = useMessage()
const { t } = useScopedI18n('views.admin.DatabaseManager')
const { t: adminT } = useScopedI18n('views.Admin')

const D1_STORAGE_PLAN_CONFIG_KEY = 'd1_storage_plan'
const dbVersionData = ref<DbVersionData>({
  need_initialization: false,
  need_migration: false,
  current_db_version: '',
  code_db_version: '',
  database_size: null,
})
const selectedPlan = ref<StoragePlan | ''>('')
const savedPlan = ref<StoragePlan | ''>('')
const savingPlan = ref(false)
const initializing = ref(false)
const migrating = ref(false)
const initialLoading = ref(true)

const planOptions = computed<Array<{ label: string; value: StoragePlan; databaseLimit: number }>>(() => [
  {
    label: t('free_plan'),
    value: 'free',
    databaseLimit: 500 * 1024 ** 2,
  },
  {
    label: t('paid_plan'),
    value: 'paid',
    databaseLimit: 10 * 1024 ** 3,
  },
])

const selectedPlanDetails = computed(() =>
  planOptions.value.find(plan => plan.value === selectedPlan.value),
)

const storagePercentage = computed(() => {
  if (!selectedPlanDetails.value || dbVersionData.value.database_size === null) return 0
  return (dbVersionData.value.database_size / selectedPlanDetails.value.databaseLimit) * 100
})

const progressPercentage = computed(() => Math.min(storagePercentage.value, 100))

const progressBarClass = computed(() => {
  if (storagePercentage.value >= 90) return 'tw:bg-destructive'
  if (storagePercentage.value >= 75) return 'tw:bg-amber-500'
  return 'tw:bg-brand'
})

const formatBytes = (bytes: number | null | undefined): string => {
  if (bytes === null || bytes === undefined) return t('unavailable')
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** unitIndex
  return `${value.toFixed(value >= 100 ? 0 : value >= 10 ? 1 : 2)} ${units[unitIndex]}`
}

const fetchData = async () => {
  try {
    const [versionRes, configRes] = await Promise.all([
      api.fetch<Partial<DbVersionData>>('/admin/db_version'),
      api.fetch<PlanConfigResponse | null>(`/admin/config/${D1_STORAGE_PLAN_CONFIG_KEY}`),
    ])
    if (versionRes) Object.assign(dbVersionData.value, versionRes)

    const configuredPlan = configRes?.value
    const matchedPlan = planOptions.value.find(plan => plan.value === configuredPlan)
    if (matchedPlan) {
      selectedPlan.value = matchedPlan.value
      savedPlan.value = matchedPlan.value
    }
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initialLoading.value = false
  }
}

const savePlan = async (planVal: string | number) => {
  const plan = planVal as StoragePlan
  selectedPlan.value = plan
  savingPlan.value = true
  try {
    await api.fetch('/admin/config', {
      method: 'POST',
      body: JSON.stringify({ key: D1_STORAGE_PLAN_CONFIG_KEY, value: plan }),
    })
    savedPlan.value = plan
    message.success(t('planSaved'))
  } catch (error) {
    selectedPlan.value = savedPlan.value
    message.error(getErrorMessage(error))
  } finally {
    savingPlan.value = false
  }
}

const initialization = async () => {
  if (initializing.value) return
  initializing.value = true
  try {
    await api.fetch('/admin/db_initialize', { method: 'POST' })
    await fetchData()
    message.success(t('initializationSuccess'))
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initializing.value = false
  }
}

const migration = async () => {
  if (migrating.value) return
  migrating.value = true
  try {
    await api.fetch('/admin/db_migration', { method: 'POST' })
    await fetchData()
    message.success(t('migrationSuccess'))
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    migrating.value = false
  }
}

onMounted(async () => {
  await fetchData()
})
</script>

<template>
  <UiSettingsCard
    :title="adminT('database')"
    :loading="initialLoading"
    :show-save="false"
  >
    <template #actions>
      <UiBadge :variant="dbVersionData.need_initialization || dbVersionData.need_migration !== false || !dbVersionData.current_db_version || !dbVersionData.code_db_version ? 'warning' : 'success'">
        {{ dbVersionData.current_db_version || 'unknown' }} / {{ dbVersionData.code_db_version || '—' }}
      </UiBadge>
    </template>

    <!-- Actionable DB Banners -->
    <div
      v-if="dbVersionData.need_initialization"
      class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:rounded-xl tw:border tw:border-amber-500/35 tw:bg-amber-500/10 tw:px-4 tw:py-3"
    >
      <span class="tw:text-sm tw:font-medium tw:text-amber-800 tw:dark:text-amber-300">
        {{ t('need_initialization_tip') }}
      </span>
      <UiButton variant="brand" size="sm" :loading="initializing" @click="initialization">
        <Database class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span>{{ t('init') }}</span>
      </UiButton>
    </div>

    <div
      v-if="dbVersionData.need_migration"
      class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:rounded-xl tw:border tw:border-amber-500/35 tw:bg-amber-500/10 tw:px-4 tw:py-3"
    >
      <span class="tw:text-sm tw:font-medium tw:text-amber-800 tw:dark:text-amber-300">
        {{ t('need_migration_tip') }}
      </span>
      <UiButton variant="brand" size="sm" :loading="migrating" @click="migration">
        <ArrowUpCircle class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span>{{ t('migration') }}</span>
      </UiButton>
    </div>

    <!-- Version Overview -->
    <div class="tw:grid tw:grid-cols-1 tw:gap-3 tw:sm:grid-cols-2">
      <div class="tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
        <div class="tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('current_db_version') }}</div>
        <div class="tw:mt-1.5 tw:font-mono tw:text-lg tw:font-semibold tw:text-foreground">
          {{ dbVersionData.current_db_version || 'unknown' }}
        </div>
      </div>
      <div class="tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
        <div class="tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('code_db_version') }}</div>
        <div class="tw:mt-1.5 tw:font-mono tw:text-lg tw:font-semibold tw:text-foreground">
          {{ dbVersionData.code_db_version || '—' }}
        </div>
      </div>
    </div>

    <!-- Storage Capacity Panel -->
    <div class="storage-panel tw:space-y-4 tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
      <div class="tw:flex tw:flex-col tw:gap-3 tw:sm:flex-row tw:sm:items-end tw:sm:justify-between">
        <div class="tw:flex tw:items-start tw:gap-2.5">
          <span class="tw:mt-0.5 tw:grid tw:h-8 tw:w-8 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand-soft tw:text-brand">
            <HardDrive class="tw:h-4 tw:w-4" />
          </span>
          <div>
            <h3 class="tw:m-0 tw:text-sm tw:font-semibold tw:text-foreground">{{ t('storage_title') }}</h3>
            <p class="tw:mt-0.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('storage_description') }}</p>
          </div>
        </div>
        <div class="plan-select tw:w-full tw:sm:w-[220px]">
          <span class="tw:mb-1 tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('plan') }}</span>
          <UiSelect
            :model-value="selectedPlan"
            :options="planOptions"
            :placeholder="t('plan_placeholder')"
            :disabled="dbVersionData.need_initialization || savingPlan"
            size="sm"
            @update:model-value="savePlan"
          />
        </div>
      </div>

      <div class="tw:grid tw:grid-cols-1 tw:gap-3 tw:sm:grid-cols-2">
        <div class="tw:rounded-lg tw:border tw:border-border/80 tw:bg-muted/20 tw:p-3.5">
          <span class="tw:text-xs tw:text-muted-foreground">{{ t('current_database_size') }}</span>
          <strong class="tw:mt-1.5 tw:block tw:text-lg tw:font-semibold tw:tabular-nums tw:text-foreground">
            {{ formatBytes(dbVersionData.database_size) }}
          </strong>
        </div>
        <div class="tw:rounded-lg tw:border tw:border-border/80 tw:bg-muted/20 tw:p-3.5">
          <span class="tw:text-xs tw:text-muted-foreground">{{ t('single_database_limit') }}</span>
          <strong class="tw:mt-1.5 tw:block tw:text-lg tw:font-semibold tw:tabular-nums tw:text-foreground">
            {{ selectedPlanDetails ? formatBytes(selectedPlanDetails.databaseLimit) : '—' }}
          </strong>
        </div>
      </div>

      <div v-if="selectedPlanDetails" class="tw:space-y-1.5">
        <div class="tw:flex tw:items-center tw:justify-between tw:text-xs tw:text-muted-foreground tw:tabular-nums">
          <span>{{ t('storage_usage') }}</span>
          <span class="tw:font-medium tw:text-foreground">{{ storagePercentage.toFixed(2) }}%</span>
        </div>
        <div class="tw:h-2 tw:w-full tw:overflow-hidden tw:rounded-full tw:bg-muted">
          <div
            class="tw:h-full tw:rounded-full tw:transition-all tw:duration-300"
            :class="progressBarClass"
            :style="{ width: `${progressPercentage}%` }"
          />
        </div>
      </div>

      <UiAlert variant="info">
        {{ t('storage_tip') }}
      </UiAlert>
    </div>
  </UiSettingsCard>
</template>
