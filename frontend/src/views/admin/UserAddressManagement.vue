<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiDataTable, { type UiTableColumn } from '@/components/ui/UiDataTable.vue'

interface UserBindAddressRow {
  name: string
  mail_count: number
  send_count: number
}

interface UserBindAddressResponse {
  results: UserBindAddressRow[]
}

const props = defineProps({
  user_id: {
    type: Number,
    required: true,
  },
})

const message = useMessage()
const { t } = useScopedI18n('views.admin.UserAddressManagement')

const data = ref<UserBindAddressRow[]>([])

const fetchData = async () => {
  try {
    const { results } = await api.fetch<UserBindAddressResponse>(
      `/admin/users/bind_address/${props.user_id}`,
    )
    data.value = results
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  }
}

const columns = computed<UiTableColumn<UserBindAddressRow>[]>(() => [
  {
    title: t('emailAddress'),
    key: 'name',
    render(row) {
      return h('span', { class: 'tw:font-mono tw:text-xs tw:font-medium tw:text-foreground' }, row.name)
    },
  },
  {
    title: t('mail_count'),
    key: 'mail_count',
    align: 'center',
    width: 120,
    render(row) {
      const display = row.mail_count > 99 ? '99+' : String(row.mail_count)
      return h(UiBadge, { variant: 'success' }, () => display)
    },
  },
  {
    title: t('send_count'),
    key: 'send_count',
    align: 'center',
    width: 120,
    render(row) {
      const display = row.send_count > 99 ? '99+' : String(row.send_count)
      return h(UiBadge, { variant: 'success' }, () => display)
    },
  },
])

onMounted(async () => {
  await fetchData()
})
</script>

<template>
  <UiDataTable
    :columns="columns"
    :data="data"
    :row-key="(row: UserBindAddressRow) => row.name"
    :min-width="480"
  />
</template>
