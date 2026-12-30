<script setup lang="ts">
import { ref, computed, onMounted, onUpdated, watch, useTemplateRef } from 'vue'
import { onClickOutside, useEventListener, useResizeObserver } from '@vueuse/core'
import { useScopedI18n } from '@/i18n/app'
import { useHead } from '@unhead/vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Mail, ShieldCheck, Sun, Moon, Monitor, Globe,
  Menu, Activity, ExternalLink, Lock, HelpCircle, Palette,
  LogIn, LogOut, Settings, Link2, Layers, ChevronDown, X
} from '@lucide/vue'

import { useIsMobile } from '../utils/composables'
import { useGlobalState } from '../store'
import { api } from '../api'
import { getRouterPathWithLang, hashPassword } from '../utils'
import { DEFAULT_LOCALE, isSupportedLocale, replaceLocaleInFullPath } from '../i18n/utils'
import { getLocaleOptions } from '../i18n/locale-registry'
import Turnstile from '../components/Turnstile.vue'
import BrandTitle from '../components/BrandTitle.vue'
import UserSettingsPage from './user/UserSettings.vue'
import BindAddress from './user/BindAddress.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiTabs from '@/components/ui/UiTabs.vue'
import { useUiLabel } from '@/components/ui/useUiLabel'

const message = useMessage()
const notification = useNotification()

const {
  themeMode, setThemeMode, isTelegram, showAdminPage, showUserSystem,
  showAuth, auth, loading, openSettings, preferredLocale, userSettings, userJwt, announcement,
  showUserAccountDrawer, userAccountDrawerTab, showAddressManageModal, clearUserSession
} = useGlobalState()
const route = useRoute()
const router = useRouter()
const isMobile = useIsMobile()

const showMobileMenu = ref(false)
const showUserMenu = ref(false)
const headerBar = useTemplateRef('headerBar')
const userMenuRef = useTemplateRef('userMenuRef')

onClickOutside(userMenuRef, () => {
  showUserMenu.value = false
})

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    if (showUserMenu.value) showUserMenu.value = false
    else if (showUserAccountDrawer.value) showUserAccountDrawer.value = false
  }
})

const fitDesktopLabels = () => {
  const bar = headerBar.value
  if (!bar) return
  delete bar.dataset.compact
  for (const group of ['utilities', 'tools', 'brand']) {
    if (bar.scrollWidth <= bar.clientWidth) break
    bar.dataset.compact = group
  }
}

useResizeObserver(headerBar, fitDesktopLabels)
onUpdated(fitDesktopLabels)

const activeNav = computed(() => {
  if (route.path.includes('admin')) return 'admin'
  if (route.path.endsWith('/support')) return 'support'
  if (route.path.endsWith('/appearance')) return 'appearance'
  if (route.path.includes('/user/login')) return 'user-login'
  if (route.path.endsWith('/login')) return 'login'
  if (route.path.endsWith('/redeem')) return 'redeem'
  return 'home'
})

const isSignedInUser = computed(() => Boolean(showUserSystem.value && !isTelegram.value && userJwt.value && userSettings.value.user_email))
const showUserEntry = computed(() => Boolean(showUserSystem.value && !isTelegram.value))
const userDisplayName = computed(() => {
  const email = userSettings.value.user_email || ''
  return email.includes('@') ? email.split('@')[0] : email
})
const userAvatarInitial = computed(() => (userDisplayName.value[0] || 'U').toUpperCase())

const cfToken = ref('')
const turnstileRef = ref<InstanceType<typeof Turnstile> | null>(null)

const authFunc = async () => {
  try {
    await api.fetch('/open_api/site_login', {
      method: 'POST',
      body: JSON.stringify({
        password: await hashPassword(auth.value),
        cf_token: cfToken.value
      })
    })
    location.reload()
  } catch (error: unknown) {
    message.error(error instanceof Error ? error.message || 'error' : String(error))
    turnstileRef.value?.refresh?.()
  }
}

const languageOptions = getLocaleOptions()

const currentLocaleLabel = computed(() => {
  return languageOptions.find(opt => opt.value === locale.value)?.label || locale.value
})

const { t, locale } = useScopedI18n('views.Header')
const { t: adminT } = useScopedI18n('views.Admin')
const { t: userT } = useScopedI18n('views.User')
const { t: loginT } = useScopedI18n('views.user.UserLogin')
const { t: appearanceT } = useScopedI18n('views.common.Appearance')
const uiLabel = useUiLabel()

const theme = computed(() => {
  if (themeMode.value === 'light') return { icon: Sun, label: appearanceT('themeModeLight'), next: 'dark' }
  if (themeMode.value === 'dark') return { icon: Moon, label: appearanceT('themeModeDark'), next: 'auto' }
  return { icon: Monitor, label: appearanceT('themeModeAuto'), next: 'light' }
})

const openSupportPage = async () => {
  showMobileMenu.value = false
  await router.push(getRouterPathWithLang('/support', locale.value))
}

const openAdminPortal = async () => {
  showUserMenu.value = false
  showMobileMenu.value = false
  loading.value = true
  try {
    await router.push(getRouterPathWithLang('/admin-portal', locale.value))
  } finally {
    loading.value = false
  }
}

const openUserLogin = async () => {
  showMobileMenu.value = false
  await router.push(getRouterPathWithLang('/user/login', locale.value))
}

const openAccountDrawer = (tab: 'settings' | 'bind' = 'settings') => {
  showUserMenu.value = false
  showMobileMenu.value = false
  userAccountDrawerTab.value = tab
  showUserAccountDrawer.value = true
}

const openManageMailboxes = async () => {
  showUserMenu.value = false
  showMobileMenu.value = false
  if (activeNav.value !== 'home') {
    await router.push(getRouterPathWithLang('/', locale.value))
  }
  showAddressManageModal.value = true
}

const handleSignOut = () => {
  showUserMenu.value = false
  showMobileMenu.value = false
  clearUserSession()
  location.reload()
}

const changeLocale = async (lang: string | number) => {
  if (typeof lang !== 'string' || !isSupportedLocale(lang)) return

  const currentFullPath = route.fullPath
  const targetFullPath = replaceLocaleInFullPath(currentFullPath, lang)

  if (lang === locale.value && targetFullPath === currentFullPath) {
    showMobileMenu.value = false
    return
  }

  if (lang === DEFAULT_LOCALE) {
    preferredLocale.value = DEFAULT_LOCALE
  }

  let localeSwitched = false
  try {
    await router.push({ path: targetFullPath, force: true })
    localeSwitched = router.currentRoute.value.fullPath === targetFullPath
    if (!localeSwitched) {
      await router.replace({ path: targetFullPath, force: true })
      localeSwitched = router.currentRoute.value.fullPath === targetFullPath
    }
  } catch (error) {
    console.error('Failed to switch locale', error)
  } finally {
    showMobileMenu.value = false
  }

  if (localeSwitched) preferredLocale.value = lang
}

const version = import.meta.env.PACKAGE_VERSION ? `v${import.meta.env.PACKAGE_VERSION}` : ''
const showGithubForCurrentUser = computed(() => {
  if (!openSettings.value.showGithub) return false
  if (openSettings.value.showGithubForUser) return true
  return showAdminPage.value
})

const showSupportEntry = computed(() => {
  return Boolean(
    (openSettings.value.adminContact || '').trim()
    || (announcement.value || '').trim()
    || showGithubForCurrentUser.value
  )
})

const mobileNavItems = computed(() => [
  {
    key: 'home',
    label: t('mailbox'),
    icon: Mail,
    show: true,
    onClick: async () => {
      await router.push(getRouterPathWithLang('/', locale.value))
      showMobileMenu.value = false
    },
  },
  {
    key: 'admin',
    label: t('admin'),
    icon: ShieldCheck,
    show: showAdminPage.value,
    onClick: openAdminPortal,
  },
  {
    key: 'appearance',
    label: adminT('appearance'),
    icon: Palette,
    show: true,
    onClick: async () => {
      showMobileMenu.value = false
      await router.push(getRouterPathWithLang('/appearance', locale.value))
    },
  },
].filter(item => item.show))

const accountDrawerTabs = computed(() => [
  { value: 'settings', label: userT('user_settings') },
  { value: 'bind', label: userT('bind_address') },
])

useHead({
  title: () => openSettings.value.title || t('title'),
  meta: [
    { name: 'description', content: openSettings.value.description || t('title') },
  ]
})

const logoClickCount = ref(0)
const logoClick = async () => {
  if (activeNav.value !== 'home') {
    logoClickCount.value = 0
    await router.push(getRouterPathWithLang('/', locale.value))
    return
  }
  if (logoClickCount.value >= 5) {
    logoClickCount.value = 0
    message.info('Change to admin Page')
    await openAdminPortal()
  } else {
    logoClickCount.value++
  }
  if (logoClickCount.value > 0) {
    message.info(`Click ${5 - logoClickCount.value + 1} times to enter the admin page`)
  }
}

watch(
  () => [showUserSystem.value, userJwt.value],
  async ([enabled, token]) => {
    if (enabled && token && !userSettings.value.user_id) {
      await api.getUserSettings(message)
    }
  }
)

onMounted(async () => {
  await api.getOpenSettings(message, notification)
  if (showUserSystem.value && !userSettings.value.user_id) await api.getUserSettings(message)
})
</script>

<template>
  <header class="tw:box-border tw:sticky tw:top-0 tw:z-30 tw:h-(--app-header-height) tw:w-full tw:border-b tw:border-border tw:bg-card/90 tw:backdrop-blur-md">
    <div ref="headerBar" class="header-extra tw:box-border tw:mx-auto tw:flex tw:h-full tw:max-w-7xl tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:sm:px-6">
      <!-- Left: Brand only (no left-side nav menu) -->
      <div class="tw:flex tw:items-center tw:min-w-0">
        <button
          type="button"
          class="tw:flex tw:items-center tw:min-w-0 tw:shrink tw:sm:shrink-0 tw:bg-transparent tw:border-0 tw:p-0 tw:cursor-pointer tw:text-start"
          :title="openSettings.title || t('title')"
          :aria-label="openSettings.title || t('title')"
          @click="logoClick"
        >
          <BrandTitle :showAdminBadge="activeNav === 'admin'" />
        </button>
      </div>

      <!-- Right: Admin (if authorized), Status, Utilities, and User Account Entry -->
      <div class="tw:flex tw:items-center tw:gap-1.5 tw:shrink-0">
        <template v-if="!isMobile">
          <button
            v-if="showAdminPage"
            type="button"
            data-testid="header-admin-button"
            :aria-current="activeNav === 'admin' ? 'page' : undefined"
            :aria-label="t('admin')"
            :title="t('admin')"
            class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:px-2.5 tw:text-xs tw:font-medium tw:transition-colors tw:cursor-pointer"
            :class="activeNav === 'admin'
              ? 'tw:border-brand/30 tw:bg-brand-soft tw:text-brand'
              : 'tw:border-transparent tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground'"
            @click="openAdminPortal"
          >
            <ShieldCheck class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-brand" />
            <span class="utility-label">{{ t('admin') }}</span>
          </button>

          <a
            v-if="openSettings?.statusUrl"
            :href="openSettings.statusUrl"
            :aria-label="t('status')"
            :title="t('status')"
            target="_blank"
            rel="noopener noreferrer"
            class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:gap-1.5 tw:rounded-lg tw:px-2.5 tw:text-xs tw:font-medium tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground tw:transition-colors tw:no-underline"
          >
            <Activity class="tw:h-3.5 tw:w-3.5 tw:text-brand" />
            <span class="utility-label">{{ t('status') }}</span>
          </a>

          <UiSelect
            :model-value="locale"
            :options="languageOptions"
            :aria-label="currentLocaleLabel"
            :title="currentLocaleLabel"
            :trigger-icon="Globe"
            size="sm"
            class="header-locale-dropdown tw:w-auto"
            @update:model-value="changeLocale"
          />

          <UiButton
            variant="ghost"
            size="sm"
            class="tw:gap-1.5 tw:px-2"
            :title="adminT('appearance')"
            :aria-label="adminT('appearance')"
            :aria-current="activeNav === 'appearance' ? 'page' : undefined"
            @click="router.push(getRouterPathWithLang('/appearance', locale))"
          >
            <Palette class="tw:size-4" :class="{ 'tw:text-brand': activeNav === 'appearance' }" />
            <span class="tool-label">{{ adminT('appearance') }}</span>
          </UiButton>
        </template>

        <UiButton
          variant="ghost"
          :size="isMobile ? 'icon-sm' : 'sm'"
          class="tw:gap-1.5 tw:md:px-2"
          data-testid="header-theme-trigger"
          :title="theme.label"
          :aria-label="`${t('theme')}: ${theme.label}`"
          @click="setThemeMode(theme.next)"
        >
          <component :is="theme.icon" class="tw:size-4" />
          <span v-if="!isMobile" class="tool-label">{{ theme.label }}</span>
        </UiButton>

        <template v-if="!isMobile">
          <div v-if="showSupportEntry" class="tw:relative tw:group">
            <button
              type="button"
              data-testid="header-help-button"
              :aria-current="activeNav === 'support' ? 'page' : undefined"
              class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-transparent tw:px-2 tw:text-xs tw:font-medium tw:transition-colors tw:cursor-pointer"
              :class="activeNav === 'support'
                ? 'tw:bg-secondary tw:text-foreground'
                : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground'"
              :aria-label="t('support')"
              @click="openSupportPage"
            >
              <HelpCircle class="tw:h-4 tw:w-4" :class="activeNav === 'support' ? 'tw:text-brand' : ''" />
              <span class="tool-label tw:ms-1.5">{{ t('support') }}</span>
            </button>
            <span
              role="tooltip"
              class="tw:pointer-events-none tw:absolute tw:top-full tw:end-0 tw:mt-1.5 tw:z-50 tw:whitespace-nowrap tw:rounded-md tw:border tw:border-border tw:bg-popover tw:px-2 tw:py-1 tw:text-xs tw:font-medium tw:text-popover-foreground tw:shadow-md tw:opacity-0 tw:transition-opacity tw:duration-150 tw:group-hover:opacity-100 tw:group-focus-within:opacity-100"
            >
              {{ t('aboutAndSupport') }}
            </span>
          </div>

          <a
            v-if="showGithubForCurrentUser"
            href="https://github.com/dreamhunter2333/cloudflare_temp_email"
            :aria-label="version || 'GitHub'"
            :title="version || 'GitHub'"
            target="_blank"
            rel="noopener noreferrer"
            class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-border tw:bg-background/60 tw:px-2.5 tw:text-xs tw:text-muted-foreground tw:hover:text-foreground tw:hover:border-foreground/25 tw:transition-colors tw:no-underline"
          >
            <svg class="tw:h-3.5 tw:w-3.5 tw:shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
            <span class="tool-label">{{ version || 'GitHub' }}</span>
          </a>
        </template>

        <!-- User Account Entry (hidden completely when backend disables user system) -->
        <template v-if="showUserEntry">
          <div v-if="!isMobile" class="tw:mx-0.5 tw:h-4 tw:w-px tw:bg-border" />

          <div v-if="isSignedInUser" ref="userMenuRef" class="tw:relative">
            <button
              type="button"
              data-testid="header-user-menu-trigger"
              :aria-expanded="showUserMenu"
              aria-haspopup="menu"
              :title="userSettings.user_email"
              class="tw:box-border tw:inline-flex tw:h-8 tw:cursor-pointer tw:items-center tw:gap-1.5 tw:rounded-full tw:border tw:border-border tw:bg-background tw:ps-1 tw:pe-2.5 tw:text-xs tw:font-medium tw:text-foreground tw:transition-colors tw:hover:border-brand/40 tw:hover:bg-accent/60"
              @click="showUserMenu = !showUserMenu"
            >
              <span class="tw:grid tw:h-6 tw:w-6 tw:shrink-0 tw:place-items-center tw:rounded-full tw:bg-brand tw:text-[11px] tw:font-bold tw:text-brand-foreground">
                {{ userAvatarInitial }}
              </span>
              <span v-if="!isMobile" class="tw:max-w-[100px] tw:truncate">{{ userDisplayName }}</span>
              <ChevronDown class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-muted-foreground" />
            </button>

            <div
              v-if="showUserMenu"
              role="menu"
              data-testid="header-user-menu"
              class="tw:absolute tw:end-0 tw:top-full tw:z-50 tw:mt-2 tw:w-64 tw:rounded-xl tw:border tw:border-border tw:bg-popover tw:p-1.5 tw:text-popover-foreground tw:shadow-lg"
            >
              <div class="tw:border-b tw:border-border tw:px-2.5 tw:py-2 tw:mb-1">
                <div class="tw:flex tw:items-center tw:justify-between tw:gap-2 tw:mb-0.5">
                  <span class="tw:text-[11px] tw:font-medium tw:text-muted-foreground">{{ t('userCenter') }}</span>
                  <UiBadge v-if="userSettings.user_role?.role" variant="brand">
                    {{ userSettings.user_role.role }}
                  </UiBadge>
                </div>
                <div class="tw:truncate tw:text-xs tw:font-semibold tw:text-foreground" :title="userSettings.user_email">
                  {{ userSettings.user_email }}
                </div>
              </div>

              <button
                type="button"
                role="menuitem"
                data-testid="user-menu-settings"
                class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-2 tw:text-start tw:text-xs tw:font-medium tw:text-foreground tw:transition-colors tw:hover:bg-accent"
                @click="openAccountDrawer('settings')"
              >
                <Settings class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-muted-foreground" />
                <span>{{ userT('user_settings') }}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                data-testid="user-menu-bind"
                class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-2 tw:text-start tw:text-xs tw:font-medium tw:text-foreground tw:transition-colors tw:hover:bg-accent"
                @click="openAccountDrawer('bind')"
              >
                <Link2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-muted-foreground" />
                <span>{{ userT('bind_address') }}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                data-testid="user-menu-mailboxes"
                class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-2 tw:text-start tw:text-xs tw:font-medium tw:text-foreground tw:transition-colors tw:hover:bg-accent"
                @click="openManageMailboxes"
              >
                <Layers class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-muted-foreground" />
                <span>{{ userT('address_management') }}</span>
              </button>

              <button
                v-if="showAdminPage"
                type="button"
                role="menuitem"
                class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-2 tw:text-start tw:text-xs tw:font-medium tw:text-foreground tw:transition-colors tw:hover:bg-accent"
                @click="openAdminPortal"
              >
                <ShieldCheck class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-brand" />
                <span>{{ t('admin') }}</span>
              </button>

              <div class="tw:my-1 tw:h-px tw:bg-border" />

              <button
                type="button"
                role="menuitem"
                data-testid="user-menu-logout"
                class="tw:flex tw:w-full tw:cursor-pointer tw:items-center tw:gap-2.5 tw:rounded-lg tw:border-0 tw:bg-transparent tw:px-2.5 tw:py-2 tw:text-start tw:text-xs tw:font-medium tw:text-destructive tw:transition-colors tw:hover:bg-destructive/10"
                @click="handleSignOut"
              >
                <LogOut class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ adminT('logout') }}</span>
              </button>
            </div>
          </div>

          <UiButton
            v-else
            variant="brand"
            size="sm"
            data-testid="header-user-login-button"
            class="tw:rounded-full tw:px-3"
            @click="openUserLogin"
          >
            <LogIn class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ loginT('login') }}</span>
          </UiButton>
        </template>

        <template v-if="isMobile">
          <button
            type="button"
            class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-2.5 tw:text-xs tw:font-medium tw:text-foreground tw:cursor-pointer"
            @click="showMobileMenu = !showMobileMenu"
          >
            <Menu class="tw:h-4 tw:w-4" />
            <span>{{ t('menu') }}</span>
          </button>
        </template>
      </div>
    </div>

    <!-- User Account Settings & Bind Address Slide-Over Drawer -->
    <Teleport to="body">
      <div
        v-if="showUserAccountDrawer && isSignedInUser"
        class="tw:fixed tw:inset-0 tw:z-50 tw:flex tw:justify-end tw:bg-black/50 tw:backdrop-blur-xs"
        @click="showUserAccountDrawer = false"
      >
        <div
          role="dialog"
          aria-modal="true"
          data-testid="user-account-drawer"
          :aria-label="userT('user_settings')"
          class="tw:box-border tw:flex tw:h-full tw:w-full tw:max-w-[520px] tw:flex-col tw:border-s tw:border-border tw:bg-card tw:shadow-xl"
          @click.stop
        >
          <div class="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:border-b tw:border-border tw:px-5 tw:py-3.5">
            <div class="tw:min-w-0">
              <div class="tw:flex tw:items-center tw:gap-2">
                <h2 class="tw:m-0 tw:text-sm tw:font-semibold tw:text-foreground">{{ t('userCenter') }}</h2>
                <UiBadge v-if="userSettings.user_role?.role" variant="brand">
                  {{ userSettings.user_role.role }}
                </UiBadge>
              </div>
              <p class="tw:m-0 tw:mt-0.5 tw:truncate tw:text-xs tw:text-muted-foreground">{{ userSettings.user_email }}</p>
            </div>
            <button
              type="button"
              :aria-label="uiLabel('close', 'Close')"
              class="tw:inline-flex tw:h-8 tw:w-8 tw:shrink-0 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-lg tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:bg-accent tw:hover:text-foreground"
              @click="showUserAccountDrawer = false"
            >
              <X class="tw:h-4 tw:w-4" />
            </button>
          </div>

          <div class="tw:border-b tw:border-border tw:px-5 tw:py-2.5">
            <UiTabs v-model="userAccountDrawerTab" :items="accountDrawerTabs" />
          </div>

          <div class="tw:flex-1 tw:overflow-y-auto tw:p-5">
            <UserSettingsPage v-if="userAccountDrawerTab === 'settings'" />
            <BindAddress v-else />
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Mobile Fullscreen Navigation Drawer -->
    <n-drawer v-model:show="showMobileMenu" placement="top" style="height: 100dvh;" :block-scroll="true">
      <n-drawer-content closable>
        <template #header>
          <BrandTitle :showAdminBadge="activeNav === 'admin'" />
        </template>
        <div class="tw:flex tw:flex-col tw:gap-1.5">
          <button
            v-for="item in mobileNavItems"
            :key="item.key"
            type="button"
            :aria-current="activeNav === item.key ? 'page' : undefined"
            class="tw:box-border tw:flex tw:items-center tw:gap-2.5 tw:w-full tw:rounded-lg tw:px-3 tw:py-2.5 tw:text-sm tw:font-medium tw:text-start tw:border-0 tw:cursor-pointer tw:transition-colors"
            :class="activeNav === item.key
              ? 'tw:bg-secondary tw:text-foreground'
              : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground'"
            @click="item.onClick"
          >
            <component :is="item.icon" class="tw:h-4 tw:w-4 tw:shrink-0" :class="activeNav === item.key ? 'tw:text-brand' : ''" />
            <span>{{ item.label }}</span>
          </button>

          <button
            v-if="showSupportEntry"
            type="button"
            data-testid="mobile-help-button"
            :aria-current="activeNav === 'support' ? 'page' : undefined"
            class="tw:box-border tw:flex tw:items-center tw:gap-2.5 tw:w-full tw:rounded-lg tw:px-3 tw:py-2.5 tw:text-sm tw:font-medium tw:text-start tw:border-0 tw:cursor-pointer tw:transition-colors"
            :class="activeNav === 'support'
              ? 'tw:bg-secondary tw:text-foreground'
              : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground'"
            @click="openSupportPage"
          >
            <HelpCircle class="tw:h-4 tw:w-4 tw:shrink-0" :class="activeNav === 'support' ? 'tw:text-brand' : ''" />
            <span>{{ t('aboutAndSupport') }}</span>
          </button>

          <a
            v-if="openSettings?.statusUrl"
            :href="openSettings.statusUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="tw:box-border tw:flex tw:items-center tw:justify-between tw:w-full tw:rounded-lg tw:px-3 tw:py-2.5 tw:text-sm tw:font-medium tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground tw:no-underline"
          >
            <span class="tw:flex tw:items-center tw:gap-2.5">
              <Activity class="tw:h-4 tw:w-4 tw:text-brand" />
              {{ t('status') }}
            </span>
            <ExternalLink class="tw:h-3.5 tw:w-3.5 tw:opacity-60" />
          </a>
        </div>

        <div class="tw:mt-5 tw:pt-4 tw:border-t tw:border-border tw:flex tw:flex-col tw:gap-2.5">
          <UiSelect
            :model-value="locale"
            :options="languageOptions"
            :aria-label="currentLocaleLabel"
            :trigger-icon="Globe"
            flip
            class="header-locale-dropdown"
            @update:model-value="changeLocale"
          />

          <a
            v-if="showGithubForCurrentUser"
            href="https://github.com/dreamhunter2333/cloudflare_temp_email"
            target="_blank"
            rel="noopener noreferrer"
            class="tw:box-border tw:flex tw:items-center tw:justify-between tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-3 tw:py-2.5 tw:text-sm tw:text-muted-foreground tw:hover:text-foreground tw:no-underline"
          >
            <span class="tw:flex tw:items-center tw:gap-2">
              <svg class="tw:h-4 tw:w-4 tw:shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              {{ version || 'GitHub' }}
            </span>
            <ExternalLink class="tw:h-3.5 tw:w-3.5 tw:opacity-60" />
          </a>
        </div>
      </n-drawer-content>
    </n-drawer>

    <!-- Global Site Access Password Modal -->
    <n-modal
      v-model:show="showAuth"
      :closable="false"
      :closeOnEsc="false"
      :maskClosable="false"
      preset="card"
      style="width: min(420px, calc(100vw - 32px));"
    >
      <template #header>
        <div class="tw:flex tw:items-center tw:gap-2">
          <span class="tw:flex tw:h-7 tw:w-7 tw:items-center tw:justify-center tw:rounded-lg tw:bg-brand-soft tw:text-brand">
            <Lock class="tw:h-4 tw:w-4" />
          </span>
          <span class="tw:text-base tw:font-semibold">{{ t('accessHeader') }}</span>
        </div>
      </template>
      <p class="tw:text-sm tw:text-muted-foreground tw:mt-0 tw:mb-3">{{ t('accessTip') }}</p>
      <div class="tw:space-y-3">
        <n-input
          v-model:value="auth"
          type="password"
          show-password-on="click"
          @keyup.enter="authFunc"
        />
        <Turnstile ref="turnstileRef" v-if="openSettings.enableGlobalTurnstileCheck" v-model:value="cfToken" />
        <UiButton variant="brand" block :loading="loading" @click="authFunc">
          {{ t('ok') }}
        </UiButton>
      </div>
    </n-modal>
  </header>
</template>

<style scoped>
.header-extra[data-compact] .utility-label,
.header-extra[data-compact] .header-locale-dropdown :deep([role="combobox"] > span),
.header-extra[data-compact]:not([data-compact="utilities"]) .tool-label,
.header-extra[data-compact="brand"] :deep(h3) {
  display: none;
}

header:has(.header-locale-dropdown [aria-expanded="true"]),
header:has([data-testid="header-user-menu"]) {
  z-index: 2000;
}

.header-locale-dropdown :deep([role="listbox"]) {
  max-height: calc(50dvh - 4rem);
}

header .header-locale-dropdown :deep([role="listbox"]) {
  max-height: calc(100dvh - 4rem);
}
</style>
