<script setup lang="ts">
import { ref, h, onMounted, watch } from 'vue';
import { NButton, NPopconfirm, NTag, type DataTableColumns } from 'naive-ui'
import { useScopedI18n } from '@/i18n/app'
import { Search } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, utcToLocalDate } from '../../utils';
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'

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

const columns: DataTableColumns<SenderAccessRow> = [
  {
    title: "ID",
    key: "id"
  },
  {
    title: t('address'),
    key: "address"
  },
  {
    title: t('created_at'),
    key: "created_at",
    render(row) {
      return h('span', { style: 'white-space: nowrap;' }, utcToLocalDate(row.created_at, useUTCDate.value));
    }
  },
  {
    title: t('balance'),
    key: "balance"
  },
  {
    title: t('reviewStatus'),
    key: 'review_status',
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
    render(row) {
      return h('div', [
        h('span', row.enabled ? t('enable') : t('disable'))
      ])
    }
  },
  {
    title: t('action'),
    key: 'actions',
    render(row) {
      return h('div', [
        h(NButton,
          {
            type: 'success',
            disabled: row.review_status === 'revoked',
            tertiary: true,
            onClick: () => {
              if (updateLoading.value) return;
              showModal.value = true;
              curRow.value = row;
              senderEnabled.value = row.enabled ? true : false;
              senderBalance.value = row.balance;
            }
          },
          { default: () => t('modify') }
        ),
        h(NPopconfirm,
          {
            onPositiveClick: async () => {
              await api.fetch(`/admin/address_sender/${row.id}`, { method: 'DELETE' });
              await fetchData();
            }
          },
          {
            trigger: () => h(NButton,
              {
                tertiary: true,
                type: "error",
              },
              { default: () => t('delete') }
            ),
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

    <div class="sender-table-scroll tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-3 tw:shadow-xs">
      <div style="display: inline-block;">
        <n-pagination v-model:page="page" v-model:page-size="pageSize" :item-count="count" :page-sizes="[20, 50, 100]"
          show-size-picker>
          <template #prefix="{ itemCount }">
            {{ t('itemCount') }}: {{ itemCount }}
          </template>
        </n-pagination>
      </div>
      <n-data-table :columns="columns" :data="data" :bordered="false" embedded />
    </div>
  </div>
</template>

<style scoped>
.sender-table-scroll {
  max-width: 100%;
  overflow-x: auto;
}

.n-pagination {
  margin-top: 10px;
  margin-bottom: 10px;
}

.n-data-table {
  min-width: 700px;
}
</style>
