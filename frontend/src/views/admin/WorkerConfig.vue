<script setup lang="ts">
import { computed, h, onMounted, ref, type VNodeChild } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Check, Code, Copy, RefreshCw, Search, Table as TableIcon } from '@lucide/vue'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDataTable, { type UiTableColumn } from '@/components/ui/UiDataTable.vue'
import UiInput from '@/components/ui/UiInput.vue'

interface ConfigRow {
  key: string
  value: unknown
  type: string
}

const message = useMessage()
const { t } = useScopedI18n('views.admin.WorkerConfig')
const { t: adminT } = useScopedI18n('views.Admin')

const settings = ref<Record<string, unknown>>({})
const initialLoading = ref(true)
const loaded = ref(false)
const refreshing = ref(false)
const viewMode = ref<'table' | 'json'>('table')
const filterQuery = ref('')
const copied = ref(false)

const fetchData = async () => {
  refreshing.value = true
  try {
    const res = await api.fetch<Record<string, unknown>>('/admin/worker/configs')
    settings.value = res ?? {}
    loaded.value = true
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initialLoading.value = false
    refreshing.value = false
  }
}

const detectValueType = (val: unknown): string => {
  if (val === null || val === undefined) return t('typeEmpty')
  if (Array.isArray(val)) return `${t('typeArray')}[${val.length}]`
  if (typeof val === 'boolean') return t('typeBoolean')
  if (typeof val === 'number') return t('typeNumber')
  if (typeof val === 'string') return t('typeString')
  if (typeof val === 'object') return t('typeObject')
  return typeof val
}

const allRows = computed<ConfigRow[]>(() =>
  Object.entries(settings.value).map(([key, value]) => ({
    key,
    value,
    type: detectValueType(value),
  })),
)

const filteredRows = computed<ConfigRow[]>(() => {
  const q = filterQuery.value.trim().toLowerCase()
  if (!q) return allRows.value
  return allRows.value.filter(row => {
    if (row.key.toLowerCase().includes(q)) return true
    try {
      return JSON.stringify(row.value ?? '').toLowerCase().includes(q)
    } catch {
      return String(row.value ?? '').toLowerCase().includes(q)
    }
  })
})

const formattedJson = computed(() => JSON.stringify(settings.value, null, 2))

const copyJson = async () => {
  if (!loaded.value) return
  try {
    await navigator.clipboard.writeText(formattedJson.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1800)
  } catch (error) {
    message.error(getErrorMessage(error))
  }
}

const renderAdaptiveValue = (val: unknown, depth = 0): VNodeChild => {
  if (val === null || val === undefined || val === '') {
    return h('span', { class: 'tw:text-xs tw:text-muted-foreground' }, '—')
  }
  if (typeof val === 'boolean') {
    return h(
      UiBadge,
      { variant: val ? 'success' : 'outline' },
      () => (val ? 'true' : 'false'),
    )
  }
  if (typeof val === 'number') {
    return h(UiBadge, { variant: 'brand' }, () => String(val))
  }
  if (typeof val === 'string') {
    return h('span', { class: 'tw:break-all tw:font-mono tw:text-xs tw:text-foreground' }, val)
  }
  if (Array.isArray(val)) {
    if (val.length === 0) {
      return h(UiBadge, { variant: 'outline' }, () => '[]')
    }
    const allPrimitive = val.every(item => item === null || (typeof item !== 'object'))
    if (allPrimitive) {
      return h(
        'div',
        { class: 'tw:flex tw:flex-wrap tw:gap-1.5' },
        val.map((item, idx) =>
          h(UiBadge, { key: idx, variant: 'default', class: 'tw:font-mono' }, () => String(item)),
        ),
      )
    }
    return h(
      'div',
      { class: 'tw:space-y-2' },
      val.map((item, idx) =>
        h(
          'div',
          {
            key: idx,
            class: 'tw:rounded-lg tw:border tw:border-border/80 tw:bg-muted/25 tw:p-2.5',
          },
          [renderAdaptiveValue(item, depth + 1)],
        ),
      ),
    )
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>)
    if (entries.length === 0) {
      return h(UiBadge, { variant: 'outline' }, () => '{}')
    }
    if (depth >= 3) {
      return h(
        'pre',
        { class: 'tw:m-0 tw:overflow-x-auto tw:font-mono tw:text-xs tw:text-foreground' },
        JSON.stringify(val, null, 2),
      )
    }
    return h(
      'dl',
      { class: 'tw:m-0 tw:grid tw:grid-cols-1 tw:gap-x-3 tw:gap-y-1.5 tw:sm:grid-cols-[auto_1fr]' },
      entries.flatMap(([k, v]) => [
        h('dt', { key: `${k}-k`, class: 'tw:font-mono tw:text-xs tw:font-medium tw:text-muted-foreground' }, k),
        h('dd', { key: `${k}-v`, class: 'tw:m-0 tw:min-w-0' }, [renderAdaptiveValue(v, depth + 1)]),
      ]),
    )
  }
  return h('span', { class: 'tw:font-mono tw:text-xs' }, String(val))
}

const columns = computed<UiTableColumn<ConfigRow>[]>(() => [
  {
    title: t('key'),
    key: 'key',
    width: '32%',
    minWidth: 220,
    fixed: 'left',
    render(row) {
      return h('span', { class: 'tw:font-mono tw:text-xs tw:font-semibold tw:text-foreground' }, row.key)
    },
  },
  {
    title: t('type'),
    key: 'type',
    width: '14%',
    minWidth: 100,
    render(row) {
      return h(UiBadge, { variant: 'outline', class: 'tw:font-mono' }, () => row.type)
    },
  },
  {
    title: t('value'),
    key: 'value',
    width: '54%',
    minWidth: 280,
    render(row) {
      return renderAdaptiveValue(row.value)
    },
  },
])

onMounted(async () => {
  await fetchData()
})
</script>

<template>
  <div class="tw:mx-auto tw:w-full tw:space-y-3 tw:text-start">
    <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2.5 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-4 tw:py-3 tw:shadow-xs">
      <div class="tw:flex tw:flex-1 tw:flex-wrap tw:items-center tw:gap-2.5">
        <h2 class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground">
          {{ adminT('workerconfig') }}
        </h2>
        <UiBadge variant="outline" class="tw:whitespace-nowrap">{{ filteredRows.length }} / {{ allRows.length }}</UiBadge>
        <UiInput
          v-if="viewMode === 'table'"
          v-model="filterQuery"
          size="sm"
          clearable
          :placeholder="t('filterPlaceholder')"
          class="tw:min-w-[180px] tw:max-w-[280px] tw:flex-1"
        >
          <template #prefix>
            <Search class="tw:h-3.5 tw:w-3.5" />
          </template>
        </UiInput>
      </div>

      <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
        <div class="tw:inline-flex tw:rounded-lg tw:border tw:border-border tw:bg-muted/40 tw:p-0.5">
          <button
            type="button"
            :aria-pressed="viewMode === 'table'"
            class="tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-md tw:border-0 tw:px-2.5 tw:py-1 tw:text-xs tw:font-medium tw:transition-colors"
            :class="viewMode === 'table'
              ? 'tw:bg-card tw:text-foreground tw:shadow-2xs'
              : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground'"
            @click="viewMode = 'table'"
          >
            <TableIcon class="tw:h-3.5 tw:w-3.5" />
            <span>{{ t('tableView') }}</span>
          </button>
          <button
            type="button"
            :aria-pressed="viewMode === 'json'"
            class="tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-md tw:border-0 tw:px-2.5 tw:py-1 tw:text-xs tw:font-medium tw:transition-colors"
            :class="viewMode === 'json'
              ? 'tw:bg-card tw:text-foreground tw:shadow-2xs'
              : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground'"
            @click="viewMode = 'json'"
          >
            <Code class="tw:h-3.5 tw:w-3.5" />
            <span>{{ t('jsonView') }}</span>
          </button>
        </div>

        <UiButton variant="outline" size="sm" :disabled="!loaded" @click="copyJson">
          <Check v-if="copied" class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-emerald-600" />
          <Copy v-else class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ copied ? t('copied') : t('copyJson') }}</span>
        </UiButton>

        <UiButton variant="outline" size="sm" :loading="refreshing" :aria-label="t('refresh')" :title="t('refresh')" @click="fetchData">
          <RefreshCw class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        </UiButton>
      </div>
    </div>

    <div
      v-if="initialLoading"
      class="tw:space-y-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-5 tw:shadow-xs"
      aria-busy="true"
    >
      <div class="tw:h-4 tw:w-1/3 tw:animate-pulse tw:rounded tw:bg-muted" />
      <div class="tw:h-9 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
      <div class="tw:h-9 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
      <div class="tw:h-9 tw:w-full tw:animate-pulse tw:rounded-lg tw:bg-muted" />
    </div>

    <UiDataTable
      v-else-if="viewMode === 'table'"
      :columns="columns"
      :data="filteredRows"
      :row-key="(row: ConfigRow) => row.key"
      :min-width="720"
    />

    <div
      v-else
      class="tw:box-border tw:overflow-x-auto tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:shadow-xs"
    >
      <pre class="tw:m-0 tw:font-mono tw:text-xs tw:leading-relaxed tw:text-foreground">{{ formattedJson }}</pre>
    </div>
  </div>
</template>
