<script setup lang="ts">
import { ref, h, onMounted, watch } from 'vue';
import { NPopconfirm, NTag } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import { Pencil, Search, Trash2 } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, utcToLocalDate } from '../../utils';
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDataTable, { type UiTableColumn } from '@/components/ui/UiDataTable.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiPagination from '@/components/ui/UiPagination.vue'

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
  try {
    addressQuery.value = addressQuery.value.trim();
    const { results, count: addressCount } = await api.fetch<SenderAccessListResponse>(
      `/admin/address_sender`
      + `?limit=${pageSize.value}`
      + `&offset=${(page.value - 1) * pageSize.value}`
      + (addressQuery.value ? `&address=${addressQuery.value}` : '')
    );
    data.value = results;
    if (addressCount > 0) {
      count.value = addressCount;
    }
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error));
  }
}

const columns: UiTableColumn<SenderAccessRow>[] = [
  {
    title: "ID",
    key: "id",
    width: 72,
    fixed: 'left',
  },
  {
    title: t('address'),
    key: "address",
    minWidth: 220,
    render(row) {
      return h('span', { class: 'tw:font-mono tw:text-[13px] tw:text-foreground tw:whitespace-nowrap' }, row.address);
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
      if (row.review_status === 'revoked') return t('revoked');
      const pending = row.review_status === 'pending';
      return h(NTag, { type: pending ? 'warning' : 'success', size: 'small', bordered: false },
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
    width: 96,
    fixed: 'right',
    align: 'center',
    render(row) {
      return h('div', { class: 'tw:inline-flex tw:items-center tw:gap-1' }, [
        h('button', {
          type: 'button',
          disabled: row.review_status === 'revoked',
          'aria-label': t('modify'),
          title: t('modify'),
          class: 'tw:inline-flex tw:h-8 tw:w-8 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-transparent tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:border-border tw:hover:bg-accent tw:hover:text-foreground tw:disabled:pointer-events-none tw:disabled:opacity-40',
          onClick: () => {
            if (updateLoading.value) return;
            showModal.value = true;
            curRow.value = row;
            senderEnabled.value = row.enabled ? true : false;
            senderBalance.value = row.balance;
          }
        }, [h(Pencil, { class: 'tw:h-3.5 tw:w-3.5' })]),
        h(NPopconfirm,
          {
            onPositiveClick: async () => {
              await api.fetch(`/admin/address_sender/${row.id}`, { method: 'DELETE' });
              await fetchData();
            }
          },
          {
            trigger: () => h('button', {
              type: 'button',
              'aria-label': t('delete'),
              title: t('delete'),
              class: 'tw:inline-flex tw:h-8 tw:w-8 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-transparent tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:border-destructive/30 tw:hover:bg-destructive/10 tw:hover:text-destructive',
            }, [h(Trash2, { class: 'tw:h-3.5 tw:w-3.5' })]),
            default: () => t('deleteTip')
          }
        ),
      ])
    }
  }
]

watch([page, pageSize], async () => {
  await fetchData()
})

onMounted(async () => {
  await fetchData()
})
</script>

<template>
  <div class="tw:mt-2.5 tw:space-y-3">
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
        <n-form-item :show-label="false" :show-feedback="false">
          <n-checkbox v-model:checked="senderEnabled">
            {{ t('enable') }}
          </n-checkbox>
        </n-form-item>
        <n-form-item :show-label="false" :show-feedback="false">
          <n-input-number v-model:value="senderBalance" :min="0" :max="1000" style="width: 100%;" />
        </n-form-item>
      </div>
      <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
        <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :disabled="updateLoading" @click="showModal = false">{{ accountT('cancel') }}</UiButton>
        <UiButton variant="brand" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :loading="loading || updateLoading" @click="updateData()">
          {{ t('ok') }}
        </UiButton>
      </div>
    </UiDialog>

    <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
      <UiInput
        v-model="addressQuery"
        size="sm"
        clearable
        :placeholder="t('address')"
        class="tw:min-w-[180px] tw:flex-1"
        @enter="fetchData"
      >
        <template #prefix>
          <Search class="tw:h-3.5 tw:w-3.5" />
        </template>
      </UiInput>
      <UiButton variant="brand" size="sm" @click="fetchData">
        <Search class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span>{{ t('query') }}</span>
      </UiButton>
    </div>

    <UiDataTable
      :columns="columns"
      :data="data"
      :row-key="(row: SenderAccessRow) => row.id"
      :min-width="820"
    >
      <template #footer>
        <UiPagination
          v-model:page="page"
          v-model:page-size="pageSize"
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
