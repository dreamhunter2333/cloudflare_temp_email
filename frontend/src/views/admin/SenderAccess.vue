<script setup lang="ts">
import { computed, ref, h, onMounted, watch } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { Pencil, Search, Trash2 } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, utcToLocalDate } from '../../utils';
import { useIsMobile } from '../../utils/composables'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import UiDataTable, { type UiTableColumn } from '@/components/ui/UiDataTable.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import UiRowActions from '@/components/ui/UiRowActions.vue'

interface SenderAccessRow {
  id: number
  address: string
  created_at: string
  balance: number
  enabled: number | boolean
  review_status?: string | null
}

interface SenderAccessListResponse {
  results: SenderAccessRow[]
  count: number
}

const { loading, useUTCDate } = useGlobalState()
const message = useMessage()

const { t } = useScopedI18n('views.admin.SenderAccess')
const { t: accountT } = useScopedI18n('views.index.AccountSettings')
const isMobile = useIsMobile()
const data = ref<SenderAccessRow[]>([])
const count = ref(0)
const page = ref(1)
const pageSize = ref(20)

const curRow = ref<Partial<SenderAccessRow>>({})
const showModal = ref(false)
const updateLoading = ref(false)
const senderBalance = ref(0)
const senderEnabled = ref(false)

const addressQuery = ref('')
const listLoading = ref(false)
let appliedAddress = ''
let latestFetchRequest = 0

const updateData = async () => {
  if (updateLoading.value) return
  updateLoading.value = true
  try {
    await api.fetch(`/admin/address_sender`, {
      method: 'POST',
      body: JSON.stringify({
        address: curRow.value.address,
        address_id: curRow.value.id,
        balance: senderBalance.value,
        enabled: senderEnabled.value ? 1 : 0
      })
    });
    showModal.value = false;
    message.success(t("success"));
    await fetchData()
  } catch (error) {
    message.error(getErrorMessage(error));
  } finally {
    updateLoading.value = false
  }
}

const fetchData = async () => {
  const requestId = ++latestFetchRequest;
  listLoading.value = true;
  try {
    const offset = (page.value - 1) * pageSize.value;
    const { results, count: addressCount } = await api.fetch<SenderAccessListResponse>(
      `/admin/address_sender`
      + `?limit=${pageSize.value}`
      + `&offset=${offset}`
      + (appliedAddress ? `&address=${appliedAddress}` : '')
    );
    if (requestId !== latestFetchRequest) return;
    data.value = results;
    if (offset === 0) {
      count.value = addressCount;
    }
  } catch (error) {
    if (requestId !== latestFetchRequest) return;
    console.log(error)
    message.error(getErrorMessage(error));
  } finally {
    if (requestId === latestFetchRequest) listLoading.value = false;
  }
}

const searchData = () => {
  addressQuery.value = addressQuery.value.trim();
  appliedAddress = addressQuery.value;
  if (page.value === 1) return fetchData();
  page.value = 1;
}

const columns = computed<UiTableColumn<SenderAccessRow>[]>(() => [
  {
    title: "ID",
    key: "id",
    width: 72,
    fixed: 'left',
  },
  {
    title: t('address'),
    key: "address",
    minWidth: 180,
    render(row) {
      return h('span', { class: 'tw:font-mono tw:text-[13px] tw:text-foreground tw:wrap-anywhere' }, row.address);
    }
  },
  {
    title: t('created_at'),
    key: "created_at",
    width: 175,
    render(row) {
      return h('span', { class: 'tw:text-xs tw:text-muted-foreground tw:whitespace-nowrap tw:tabular-nums' }, utcToLocalDate(row.created_at, useUTCDate.value));
    }
  },
  {
    title: t('balance'),
    key: "balance",
    width: 96,
    align: 'center',
  },
  {
    title: t('reviewStatus'),
    key: 'review_status',
    width: 110,
    render(row) {
      if (!row.review_status) return '—';
      if (row.review_status === 'revoked') return h(UiBadge, { variant: 'default', class: 'tw:whitespace-nowrap' }, () => t('revoked'));
      const pending = row.review_status === 'pending';
      return h(UiBadge, { variant: pending ? 'warning' : 'brand', class: 'tw:whitespace-nowrap' },
        { default: () => t(pending ? 'pending' : 'reviewed') });
    }
  },
  {
    title: t('is_enabled'),
    key: "enabled",
    width: 96,
    render(row) {
      return h('span', { class: row.enabled ? 'tw:text-xs tw:font-medium tw:text-brand' : 'tw:text-xs tw:text-muted-foreground' },
        row.enabled ? t('enable') : t('disable'))
    }
  },
  {
    title: t('action'),
    key: 'actions',
    width: isMobile.value ? 60 : 150,
    fixed: 'right',
    align: 'center',
    render(row) {
      return h(UiRowActions, {
        actions: [
          {
            key: 'modify',
            label: t('modify'),
            icon: Pencil,
            variant: 'primary',
            disabled: row.review_status === 'revoked',
            onClick: () => {
              if (updateLoading.value) return
              showModal.value = true
              curRow.value = row
              senderEnabled.value = Boolean(row.enabled)
              senderBalance.value = row.balance
            },
          },
          {
            key: 'delete',
            label: t('delete'),
            icon: Trash2,
            variant: 'destructive',
            onClick: () => {
              if (deleteLoading.value) return
              deleteTarget.value = row
            },
          },
        ],
      })
    }
  }
])

const deleteTarget = ref<SenderAccessRow | null>(null)
const deleteLoading = ref(false)
const confirmDelete = async () => {
  if (!deleteTarget.value || deleteLoading.value) return
  deleteLoading.value = true
  try {
    await api.fetch(`/admin/address_sender/${deleteTarget.value.id}`, { method: 'DELETE' })
    deleteTarget.value = null
    await fetchData()
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    deleteLoading.value = false
  }
}

watch([page, pageSize], async () => {
  await fetchData()
})

onMounted(async () => {
  await fetchData()
})
</script>

<template>
  <div class="tw:space-y-3">
    <UiDialog
      :show="showModal"
      :title="t('modify')"
      class="tw:max-w-[440px]"
      @update:show="(val: boolean) => { if (!updateLoading) showModal = val }"
    >
      <div class="tw:space-y-3">
        <UiBadge v-if="curRow.address" variant="outline" class="tw:max-w-full tw:whitespace-normal tw:wrap-anywhere tw:text-start tw:font-mono">
          {{ curRow.address }}
        </UiBadge>
        <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('modalTip') }}</p>
        <div class="tw:pt-1">
          <UiCheckbox v-model="senderEnabled">
            {{ t('enable') }}
          </UiCheckbox>
        </div>
        <UiNumberInput v-model="senderBalance" :min="0" :max="1000" />
      </div>
      <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
        <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :disabled="updateLoading" @click="showModal = false">{{ accountT('cancel') }}</UiButton>
        <UiButton variant="brand" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading || updateLoading" @click="updateData()">
          {{ t('ok') }}
        </UiButton>
      </div>
    </UiDialog>

    <UiDialog
      :show="deleteTarget !== null"
      :title="t('delete')"
      class="tw:max-w-[420px]"
      @update:show="(val: boolean) => { if (!val && !deleteLoading) deleteTarget = null }"
    >
      <p class="tw:m-0 tw:text-sm tw:leading-relaxed tw:text-muted-foreground">{{ t('deleteTip') }}</p>
      <UiBadge v-if="deleteTarget?.address" variant="outline" class="tw:mt-3 tw:max-w-full tw:whitespace-normal tw:wrap-anywhere tw:text-start tw:font-mono">
        {{ deleteTarget.address }}
      </UiBadge>
      <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
        <UiButton variant="outline" size="sm" :disabled="deleteLoading" @click="deleteTarget = null">{{ accountT('cancel') }}</UiButton>
        <UiButton variant="destructive" size="sm" :loading="deleteLoading" @click="confirmDelete">{{ t('delete') }}</UiButton>
      </div>
    </UiDialog>

    <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
      <UiInput
        v-model="addressQuery"
        size="sm"
        clearable
        :placeholder="t('address')"
        class="tw:min-w-[180px] tw:flex-1"
        @enter="searchData"
      >
        <template #prefix>
          <Search class="tw:h-3.5 tw:w-3.5" />
        </template>
      </UiInput>
      <UiButton variant="brand" size="sm" @click="searchData">
        <Search class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span>{{ t('query') }}</span>
      </UiButton>
    </div>

    <UiDataTable
      class="tw:[&_th]:px-2 tw:[&_td]:px-2"
      :columns="columns"
      :data="data"
      :row-key="(row: SenderAccessRow) => row.id"
    >
      <template #footer>
        <UiPagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :disabled="listLoading"
          :item-count="count"
          :page-sizes="[20, 50, 100]"
        >
          <template #prefix="{ itemCount }">
            {{ t('itemCount') }}: {{ itemCount }}
          </template>
        </UiPagination>
      </template>
    </UiDataTable>
  </div>
</template>
