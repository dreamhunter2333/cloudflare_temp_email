<script setup lang="ts">
import { computed, h, onMounted, ref, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Copy, Download, Pencil, Plus, Search, Trash2 } from '@lucide/vue'

import { api } from '../../api'
import { useGlobalState } from '../../store'
import { getErrorMessage } from '../../utils'
import { useIsMobile } from '../../utils/composables'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDataTable, { type UiTableColumn } from '@/components/ui/UiDataTable.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import UiRowActions, { type UiRowActionItem } from '@/components/ui/UiRowActions.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

type RedeemType = 'role' | 'send_balance' | 'address_prefix_once'

interface RedeemCodeRow {
  id: number
  code: string
  value: string
  enabled: number | boolean
  expires_at?: string | null
  redeemed?: number | boolean
  redeemed_at?: string | null
  result?: string | null
}

interface RedeemCodeListResponse {
  results?: RedeemCodeRow[]
  count?: number
}

interface RedeemCodeForm {
  id: number | null
  type: RedeemType
  count: number
  role: string
  amount: number | null
  prefix: string
  enabled: boolean
  expiresAtLocal: string
}

interface BatchCreateRedeemResponse {
  codes: string[]
  [key: string]: unknown
}

interface CreatedCodeCsvFields {
  redeem_type: RedeemType
  value: string
  enabled: boolean
  expires_at: string
}

interface UserRoleItem {
  role: string
}

interface WorkerConfigSubset {
  ADMIN_USER_ROLE?: string
}

const MAX_BATCH_SIZE = 500
const MAX_EXPORT_SIZE = 10000

const { openSettings } = useGlobalState()
const { t } = useScopedI18n('views.admin.RedeemCodes')
const { t: accountT } = useScopedI18n('views.admin.Account')
const isMobile = useIsMobile()
const { t: adminT } = useScopedI18n('views.Admin')

const typeOptions = computed(() => [
  { label: t('typeRole'), value: 'role' },
  { label: t('typeBalance'), value: 'send_balance' },
  { label: t('typeAddress'), value: 'address_prefix_once' },
])

const message = useMessage()
const data = ref<RedeemCodeRow[]>([])
const roleOptions = ref<Array<{ label: string; value: string }>>([])
const count = ref(0)
const page = ref(1)
const pageSize = ref(20)
const query = ref('')
const selectedType = ref<RedeemType>('role')
const showEditor = ref(false)
const showExport = ref(false)
const editorMode = ref<'create' | 'edit'>('create')
const exportType = ref<RedeemType>('role')
const exportLimit = ref(1000)
const saving = ref(false)
const exporting = ref(false)
const pendingDeleteId = ref<number | null>(null)
const deleting = ref(false)

const form = ref<RedeemCodeForm>({
  id: null,
  type: 'role',
  count: 1,
  role: '',
  amount: 100,
  prefix: '',
  enabled: true,
  expiresAtLocal: '',
})

const prefixMaxLength = computed(() => Math.max((openSettings.value.maxAddressLen || 30) - 1, 0))
let latestFetchRequest = 0

const toLocalDatetimeInput = (date: Date | null): string => {
  if (!date) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const parseLocalDatetimeInput = (raw: string): number | null => {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const normalized = trimmed.includes('T') ? trimmed : trimmed.replace(' ', 'T')
  const ts = Date.parse(normalized)
  return Number.isFinite(ts) ? ts : null
}

const resetForm = () => {
  form.value = {
    id: null,
    type: selectedType.value,
    count: 1,
    role: '',
    amount: 100,
    prefix: '',
    enabled: true,
    expiresAtLocal: '',
  }
}

interface RedeemResultPayload {
  user_email?: string
  address?: string
  role?: string
  amount?: number
  user_id?: number
  address_id?: number
}

const parseJson = (value: string | null | undefined): RedeemResultPayload => {
  try {
    const parsed: unknown = JSON.parse(value || '{}')
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const record = parsed as Record<string, unknown>
    return {
      user_email: typeof record.user_email === 'string' ? record.user_email : undefined,
      address: typeof record.address === 'string' ? record.address : undefined,
      role: typeof record.role === 'string' ? record.role : undefined,
      amount: typeof record.amount === 'number' ? record.amount : undefined,
      user_id: typeof record.user_id === 'number' ? record.user_id : undefined,
      address_id: typeof record.address_id === 'number' ? record.address_id : undefined,
    }
  } catch {
    return {}
  }
}

const parseDate = (value: string | null | undefined): Date | null => {
  if (!value) return null
  const normalized = /(?:z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : `${value}Z`
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

const fetchData = async () => {
  const requestId = ++latestFetchRequest
  try {
    const result = await api.fetch<RedeemCodeListResponse>(
      `/admin/redeem_codes?redeem_type=${encodeURIComponent(selectedType.value)}`
      + `&limit=${pageSize.value}&offset=${(page.value - 1) * pageSize.value}`
      + (query.value.trim() ? `&query=${encodeURIComponent(query.value.trim())}` : ''),
    )
    if (requestId !== latestFetchRequest) return
    data.value = result.results || []
    count.value = result.count || 0
  } catch (error) {
    if (requestId !== latestFetchRequest) return
    message.error(getErrorMessage(error))
  }
}

const fetchRoleOptions = async () => {
  try {
    const [roles, config] = await Promise.all([
      api.fetch<UserRoleItem[]>('/admin/user_roles'),
      api.fetch<WorkerConfigSubset>('/admin/worker/configs'),
    ])
    roleOptions.value = roles
      .filter(item => item.role && item.role !== config.ADMIN_USER_ROLE)
      .map(item => ({ label: item.role, value: item.role }))
  } catch (error) {
    message.error(getErrorMessage(error))
  }
}

const search = () => {
  if (page.value === 1) return fetchData()
  page.value = 1
}

const openCreate = () => {
  editorMode.value = 'create'
  resetForm()
  showEditor.value = true
}

const openEdit = (row: RedeemCodeRow) => {
  editorMode.value = 'edit'
  form.value = {
    id: row.id,
    type: selectedType.value,
    count: 1,
    role: selectedType.value === 'role' ? row.value : '',
    amount: selectedType.value === 'send_balance' ? Number(row.value) : null,
    prefix: selectedType.value === 'address_prefix_once' ? row.value : '',
    enabled: Boolean(row.enabled),
    expiresAtLocal: toLocalDatetimeInput(parseDate(row.expires_at)),
  }
  showEditor.value = true
}

const buildValue = () => {
  if (form.value.type === 'role') return form.value.role.trim()
  if (form.value.type === 'send_balance') return String(form.value.amount)
  return form.value.prefix.trim()
}

const save = async () => {
  if (saving.value) return
  if (form.value.type === 'role' && !form.value.role.trim()) {
    message.error(t('roleRequired'))
    return
  }
  const value = buildValue()
  if (form.value.type === 'address_prefix_once'
    && (!/^[a-z0-9]*$/i.test(value) || value.length > prefixMaxLength.value)
  ) {
    message.error(t('invalidPrefix', { max: prefixMaxLength.value }))
    return
  }
  const expiresMs = parseLocalDatetimeInput(form.value.expiresAtLocal)
  if (!expiresMs || expiresMs <= Date.now()) {
    message.error(t('invalidExpiration'))
    return
  }
  saving.value = true
  try {
    const expiresIso = new Date(expiresMs).toISOString()
    if (editorMode.value === 'create') {
      if (!Number.isInteger(form.value.count)
        || form.value.count < 1
        || form.value.count > MAX_BATCH_SIZE
      ) {
        message.error(t('countLimit', { max: MAX_BATCH_SIZE }))
        return
      }
      const result = await api.fetch<BatchCreateRedeemResponse>('/admin/redeem_codes/batch', {
        method: 'POST',
        body: JSON.stringify({
          count: form.value.count,
          redeem_type: form.value.type,
          value,
          enabled: form.value.enabled,
          expires_at: expiresIso,
        }),
      })
      downloadCreatedCodes(result.codes, {
        redeem_type: form.value.type,
        value,
        enabled: form.value.enabled,
        expires_at: expiresIso,
      })
      message.success(t('createdResult', result))
    } else {
      await api.fetch(`/admin/redeem_codes/${form.value.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          redeem_type: form.value.type,
          value,
          enabled: form.value.enabled,
          expires_at: expiresIso,
        }),
      })
      message.success(t('saved'))
    }
    showEditor.value = false
    await fetchData()
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

const confirmDelete = async () => {
  if (pendingDeleteId.value === null || deleting.value) return
  deleting.value = true
  try {
    await api.fetch(`/admin/redeem_codes/${pendingDeleteId.value}`, { method: 'DELETE' })
    pendingDeleteId.value = null
    await fetchData()
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    deleting.value = false
  }
}

const copyCode = async (code: string) => {
  try {
    await navigator.clipboard.writeText(code)
    message.success(t('copied'))
  } catch {
    message.error(t('copyFailed'))
  }
}

const download = (content: string, filename: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

const csvCell = (value: unknown) => {
  let text = String(value ?? '')
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

const downloadCreatedCodes = (codes: string[], fields: CreatedCodeCsvFields) => {
  if (!Array.isArray(codes) || !codes.length) return
  const cols = ['code', 'redeem_type', 'value', 'enabled', 'expires_at'] as const
  const csv = [
    cols.join(','),
    ...codes.map(code => cols.map(col => (
      csvCell(col === 'code' ? code : fields[col])
    )).join(',')),
  ].join('\n')
  download(`\uFEFF${csv}`, `redeem-codes-${fields.redeem_type}.csv`, 'text/csv;charset=utf-8')
}

const formatTime = (value: string | null | undefined) => parseDate(value)?.toLocaleString() || '-'

const exportList = async () => {
  if (exporting.value) return
  exporting.value = true
  try {
    const csv = await api.fetch<string>(
      `/admin/redeem_codes/export?redeem_type=${encodeURIComponent(exportType.value)}`
      + `&limit=${exportLimit.value}`,
    )
    download(csv, `redeem-codes-${exportType.value}.csv`, 'text/csv;charset=utf-8')
    showExport.value = false
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    exporting.value = false
  }
}

const iconBtnClass = 'tw:inline-flex tw:h-7 tw:w-7 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border tw:border-transparent tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:border-border tw:hover:bg-accent tw:hover:text-foreground'

const businessColumns = computed<UiTableColumn<RedeemCodeRow>[]>(() => {
  if (selectedType.value === 'role') {
    return [
      {
        title: t('role'),
        key: 'role',
        width: 140,
        render: row => row.value ? h(UiBadge, { variant: 'brand' }, () => row.value) : '-',
      },
      {
        title: t('redeemedUser'),
        key: 'user',
        minWidth: 200,
        render: row => parseJson(row.result).user_email || '-',
      },
    ]
  }
  if (selectedType.value === 'send_balance') {
    return [
      {
        title: t('amount'),
        key: 'amount',
        width: 120,
        render: row => row.value ? h(UiBadge, { variant: 'brand' }, () => row.value) : '-',
      },
      {
        title: t('targetAddress'),
        key: 'address',
        minWidth: 200,
        render: row => parseJson(row.result).address || '-',
      },
    ]
  }
  return [
    {
      title: t('prefix'),
      key: 'prefix',
      width: 150,
      render: row => row.value || t('emptyPrefix'),
    },
    {
      title: t('resultAddress'),
      key: 'address',
      minWidth: 200,
      render: row => parseJson(row.result).address || '-',
    },
  ]
})

const columns = computed<UiTableColumn<RedeemCodeRow>[]>(() => [
  {
    title: t('code'),
    key: 'code',
    width: 180,
    fixed: isMobile.value ? undefined : 'left',
    render: row => h('span', { class: 'tw:block tw:max-w-[160px] tw:truncate tw:font-mono tw:text-xs tw:font-medium tw:text-foreground', title: row.code }, row.code),
  },
  ...businessColumns.value,
  {
    title: t('enabled'),
    key: 'enabled',
    width: 90,
    align: 'center',
    render: row => h(UiBadge, { variant: row.enabled ? 'success' : 'outline' }, () => (row.enabled ? t('yes') : t('no'))),
  },
  {
    title: t('expiresAt'),
    key: 'expires_at',
    width: 240,
    render: row => {
      const expiration = parseDate(row.expires_at)
      const expired = !expiration || expiration.getTime() <= Date.now()
      return h('div', { class: 'tw:inline-flex tw:items-center tw:gap-1.5 tw:whitespace-nowrap' }, [
        h(UiBadge, { variant: expired ? 'destructive' : 'success' }, () => (expired ? t('expired') : t('valid'))),
        h('span', { class: 'tw:text-xs tw:text-muted-foreground tw:tabular-nums' }, formatTime(row.expires_at)),
      ])
    },
  },
  {
    title: t('redeemedAt'),
    key: 'redeemed_at',
    width: 170,
    render: row => h('span', { class: 'tw:whitespace-nowrap tw:text-xs tw:text-muted-foreground tw:tabular-nums' }, formatTime(row.redeemed_at)),
  },
  {
    title: t('actions'),
    key: 'actions',
    width: isMobile.value ? 60 : 210,
    fixed: 'right',
    align: 'center',
    render: row => {
      const actions: UiRowActionItem[] = [
        {
          key: 'copy',
          label: t('copy'),
          icon: Copy,
          variant: 'primary',
          onClick: () => copyCode(row.code),
        },
      ]
      if (!row.redeemed) {
        actions.push({
          key: 'edit',
          label: t('edit'),
          icon: Pencil,
          onClick: () => openEdit(row),
        })
      }
      actions.push({
        key: 'delete',
        label: t('delete'),
        icon: Trash2,
        variant: 'destructive',
        onClick: () => { pendingDeleteId.value = row.id },
      })
      return h(UiRowActions, { actions })
    },
  },
])

watch([page, pageSize], fetchData)
watch(selectedType, search)
onMounted(async () => {
  await Promise.all([fetchData(), fetchRoleOptions()])
})
</script>

<template>
  <div class="tw:space-y-3">
    <div data-testid="redeem-admin-toolbar" class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2.5 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
      <div class="tw:flex tw:flex-1 tw:flex-wrap tw:items-center tw:gap-2">
        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-1.5">
          <span class="tw:whitespace-nowrap tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('typeFilter') }}</span>
          <UiSelect
            data-testid="redeem-admin-filter-type"
            :model-value="selectedType"
            :options="typeOptions"
            size="sm"
            class="tw:min-w-[160px] tw:flex-1"
            @update:model-value="(val) => { selectedType = val as RedeemType }"
          />
        </div>
        <UiInput
          data-testid="redeem-admin-search"
          v-model="query"
          size="sm"
          clearable
          :placeholder="t('searchPlaceholder')"
          class="tw:min-w-[160px] tw:flex-1"
          @enter="search"
        >
          <template #prefix>
            <Search class="tw:h-3.5 tw:w-3.5" />
          </template>
        </UiInput>
        <UiButton variant="outline" size="sm" @click="search">
          <Search class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ t('search') }}</span>
        </UiButton>
      </div>

      <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
        <UiButton
          data-testid="redeem-admin-export"
          variant="outline"
          size="sm"
          @click="exportType = selectedType; showExport = true"
        >
          <Download class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ t('export') }}</span>
        </UiButton>
        <UiButton
          data-testid="redeem-admin-create"
          variant="brand"
          size="sm"
          @click="openCreate"
        >
          <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
          <span>{{ t('batchCreate') }}</span>
        </UiButton>
      </div>
    </div>

    <UiDataTable
      :columns="columns"
      :data="data"
      :row-key="(row: RedeemCodeRow) => row.id"
      :min-width="1020"
    >
      <template #footer>
        <UiPagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :item-count="count"
          :page-sizes="[20, 50, 100]"
        >
          <template #prefix="{ itemCount }">
            {{ accountT('itemCount') }}: {{ itemCount }}
          </template>
        </UiPagination>
      </template>
    </UiDataTable>

    <UiDialog
      :show="showEditor"
      :title="editorMode === 'create' ? t('batchCreate') : t('edit')"
      class="tw:max-w-[460px]"
      @update:show="(val: boolean) => { if (!saving) showEditor = val }"
    >
      <div class="tw:space-y-3.5">
        <div v-if="editorMode === 'edit'" class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('type') }}</label>
          <UiSelect :model-value="form.type" :options="typeOptions" size="sm" disabled />
        </div>

        <div v-if="editorMode === 'create'" class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('generationCount') }}</label>
          <UiNumberInput
            data-testid="redeem-admin-count"
            :model-value="form.count"
            :min="1"
            :max="MAX_BATCH_SIZE"
            size="sm"
            :disabled="saving"
            @update:model-value="(val) => { form.count = val ?? 1 }"
          />
        </div>

        <div v-if="form.type === 'role'" class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('role') }} *</label>
          <UiSelect
            data-testid="redeem-admin-role"
            v-model="form.role"
            :options="roleOptions"
            size="sm"
            :disabled="saving"
          />
        </div>

        <div v-else-if="form.type === 'send_balance'" class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('amount') }}</label>
          <UiNumberInput
            :model-value="form.amount"
            :min="1"
            :max="1000000000"
            size="sm"
            :disabled="saving"
            @update:model-value="(val) => { form.amount = val }"
          />
        </div>

        <div v-else class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('prefix') }}</label>
          <UiInput
            v-model="form.prefix"
            size="sm"
            :maxlength="prefixMaxLength"
            :placeholder="t('emptyPrefixTip')"
            :disabled="saving"
          />
        </div>

        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('expiresAt') }} *</label>
          <input
            data-testid="redeem-admin-expires-at"
            v-model="form.expiresAtLocal"
            type="datetime-local"
            step="1"
            :disabled="saving"
            class="tw:box-border tw:h-8 tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-3 tw:text-sm tw:text-foreground tw:outline-none tw:transition-colors tw:focus:border-ring tw:disabled:cursor-not-allowed tw:disabled:opacity-50"
          />
        </div>

        <div class="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:rounded-lg tw:border tw:border-border tw:bg-muted/25 tw:px-3 tw:py-2">
          <span class="tw:text-xs tw:font-medium tw:text-foreground">{{ t('enabled') }}</span>
          <UiSwitch v-model="form.enabled" :disabled="saving" />
        </div>

        <div class="tw:flex tw:justify-end tw:gap-2 tw:pt-2">
          <UiButton variant="brand" size="sm" :loading="saving" @click="save">
            {{ editorMode === 'create' ? t('generate') : t('save') }}
          </UiButton>
        </div>
      </div>
    </UiDialog>

    <UiDialog
      :show="showExport"
      :title="t('export')"
      class="tw:max-w-[420px]"
      @update:show="(val: boolean) => { if (!exporting) showExport = val }"
    >
      <div class="tw:space-y-3.5">
        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">
            {{ t('exportLimit', { max: MAX_EXPORT_SIZE }) }}
          </label>
          <UiNumberInput
            :model-value="exportLimit"
            :min="1"
            :max="MAX_EXPORT_SIZE"
            size="sm"
            :disabled="exporting"
            @update:model-value="(val) => { exportLimit = val ?? 1000 }"
          />
        </div>
        <div class="tw:flex tw:justify-end tw:gap-2 tw:pt-2">
          <UiButton variant="brand" size="sm" :loading="exporting" @click="exportList">
            {{ t('downloadCsv') }}
          </UiButton>
        </div>
      </div>
    </UiDialog>

    <UiDialog
      :show="pendingDeleteId !== null"
      :title="t('delete')"
      class="tw:max-w-[380px]"
      @update:show="(val: boolean) => { if (!deleting && !val) pendingDeleteId = null }"
    >
      <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('deleteConfirm') }}</p>
      <div class="tw:mt-4 tw:flex tw:justify-end tw:gap-2">
        <UiButton variant="outline" size="sm" :disabled="deleting" @click="pendingDeleteId = null">
          {{ adminT('cancel') }}
        </UiButton>
        <UiButton variant="destructive" size="sm" :loading="deleting" @click="confirmDelete">
          {{ t('delete') }}
        </UiButton>
      </div>
    </UiDialog>
  </div>
</template>
