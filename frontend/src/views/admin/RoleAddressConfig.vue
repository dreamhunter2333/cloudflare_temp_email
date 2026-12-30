<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Shield } from '@lucide/vue'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiDataTable, { type UiTableColumn } from '@/components/ui/UiDataTable.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'

interface UserRoleItem {
  role: string
}

interface RoleAddressConfigItem {
  maxAddressCount?: number
}

interface RoleAddressConfigResponse {
  configs: Record<string, RoleAddressConfigItem>
}

interface RoleConfigRow {
  role: string
  max_address_count: number | null
}

const message = useMessage()
const { t } = useScopedI18n('views.admin.RoleAddressConfig')
const { t: adminT } = useScopedI18n('views.Admin')

const systemRoles = ref<UserRoleItem[]>([])
const tableData = ref<RoleConfigRow[]>([])
const initialLoading = ref(true)
const saving = ref(false)

const fetchUserRoles = async () => {
  try {
    const results = await api.fetch<UserRoleItem[]>('/admin/user_roles')
    systemRoles.value = results
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  }
}

const fetchRoleConfigs = async () => {
  try {
    const { configs } = await api.fetch<RoleAddressConfigResponse>('/admin/role_address_config')
    tableData.value = systemRoles.value.map(roleObj => ({
      role: roleObj.role,
      max_address_count: configs[roleObj.role]?.maxAddressCount ?? null,
    }))
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  }
}

const saveConfig = async () => {
  if (saving.value) return
  saving.value = true
  try {
    const configs: Record<string, { maxAddressCount: number }> = {}
    tableData.value.forEach(row => {
      if (row.max_address_count !== null && row.max_address_count !== undefined) {
        configs[row.role] = { maxAddressCount: row.max_address_count }
      }
    })

    await api.fetch('/admin/role_address_config', {
      method: 'POST',
      body: JSON.stringify({ configs }),
    })
    message.success(t('successTip'))
    await fetchRoleConfigs()
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

const columns = computed<UiTableColumn<RoleConfigRow>[]>(() => [
  {
    title: t('role'),
    key: 'role',
    width: 200,
    render(row) {
      return h(UiBadge, { variant: 'brand' }, () => row.role)
    },
  },
  {
    title: t('maxAddressCount'),
    key: 'max_address_count',
    render(row) {
      return h(UiNumberInput, {
        modelValue: row.max_address_count,
        min: 0,
        max: 999,
        size: 'sm',
        placeholder: t('notConfigured'),
        class: 'tw:max-w-[220px]',
        'onUpdate:modelValue': (value: number | null) => {
          row.max_address_count = value
        },
      })
    },
  },
])

onMounted(async () => {
  try {
    await fetchUserRoles()
    await fetchRoleConfigs()
  } finally {
    initialLoading.value = false
  }
})
</script>

<template>
  <UiSettingsCard
    :title="adminT('roleAddressConfig')"
    :description="t('roleConfigDesc')"
    :save-label="t('save')"
    :saving="saving"
    :loading="initialLoading"
    :show-save="systemRoles.length > 0"
    @save="saveConfig"
  >
    <div
      v-if="systemRoles.length === 0"
      class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-2.5 tw:rounded-xl tw:border tw:border-dashed tw:border-border tw:bg-muted/15 tw:px-6 tw:py-10 tw:text-center"
    >
      <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-muted tw:text-muted-foreground">
        <Shield class="tw:h-6 tw:w-6" />
      </span>
      <p class="tw:m-0 tw:text-sm tw:font-medium tw:text-muted-foreground">{{ t('noRolesAvailable') }}</p>
    </div>

    <UiDataTable
      v-else
      :columns="columns"
      :data="tableData"
      :row-key="(row: RoleConfigRow) => row.role"
      :min-width="460"
    />
  </UiSettingsCard>
</template>
