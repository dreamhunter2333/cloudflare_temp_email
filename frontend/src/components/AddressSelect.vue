<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue'
import { onClickOutside, useEventListener, useLocalStorage } from '@vueuse/core'
import { useScopedI18n } from '@/i18n/app'
import { useMessage } from 'naive-ui'
import useClipboard from 'vue-clipboard3'
import { Check, ChevronDown, Copy, Layers, Loader2, Search } from '@lucide/vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'

import { useGlobalState } from '../store'
import { api } from '../api'
import { decodeAddressToken } from '../utils/local-address-cache'

type ControlSize = 'tiny' | 'small' | 'medium' | 'large'
type AddressOptionScope = 'all' | 'local' | 'user' | 'tg'
type AddressLoginMethod = 'passwordLogin' | 'credentialLogin'

interface AddressOptionEntry {
  key: string
  scope: AddressOptionScope
  payload: string
  address: string
}

interface AddressSelectOption {
  label: string
  value: string
  address: string
  scope: AddressOptionScope
  loginMethod?: AddressLoginMethod
}

interface AddressSelectGroup {
  label: string
  children: AddressSelectOption[]
}

interface BindAddressRow {
  id: string | number
  address?: string
  name?: string
}

interface BindAddressResponse {
  results?: BindAddressRow[]
}

interface TelegramBindAddressRow {
  address?: string
  jwt?: string
}

interface BindAddressJwtResponse {
  jwt?: string
}

const ALL_SCOPE_VALUE = 'scope:all'

const getErrorMessage = (error: unknown): string =>
  error instanceof Error && error.message ? error.message : 'error'

const props = defineProps({
  showCopy: {
    type: Boolean,
    default: true,
  },
  showAllOption: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String as PropType<ControlSize>,
    default: 'small',
  },
})

const message = useMessage()
const { toClipboard } = useClipboard()

const {
  jwt, settings, userJwt, userSettings, isTelegram, openSettings, telegramApp,
  showUserMailboxes, mailboxScope
} = useGlobalState()

const { t } = useScopedI18n('components.AddressSelect')
const { t: loginT } = useScopedI18n('views.common.Login')

const addressGroups = ref<AddressSelectGroup[]>([])
const linkedCount = ref(0)
const addressValue = ref<string | null>(null)
const addressLoading = ref(false)
const dropdownOpen = ref(false)
const searchQuery = ref('')
const dropdownRef = ref<HTMLElement | null>(null)
const localAddressCache = useLocalStorage<string[]>('LocalAddressCache', [])
const optionValueMap = new Map<string, AddressOptionEntry>()

onClickOutside(dropdownRef, () => {
  dropdownOpen.value = false
})

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape' && dropdownOpen.value) {
    dropdownOpen.value = false
  }
})

const canUseAllScope = computed(
  () => props.showAllOption && !isTelegram.value && showUserMailboxes.value && Boolean(userSettings.value.user_email),
)

const isAllScopeActive = computed(() => canUseAllScope.value && mailboxScope.value === 'all')

const allFlatOptions = computed(() => addressGroups.value.flatMap(g => g.children))

const showLoginMethods = computed(() => new Set(
  allFlatOptions.value
    .map(option => option.loginMethod)
    .filter((method): method is AddressLoginMethod => Boolean(method)),
).size > 1)

const filteredGroups = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return addressGroups.value
  return addressGroups.value
    .map(group => ({
      ...group,
      children: group.children.filter(
        opt => opt.label.toLowerCase().includes(q) || opt.address.toLowerCase().includes(q),
      ),
    }))
    .filter(group => group.children.length > 0)
})

const formatAddressLabel = (address: string): string => {
  if (!address) return address
  const domain = address.split('@')[1]
  const domainLabel = openSettings.value.domains.find(d => d.value === domain)?.label
  if (!domainLabel) return address
  return address.replace('@' + domain, `@${domainLabel}`)
}

const registerOptionValue = (
  key: string,
  scope: AddressOptionScope,
  payload: string,
  address: string,
): string => {
  const cached = optionValueMap.get(key)
  if (cached) {
    cached.scope = scope
    cached.payload = payload
    cached.address = address
    return cached.key
  }
  const entry: AddressOptionEntry = { key, scope, payload, address }
  optionValueMap.set(key, entry)
  return entry.key
}

const buildLocalOptions = (excludeAddresses = new Set<string>()): AddressSelectOption[] => {
  if (typeof jwt.value === 'string' && jwt.value && !localAddressCache.value.includes(jwt.value)) {
    localAddressCache.value.push(jwt.value)
  }
  return localAddressCache.value
    .map((curJwt): AddressSelectOption | null => {
      const payload = decodeAddressToken(curJwt)
      const address = payload?.address
      if (!address) return null
      if (excludeAddresses.has(address)) return null
      const loginMethod: AddressLoginMethod = payload.type === 'address_password_login' ? 'passwordLogin' : 'credentialLogin'
      if (openSettings.value.addressPasswordLoginOnly && loginMethod !== 'passwordLogin') return null
      const label = formatAddressLabel(address)
      const key = `local:${curJwt}`
      const option: AddressSelectOption = {
        label,
        value: registerOptionValue(key, 'local', curJwt, address),
        address,
        scope: 'local',
        loginMethod,
      }
      if (!isAllScopeActive.value && curJwt === jwt.value) {
        addressValue.value = option.value
      }
      return option
    })
    .filter((option): option is AddressSelectOption => option !== null)
}

const buildUserOptions = async (): Promise<AddressSelectOption[]> => {
  const children: AddressSelectOption[] = []
  try {
    const { results } = await api.fetch<BindAddressResponse>(`/user_api/bind_address?limit=100&offset=0`)
    for (const row of results || []) {
      const address = row.address || row.name
      if (!address) continue
      const label = formatAddressLabel(address)
      const key = `user:${row.id}`
      const option: AddressSelectOption = {
        label,
        value: registerOptionValue(key, 'user', String(row.id), address),
        address,
        scope: 'user',
      }
      if (!isAllScopeActive.value && settings.value.address && address === settings.value.address) {
        addressValue.value = option.value
      }
      children.push(option)
    }
  } catch (error) {
    message.error(getErrorMessage(error))
  }
  linkedCount.value = children.length
  return children
}

const buildTelegramOptions = async (): Promise<AddressSelectOption[]> => {
  const children: AddressSelectOption[] = []
  try {
    const data = await api.fetch<TelegramBindAddressRow[]>(`/telegram/get_bind_address`, {
      method: 'POST',
      body: JSON.stringify({ initData: telegramApp.value.initData }),
    })
    for (const row of data || []) {
      if (!row?.address || !row?.jwt) continue
      const label = formatAddressLabel(row.address)
      const key = `tg:${row.jwt}`
      const option: AddressSelectOption = {
        label,
        value: registerOptionValue(key, 'tg', row.jwt, row.address),
        address: row.address,
        scope: 'tg',
      }
      if (settings.value.address && row.address === settings.value.address) {
        addressValue.value = option.value
      }
      children.push(option)
    }
  } catch (error) {
    message.error(getErrorMessage(error))
  }
  return children
}

const refreshAddressOptions = async () => {
  addressLoading.value = true
  addressValue.value = isAllScopeActive.value ? ALL_SCOPE_VALUE : null
  try {
    if (isTelegram.value) {
      const telegramChildren = await buildTelegramOptions()
      addressGroups.value = telegramChildren.length > 0
        ? [{ label: t('linkedMailboxes'), children: telegramChildren }]
        : []
      return
    }
    const groups: AddressSelectGroup[] = []
    if (showUserMailboxes.value) {
      const userChildren = await buildUserOptions()
      if (userChildren.length > 0) {
        groups.push({ label: t('linkedMailboxes'), children: userChildren })
      }
      const userAddressSet = new Set(userChildren.map(item => item.address))
      const localChildren = buildLocalOptions(userAddressSet)
      if (localChildren.length > 0) {
        groups.push({ label: t('localAddresses'), children: localChildren })
      }
    } else {
      linkedCount.value = 0
      const localChildren = buildLocalOptions()
      if (localChildren.length > 0) {
        groups.push({ label: t('localAddresses'), children: localChildren })
      }
    }
    addressGroups.value = groups
  } finally {
    addressLoading.value = false
  }
}

const selectAllScope = () => {
  dropdownOpen.value = false
  searchQuery.value = ''
  mailboxScope.value = 'all'
  addressValue.value = ALL_SCOPE_VALUE
}

const onAddressChange = async (value: string | null) => {
  if (!value) return
  dropdownOpen.value = false
  searchQuery.value = ''
  if (value === ALL_SCOPE_VALUE) {
    selectAllScope()
    return
  }
  const selected = optionValueMap.get(value)
  if (!selected) return

  mailboxScope.value = 'single'
  if (selected.scope === 'local' && selected.payload === jwt.value) {
    addressValue.value = value
    return
  }
  if (selected.scope === 'user' && selected.address && settings.value.address === selected.address) {
    addressValue.value = value
    return
  }

  if (selected.scope === 'local' || selected.scope === 'tg') {
    jwt.value = selected.payload
    location.reload()
    return
  }
  if (selected.scope === 'user') {
    try {
      const res = await api.fetch<BindAddressJwtResponse>(`/user_api/bind_address_jwt/${selected.payload}`)
      if (!res?.jwt) {
        message.error('jwt not found')
        return
      }
      jwt.value = res.jwt
      location.reload()
    } catch (error) {
      message.error(getErrorMessage(error))
    }
  }
}

const activeOption = computed(() => (
  isAllScopeActive.value
    ? null
    : allFlatOptions.value.find(opt => opt.value === addressValue.value) || null
))

const displayTriggerLabel = computed(() => {
  if (isAllScopeActive.value) return t('allMailboxes')
  return formatAddressLabel(settings.value.address) || t('selectMailbox')
})

const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | null = null

const buttonSize = computed<'xs' | 'sm' | 'md' | 'lg'>(() => {
  if (props.size === 'tiny') return 'xs'
  if (props.size === 'small') return 'sm'
  if (props.size === 'large') return 'lg'
  return 'md'
})

const copy = async () => {
  try {
    await toClipboard(settings.value.address)
    message.success(t('copied'))
    copied.value = true
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
      copiedTimer = null
    }, 1600)
  } catch (e) {
    message.error(getErrorMessage(e))
  }
}

onMounted(async () => {
  await refreshAddressOptions()
})

onBeforeUnmount(() => {
  if (copiedTimer) {
    clearTimeout(copiedTimer)
    copiedTimer = null
  }
})

watch(
  [
    userJwt,
    () => userSettings.value.user_email,
    isTelegram,
    showUserMailboxes,
    jwt,
    localAddressCache,
    mailboxScope,
    () => settings.value.address,
    () => openSettings.value.addressPasswordLoginOnly,
  ],
  async () => {
    await refreshAddressOptions()
  },
)
</script>

<template>
  <div class="address-row tw:flex tw:w-full tw:flex-wrap tw:items-center tw:justify-between tw:gap-2">
    <div class="tw:flex tw:min-w-0 tw:flex-1 tw:flex-wrap tw:items-center tw:gap-2">
      <!-- Modern Plan-01 Address / Scope Switcher -->
      <div ref="dropdownRef" class="address-select tw:relative">
        <button
          type="button"
          role="combobox"
          data-testid="address-scope-trigger"
          :aria-expanded="dropdownOpen"
          aria-haspopup="listbox"
          :title="displayTriggerLabel"
          class="tw:box-border tw:flex tw:h-8 tw:w-full tw:cursor-pointer tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-2.5 tw:text-start tw:text-xs tw:font-medium tw:text-foreground tw:transition-colors tw:hover:border-brand/40 tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring/60"
          @click="dropdownOpen = !dropdownOpen"
        >
          <span class="tw:flex tw:min-w-0 tw:flex-1 tw:items-center tw:gap-2">
            <Layers v-if="isAllScopeActive" class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-brand" />
            <span v-else class="tw:h-2 tw:w-2 tw:shrink-0 tw:rounded-full tw:bg-brand" />
            <span
              class="tw:truncate"
              :class="isAllScopeActive ? 'tw:font-semibold' : 'tw:font-mono'"
            >
              {{ displayTriggerLabel }}
            </span>
            <UiBadge v-if="isAllScopeActive && linkedCount > 0" variant="default" class="tw:shrink-0">
              {{ linkedCount }}
            </UiBadge>
            <UiBadge v-else-if="!isAllScopeActive && showLoginMethods && activeOption?.loginMethod" variant="default" class="tw:shrink-0">
              {{ loginT(activeOption.loginMethod) }}
            </UiBadge>
          </span>
          <Loader2 v-if="addressLoading" class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:animate-spin tw:text-muted-foreground" />
          <ChevronDown
            v-else
            class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-muted-foreground tw:transition-transform tw:duration-150"
            :class="dropdownOpen ? 'tw:rotate-180' : ''"
          />
        </button>

        <div
          v-if="dropdownOpen"
          role="listbox"
          data-testid="address-scope-listbox"
          class="tw:absolute tw:start-0 tw:top-full tw:z-50 tw:mt-1.5 tw:w-full tw:min-w-[260px] tw:max-w-[min(420px,calc(100vw-24px))] tw:rounded-xl tw:border tw:border-border tw:bg-popover tw:p-1.5 tw:text-popover-foreground tw:shadow-lg"
        >
          <div v-if="allFlatOptions.length > 5" class="tw:relative tw:mb-1.5">
            <Search class="tw:pointer-events-none tw:absolute tw:start-2.5 tw:top-1/2 tw:h-3.5 tw:w-3.5 tw:-translate-y-1/2 tw:text-muted-foreground" />
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="t('selectMailbox')"
              class="tw:box-border tw:h-8 tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:ps-8 tw:pe-2.5 tw:text-xs tw:text-foreground tw:outline-none tw:focus:border-ring"
            />
          </div>

          <div class="tw:max-h-[280px] tw:overflow-y-auto tw:space-y-1">
            <button
              v-if="canUseAllScope && !searchQuery.trim()"
              type="button"
              role="option"
              data-testid="address-scope-all"
              :aria-selected="isAllScopeActive"
              class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border-0 tw:px-2.5 tw:py-2 tw:text-start tw:text-xs tw:font-medium tw:transition-colors"
              :class="isAllScopeActive
                ? 'tw:bg-brand-soft tw:text-brand tw:font-semibold'
                : 'tw:bg-transparent tw:text-foreground tw:hover:bg-accent'"
              @click="selectAllScope"
            >
              <span class="tw:flex tw:items-center tw:gap-2 tw:min-w-0">
                <Layers class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span class="tw:truncate">{{ t('allMailboxes') }}</span>
              </span>
              <UiBadge v-if="linkedCount > 0" :variant="isAllScopeActive ? 'brand' : 'default'">
                {{ linkedCount }}
              </UiBadge>
            </button>

            <div v-if="canUseAllScope && !searchQuery.trim() && filteredGroups.length > 0" class="tw:my-1 tw:h-px tw:bg-border" />

            <template v-for="group in filteredGroups" :key="group.label">
              <div class="tw:px-2.5 tw:pt-1 tw:pb-0.5 tw:text-[11px] tw:font-semibold tw:text-muted-foreground">
                {{ group.label }}
              </div>
              <button
                v-for="opt in group.children"
                :key="opt.value"
                type="button"
                role="option"
                :aria-selected="!isAllScopeActive && addressValue === opt.value"
                class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border-0 tw:px-2.5 tw:py-1.5 tw:text-start tw:text-xs tw:transition-colors"
                :class="!isAllScopeActive && addressValue === opt.value
                  ? 'tw:bg-brand-soft tw:text-brand tw:font-semibold'
                  : 'tw:bg-transparent tw:text-foreground tw:hover:bg-accent'"
                @click="onAddressChange(opt.value)"
              >
                <span class="tw:min-w-0 tw:flex-1 tw:truncate tw:font-mono">{{ opt.label }}</span>
                <UiBadge v-if="showLoginMethods && opt.loginMethod" variant="default" class="tw:shrink-0">
                  {{ loginT(opt.loginMethod) }}
                </UiBadge>
              </button>
            </template>

            <div v-if="filteredGroups.length === 0 && !canUseAllScope" class="tw:px-2.5 tw:py-3 tw:text-center tw:text-xs tw:text-muted-foreground">
              {{ t('selectMailbox') }}
            </div>
          </div>
        </div>
      </div>

      <UiButton
        v-if="showCopy && !isAllScopeActive && settings.address"
        class="address-copy tw:shrink-0 tw:whitespace-nowrap"
        variant="brand"
        :size="buttonSize"
        @click="copy"
      >
        <Check v-if="copied" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <Copy v-else class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
        <span>{{ t('copy') }}</span>
      </UiButton>

      <slot name="meta" />
    </div>

    <div v-if="$slots.actions" class="tw:flex tw:shrink-0 tw:items-center tw:gap-1.5">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.address-select {
  min-width: 210px;
  max-width: 380px;
  flex: 1 1 210px;
}
</style>
