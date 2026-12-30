<script setup lang="ts">
import { computed, h, onMounted, ref, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { KeyRound, Mailbox, Plus, Search, Trash2, UserCog } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, hashPassword, utcToLocalDate } from '../../utils'
import { useIsMobile } from '../../utils/composables'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDataTable, { type UiTableColumn } from '@/components/ui/UiDataTable.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiPagination from '@/components/ui/UiPagination.vue'
import UiRowActions, { type UiRowActionItem } from '@/components/ui/UiRowActions.vue'
import UiSelect from '@/components/ui/UiSelect.vue'

import UserAddressManagement from './UserAddressManagement.vue'

interface UserRoleItem {
  role: string
  prefix?: string | null
  domains?: string[] | null
}

interface AdminUserRow {
  id: number
  user_email: string
  role_text: string | null
  address_count: number
  created_at: string
}

interface AdminUserListResponse {
  results: AdminUserRow[]
  count: number
}

const { openSettings, useUTCDate } = useGlobalState()
const message = useMessage()
const { t } = useScopedI18n('views.admin.UserManagement')
const isMobile = useIsMobile()

const data = ref<AdminUserRow[]>([])
const count = ref(0)
const page = ref(1)
const pageSize = ref(20)

const userQuery = ref('')
const showResetPassword = ref(false)
const newResetPassword = ref('')
const showDeleteUser = ref(false)
const curUserId = ref(0)
const showCreateUser = ref(false)
const user = ref({ email: '', password: '' })
const showChangeRole = ref(false)
const showUserAddressManagement = ref(false)
const userRoles = ref<UserRoleItem[]>([])
const curUserRole = ref<string>('')

const createLoading = ref(false)
const resetLoading = ref(false)
const deleteLoading = ref(false)
const roleLoading = ref(false)

const userRolesOptions = computed(() => [
  { label: '—', value: '' },
  ...userRoles.value.map(role => ({
    label: role.role,
    value: role.role,
  })),
])

const fetchUserRoles = async () => {
  try {
    const results = await api.fetch<UserRoleItem[]>('/admin/user_roles')
    userRoles.value = results
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  }
}

const fetchData = async () => {
  try {
    userQuery.value = userQuery.value.trim()
    const { results, count: userCount } = await api.fetch<AdminUserListResponse>(
      `/admin/users`
      + `?limit=${pageSize.value}`
      + `&offset=${(page.value - 1) * pageSize.value}`
      + (userQuery.value ? `&query=${encodeURIComponent(userQuery.value)}` : ''),
    )
    data.value = results
    if (page.value === 1 || userCount > 0) {
      count.value = userCount ?? 0
    }
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  }
}

const searchData = () => {
  if (page.value === 1) {
    void fetchData()
  } else {
    page.value = 1
  }
}

const resetPassword = async () => {
  if (resetLoading.value) return
  if (!newResetPassword.value) {
    message.error(t('pleaseInput'))
    return
  }
  resetLoading.value = true
  try {
    await api.fetch(`/admin/users/${curUserId.value}/reset_password`, {
      method: 'POST',
      body: JSON.stringify({
        password: await hashPassword(newResetPassword.value),
      }),
    })
    message.success(t('success'))
    newResetPassword.value = ''
    showResetPassword.value = false
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  } finally {
    resetLoading.value = false
  }
}

const createUser = async () => {
  if (createLoading.value) return
  if (!user.value.email || !user.value.password) {
    message.error(t('pleaseInput'))
    return
  }
  createLoading.value = true
  try {
    await api.fetch('/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        email: user.value.email,
        password: await hashPassword(user.value.password),
      }),
    })
    message.success(t('success'))
    user.value = { email: '', password: '' }
    showCreateUser.value = false
    await fetchData()
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  } finally {
    createLoading.value = false
  }
}

const deleteUser = async () => {
  if (deleteLoading.value) return
  deleteLoading.value = true
  try {
    await api.fetch(`/admin/users/${curUserId.value}`, {
      method: 'DELETE',
    })
    message.success(t('success'))
    showDeleteUser.value = false
    await fetchData()
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  } finally {
    deleteLoading.value = false
  }
}

const changeRole = async () => {
  if (roleLoading.value) return
  roleLoading.value = true
  try {
    await api.fetch('/admin/user_roles', {
      method: 'POST',
      body: JSON.stringify({
        user_id: curUserId.value,
        role_text: curUserRole.value || null,
      }),
    })
    message.success(t('success'))
    showChangeRole.value = false
    await fetchData()
  } catch (error) {
    console.log(error)
    message.error(getErrorMessage(error))
  } finally {
    roleLoading.value = false
  }
}

const iconBtnClass = 'tw:inline-flex tw:h-7 tw:w-7 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border tw:border-transparent tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:border-border tw:hover:bg-accent tw:hover:text-foreground'

const columns = computed<UiTableColumn<AdminUserRow>[]>(() => [
  {
    title: 'ID',
    key: 'id',
    width: 80,
    fixed: 'left',
  },
  {
    title: t('user_email'),
    key: 'user_email',
    minWidth: 220,
    render(row) {
      return h('span', { class: 'tw:font-mono tw:text-xs tw:font-medium tw:text-foreground' }, row.user_email)
    },
  },
  {
    title: t('role'),
    key: 'role_text',
    width: 140,
    render(row) {
      if (!row.role_text) return h('span', { class: 'tw:text-xs tw:text-muted-foreground' }, '—')
      return h(UiBadge, { variant: 'brand' }, () => row.role_text)
    },
  },
  {
    title: t('address_count'),
    key: 'address_count',
    width: 140,
    align: 'center',
    render(row) {
      const display = row.address_count > 99 ? '99+' : String(row.address_count)
      if (row.address_count <= 0) {
        return h(UiBadge, { variant: 'outline' }, () => display)
      }
      return h(
        'button',
        {
          type: 'button',
          class: 'tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1 tw:border-0 tw:bg-transparent tw:p-0',
          title: t('userAddressManagement'),
          onClick: () => {
            curUserId.value = row.id
            showUserAddressManagement.value = true
          },
        },
        [h(UiBadge, { variant: 'success' }, () => display)],
      )
    },
  },
  {
    title: t('created_at'),
    key: 'created_at',
    width: 180,
    render(row) {
      return h('span', { class: 'tw:whitespace-nowrap tw:text-xs tw:text-muted-foreground tw:tabular-nums' }, utcToLocalDate(row.created_at, useUTCDate.value))
    },
  },
  {
    title: t('actions'),
    key: 'actions',
    width: isMobile.value ? 60 : 260,
    fixed: 'right',
    align: 'center',
    render(row) {
      const actions: UiRowActionItem[] = []
      if (row.address_count > 0) {
        actions.push({
          key: 'addresses',
          label: t('userAddressManagement'),
          icon: Mailbox,
          variant: 'primary',
          onClick: () => {
            curUserId.value = row.id
            showUserAddressManagement.value = true
          },
        })
      }
      actions.push(
        {
          key: 'role',
          label: t('changeRole'),
          icon: UserCog,
          onClick: () => {
            curUserId.value = row.id
            curUserRole.value = row.role_text || ''
            showChangeRole.value = true
          },
        },
        {
          key: 'password',
          label: t('resetPassword'),
          icon: KeyRound,
          variant: 'warning',
          onClick: () => {
            curUserId.value = row.id
            newResetPassword.value = ''
            showResetPassword.value = true
          },
        },
        {
          key: 'delete',
          label: t('delete'),
          icon: Trash2,
          variant: 'destructive',
          onClick: () => {
            curUserId.value = row.id
            showDeleteUser.value = true
          },
        },
      )
      return h(UiRowActions, { actions })
    },
  },
])

const getRolePrefix = (role: string) => {
  const res = role ? userRoles.value.find(r => r.role === role)?.prefix : undefined
  if (res === undefined || res === null) return openSettings.value.prefix
  return res
}

const getRoleDomains = (role: string) => {
  const res = role ? userRoles.value.find(r => r.role === role)?.domains : undefined
  if (res === undefined || res === null || res.length === 0) return openSettings.value.defaultDomains
  return res
}

const roleDonotExist = computed(() => Boolean(curUserRole.value && !userRoles.value.some(r => r.role === curUserRole.value)))

watch([page, pageSize], async () => {
  await fetchData()
})

onMounted(async () => {
  await fetchUserRoles()
  await fetchData()
})
</script>

<template>
  <div class="tw:space-y-3">
    <UiDialog
      :show="showCreateUser"
      :title="t('createUser')"
      class="tw:max-w-[440px]"
      @update:show="(val: boolean) => { if (!createLoading) showCreateUser = val }"
    >
      <div class="tw:space-y-3.5">
        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('email') }} *</label>
          <UiInput v-model="user.email" size="sm" :disabled="createLoading" />
        </div>
        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('password') }} *</label>
          <UiInput v-model="user.password" type="password" show-password-toggle size="sm" :disabled="createLoading" @enter="createUser" />
        </div>
        <div class="tw:flex tw:justify-end tw:gap-2 tw:pt-2">
          <UiButton variant="brand" size="sm" :loading="createLoading" @click="createUser">
            {{ t('createUser') }}
          </UiButton>
        </div>
      </div>
    </UiDialog>

    <UiDialog
      :show="showResetPassword"
      :title="t('resetPassword')"
      class="tw:max-w-[440px]"
      @update:show="(val: boolean) => { if (!resetLoading) showResetPassword = val }"
    >
      <div class="tw:space-y-3.5">
        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('password') }} *</label>
          <UiInput v-model="newResetPassword" type="password" show-password-toggle size="sm" :disabled="resetLoading" @enter="resetPassword" />
        </div>
        <div class="tw:flex tw:justify-end tw:gap-2 tw:pt-2">
          <UiButton variant="brand" size="sm" :loading="resetLoading" @click="resetPassword">
            {{ t('resetPassword') }}
          </UiButton>
        </div>
      </div>
    </UiDialog>

    <UiDialog
      :show="showDeleteUser"
      :title="t('deleteUser')"
      class="tw:max-w-[400px]"
      @update:show="(val: boolean) => { if (!deleteLoading) showDeleteUser = val }"
    >
      <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('deleteUserTip') }}</p>
      <div class="tw:mt-4 tw:flex tw:justify-end tw:gap-2">
        <UiButton variant="destructive" size="sm" :loading="deleteLoading" @click="deleteUser">
          {{ t('deleteUser') }}
        </UiButton>
      </div>
    </UiDialog>

    <UiDialog
      :show="showChangeRole"
      :title="t('changeRole')"
      class="tw:max-w-[460px]"
      @update:show="(val: boolean) => { if (!roleLoading) showChangeRole = val }"
    >
      <div class="tw:space-y-3">
        <UiAlert v-if="roleDonotExist" variant="destructive">
          {{ t('roleDonotExist') }}
        </UiAlert>
        <div class="tw:space-y-1 tw:rounded-lg tw:border tw:border-border tw:bg-muted/25 tw:p-3 tw:text-xs">
          <p class="tw:m-0 tw:text-muted-foreground">
            {{ t('prefix') }}: <span class="tw:font-mono tw:text-foreground">{{ getRolePrefix(curUserRole) || '—' }}</span>
          </p>
          <p class="tw:m-0 tw:break-all tw:text-muted-foreground">
            {{ t('domains') }}: <span class="tw:font-mono tw:text-foreground">{{ JSON.stringify(getRoleDomains(curUserRole)) }}</span>
          </p>
        </div>
        <UiSelect v-model="curUserRole" :options="userRolesOptions" size="sm" :disabled="roleLoading" />
        <div class="tw:flex tw:justify-end tw:gap-2 tw:pt-2">
          <UiButton variant="brand" size="sm" :loading="roleLoading" @click="changeRole">
            {{ t('changeRole') }}
          </UiButton>
        </div>
      </div>
    </UiDialog>

    <UiDialog
      :show="showUserAddressManagement"
      :title="t('userAddressManagement')"
      class="tw:max-w-[720px]"
      @update:show="(val: boolean) => { showUserAddressManagement = val }"
    >
      <UserAddressManagement v-if="showUserAddressManagement" :user_id="curUserId" />
    </UiDialog>

    <div class="tw:box-border tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-2.5 tw:shadow-2xs">
      <UiInput
        v-model="userQuery"
        size="sm"
        clearable
        :placeholder="t('user_email')"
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
      <UiButton variant="outline" size="sm" @click="showCreateUser = true">
        <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span>{{ t('createUser') }}</span>
      </UiButton>
    </div>

    <UiDataTable
      :columns="columns"
      :data="data"
      :row-key="(row: AdminUserRow) => row.id"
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
