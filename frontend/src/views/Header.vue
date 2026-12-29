<script setup lang="ts">
import { ref, computed, defineAsyncComponent, h, onMounted } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useHead } from '@unhead/vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Mail, User, ShieldCheck, Sun, Moon, Monitor, Globe, ChevronDown,
  Menu, Activity, ExternalLink, Lock, HelpCircle, Palette
} from '@lucide/vue'

import { useIsMobile } from '../utils/composables'
import { useGlobalState, type ThemeMode } from '../store'
import { api } from '../api'
import { getRouterPathWithLang, hashPassword } from '../utils'
import { DEFAULT_LOCALE, isSupportedLocale, replaceLocaleInFullPath } from '../i18n/utils'
import { getLocaleOptions } from '../i18n/locale-registry'
import Turnstile from '../components/Turnstile.vue'
import BrandTitle from '../components/BrandTitle.vue'
import UiButton from '../components/ui/UiButton.vue'
import UiDialog from '../components/ui/UiDialog.vue'

const Appearance = defineAsyncComponent(() => import('./common/Appearance.vue'))

const message = useMessage()
const notification = useNotification()

const {
  themeMode, setThemeMode, toggleDark, isDark, isTelegram, showAdminPage, showUserSystem,
  showAuth, auth, loading, openSettings, preferredLocale, userSettings, announcement
} = useGlobalState()
const route = useRoute()
const router = useRouter()
const isMobile = useIsMobile()

const showMobileMenu = ref(false)
const showAppearanceDialog = ref(false)
const pendingAppearanceDialog = ref(false)

const openAppearanceFromDrawer = () => {
  pendingAppearanceDialog.value = true
  showMobileMenu.value = false
}

const onMobileMenuAfterLeave = () => {
  if (pendingAppearanceDialog.value) {
    pendingAppearanceDialog.value = false
    showAppearanceDialog.value = true
  }
}
const activeNav = computed(() => {
  if (route.path.includes('user')) return 'user'
  if (route.path.includes('admin')) return 'admin'
  if (route.path.endsWith('/support')) return 'support'
  return 'home'
})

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

const languageOptions = getLocaleOptions().map((opt) => ({
  label: opt.label,
  value: opt.value,
  key: opt.value,
}))

const currentLocaleLabel = computed(() => {
  return languageOptions.find(opt => opt.value === locale.value)?.label || locale.value
})

const { t, locale } = useScopedI18n('views.Header')
const { t: adminT } = useScopedI18n('views.Admin')

const toggleThemeLabel = computed(() => (isDark.value ? t('light') : t('dark')))

const themeOptions = computed(() => [
  {
    key: 'auto',
    label: t('themeAuto'),
    icon: () => h(Monitor, { class: 'tw:h-3.5 tw:w-3.5' }),
  },
  {
    key: 'light',
    label: t('light'),
    icon: () => h(Sun, { class: 'tw:h-3.5 tw:w-3.5' }),
  },
  {
    key: 'dark',
    label: t('dark'),
    icon: () => h(Moon, { class: 'tw:h-3.5 tw:w-3.5' }),
  },
  { type: 'divider', key: 'divider-appearance' },
  {
    key: 'appearance',
    label: adminT('appearance'),
    icon: () => h(Palette, { class: 'tw:h-3.5 tw:w-3.5' }),
  },
])

const currentThemeLabel = computed(() => {
  if (themeMode.value === 'auto') return t('themeAuto')
  return themeMode.value === 'dark' ? t('dark') : t('light')
})

const onSelectThemeMode = (key: string | number) => {
  if (key === 'auto' || key === 'light' || key === 'dark') {
    setThemeMode(key as ThemeMode)
  } else if (key === 'appearance') {
    showAppearanceDialog.value = true
  }
}

const openSupportPage = async () => {
  showMobileMenu.value = false
  await router.push(getRouterPathWithLang('/support', locale.value))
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

const navItems = computed(() => [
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
    key: 'user',
    label: t('userCenter'),
    icon: User,
    show: showUserSystem.value && !isTelegram.value,
    onClick: async () => {
      await router.push(getRouterPathWithLang('/user', locale.value))
      showMobileMenu.value = false
    },
  },
  {
    key: 'admin',
    label: t('admin'),
    icon: ShieldCheck,
    show: showAdminPage.value,
    onClick: async () => {
      loading.value = true
      try {
        await router.push(getRouterPathWithLang('/admin', locale.value))
      } finally {
        loading.value = false
        showMobileMenu.value = false
      }
    },
  },
].filter(item => item.show))

useHead({
  title: () => openSettings.value.title || t('title'),
  meta: [
    { name: 'description', content: openSettings.value.description || t('title') },
  ]
})

const logoClickCount = ref(0)
const logoClick = async () => {
  if (route.path.includes('admin')) {
    logoClickCount.value = 0
    return
  }
  if (logoClickCount.value >= 5) {
    logoClickCount.value = 0
    message.info('Change to admin Page')
    loading.value = true
    try {
      await router.push(getRouterPathWithLang('/admin', locale.value))
    } finally {
      loading.value = false
    }
  } else {
    logoClickCount.value++
  }
  if (logoClickCount.value > 0) {
    message.info(`Click ${5 - logoClickCount.value + 1} times to enter the admin page`)
  }
}

onMounted(async () => {
  await api.getOpenSettings(message, notification)
  if (showUserSystem.value && !userSettings.value.user_id) await api.getUserSettings(message)
})
</script>

<template>
  <header class="tw:box-border tw:sticky tw:top-0 tw:z-30 tw:h-14 tw:w-full tw:border-b tw:border-border tw:bg-card/90 tw:backdrop-blur-md">
    <div class="header-extra tw:box-border tw:mx-auto tw:flex tw:h-full tw:max-w-7xl tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:sm:px-6">
      <!-- Brand + Primary Navigation -->
      <div class="tw:flex tw:items-center tw:gap-3 tw:lg:gap-5 tw:min-w-0 tw:flex-1">
        <button
          type="button"
          class="tw:flex tw:items-center tw:min-w-0 tw:shrink tw:sm:shrink-0 tw:bg-transparent tw:border-0 tw:p-0 tw:cursor-pointer tw:text-start"
          @click="logoClick"
        >
          <BrandTitle :showAdminBadge="activeNav === 'admin'" />
        </button>

        <nav v-if="!isMobile" class="header-primary-nav tw:flex tw:items-center tw:gap-1 tw:min-w-0 tw:overflow-x-auto" aria-label="Primary">
          <button
            v-for="item in navItems"
            :key="item.key"
            type="button"
            :aria-current="activeNav === item.key ? 'page' : undefined"
            class="tw:box-border tw:inline-flex tw:items-center tw:gap-1.5 tw:shrink-0 tw:whitespace-nowrap tw:rounded-lg tw:px-3 tw:py-1.5 tw:text-sm tw:font-medium tw:transition-colors tw:duration-150 tw:cursor-pointer tw:border-0"
            :class="activeNav === item.key
              ? 'tw:bg-secondary tw:text-foreground'
              : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent/70 tw:hover:text-foreground'"
            @click="item.onClick"
          >
            <component
              :is="item.icon"
              class="tw:h-4 tw:w-4 tw:shrink-0"
              :class="activeNav === item.key ? 'tw:text-brand' : 'tw:text-muted-foreground'"
            />
            <span>{{ item.label }}</span>
          </button>
        </nav>
      </div>

      <!-- Right Utility Actions -->
      <div class="tw:flex tw:items-center tw:gap-1.5 tw:shrink-0">
        <template v-if="!isMobile">
          <a
            v-if="openSettings?.statusUrl"
            :href="openSettings.statusUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:gap-1.5 tw:rounded-lg tw:px-2.5 tw:text-xs tw:font-medium tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground tw:transition-colors tw:no-underline"
          >
            <Activity class="tw:h-3.5 tw:w-3.5 tw:text-brand" />
            <span>{{ t('status') }}</span>
          </a>

          <n-dropdown
            :options="languageOptions"
            trigger="click"
            class="header-locale-dropdown"
            @select="changeLocale"
          >
            <button
              type="button"
              class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:gap-1.5 tw:whitespace-nowrap tw:rounded-lg tw:border tw:border-transparent tw:px-2.5 tw:text-xs tw:font-medium tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground tw:transition-colors tw:cursor-pointer tw:bg-transparent"
            >
              <Globe class="tw:h-3.5 tw:w-3.5" />
              <span>{{ currentLocaleLabel }}</span>
              <ChevronDown class="tw:h-3 tw:w-3 tw:opacity-60" />
            </button>
          </n-dropdown>

          <n-dropdown
            :options="themeOptions"
            trigger="click"
            class="header-theme-dropdown"
            @select="onSelectThemeMode"
          >
            <div class="tw:relative tw:group">
              <button
                type="button"
                data-testid="header-theme-trigger"
                class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:gap-1 tw:rounded-lg tw:border tw:border-transparent tw:px-2 tw:text-xs tw:font-medium tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground tw:transition-colors tw:cursor-pointer tw:bg-transparent"
                :aria-label="currentThemeLabel"
              >
                <Monitor v-if="themeMode === 'auto'" class="tw:h-4 tw:w-4" />
                <Moon v-else-if="themeMode === 'dark'" class="tw:h-4 tw:w-4" />
                <Sun v-else class="tw:h-4 tw:w-4" />
              </button>
              <span
                role="tooltip"
                class="tw:pointer-events-none tw:absolute tw:top-full tw:left-1/2 tw:-translate-x-1/2 tw:mt-1.5 tw:z-50 tw:whitespace-nowrap tw:rounded-md tw:border tw:border-border tw:bg-popover tw:px-2 tw:py-1 tw:text-xs tw:font-medium tw:text-popover-foreground tw:shadow-md tw:opacity-0 tw:transition-opacity tw:duration-150 tw:group-hover:opacity-100 tw:group-focus-within:opacity-100"
              >
                {{ currentThemeLabel }}
              </span>
            </div>
          </n-dropdown>

          <div v-if="showSupportEntry" class="tw:relative tw:group">
            <button
              type="button"
              data-testid="header-help-button"
              :aria-current="activeNav === 'support' ? 'page' : undefined"
              class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:justify-center tw:rounded-lg tw:border tw:border-transparent tw:px-2 tw:text-xs tw:font-medium tw:transition-colors tw:cursor-pointer"
              :class="activeNav === 'support'
                ? 'tw:bg-secondary tw:text-foreground'
                : 'tw:bg-transparent tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground'"
              :aria-label="t('aboutAndSupport')"
              @click="openSupportPage"
            >
              <HelpCircle class="tw:h-4 tw:w-4" :class="activeNav === 'support' ? 'tw:text-brand' : ''" />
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
            target="_blank"
            rel="noopener noreferrer"
            class="tw:box-border tw:inline-flex tw:h-8 tw:items-center tw:gap-1.5 tw:rounded-lg tw:border tw:border-border tw:bg-background/60 tw:px-2.5 tw:text-xs tw:text-muted-foreground tw:hover:text-foreground tw:hover:border-foreground/25 tw:transition-colors tw:no-underline"
          >
            <svg class="tw:h-3.5 tw:w-3.5 tw:shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
            <span>{{ version || 'GitHub' }}</span>
          </a>
        </template>

        <template v-else>
          <button
            type="button"
            class="tw:box-border tw:inline-flex tw:h-8 tw:w-8 tw:items-center tw:justify-center tw:rounded-lg tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground tw:transition-colors tw:cursor-pointer tw:border-0 tw:bg-transparent"
            :aria-label="toggleThemeLabel"
            @click="toggleDark()"
          >
            <Sun v-if="isDark" class="tw:h-4 tw:w-4" />
            <Moon v-else class="tw:h-4 tw:w-4" />
          </button>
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

    <!-- Mobile Fullscreen Navigation Drawer -->
    <n-drawer v-model:show="showMobileMenu" placement="top" style="height: 100dvh;" :block-scroll="true" @after-leave="onMobileMenuAfterLeave">
      <n-drawer-content closable>
        <template #header>
          <BrandTitle :showAdminBadge="activeNav === 'admin'" />
        </template>
        <div class="tw:flex tw:flex-col tw:gap-1.5">
          <button
            v-for="item in navItems"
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
          <!-- Inline 3-mode theme selector (Auto / Light / Dark) -->
          <div class="tw:grid tw:grid-cols-3 tw:gap-1 tw:rounded-lg tw:bg-muted tw:p-1">
            <button
              v-for="mode in [
                { key: 'auto', label: t('themeAuto'), icon: Monitor },
                { key: 'light', label: t('light'), icon: Sun },
                { key: 'dark', label: t('dark'), icon: Moon },
              ]"
              :key="mode.key"
              type="button"
              :aria-pressed="themeMode === mode.key"
              class="tw:box-border tw:inline-flex tw:items-center tw:justify-center tw:gap-1 tw:rounded-md tw:py-2 tw:px-1.5 tw:text-xs tw:font-medium tw:border-0 tw:cursor-pointer tw:transition-all"
              :class="themeMode === mode.key
                ? 'tw:bg-card tw:text-foreground tw:shadow-2xs tw:ring-1 tw:ring-border'
                : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground'"
              @click="setThemeMode(mode.key)"
            >
              <component :is="mode.icon" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" :class="themeMode === mode.key ? 'tw:text-brand' : ''" />
              <span class="tw:truncate">{{ mode.label }}</span>
            </button>
          </div>

          <n-dropdown
            :options="languageOptions"
            trigger="click"
            class="header-locale-dropdown"
            @select="changeLocale"
          >
            <button
              type="button"
              class="tw:box-border tw:flex tw:items-center tw:justify-between tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-3 tw:py-2.5 tw:text-sm tw:text-foreground tw:cursor-pointer"
            >
              <span class="tw:flex tw:items-center tw:gap-2 tw:min-w-0">
                <Globe class="tw:h-4 tw:w-4 tw:text-muted-foreground tw:shrink-0" />
                <span class="tw:truncate">{{ currentLocaleLabel }}</span>
              </span>
              <ChevronDown class="tw:h-4 tw:w-4 tw:text-muted-foreground tw:shrink-0" />
            </button>
          </n-dropdown>

          <button
            type="button"
            class="tw:box-border tw:flex tw:items-center tw:justify-between tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-3 tw:py-2.5 tw:text-sm tw:text-muted-foreground tw:hover:text-foreground tw:cursor-pointer"
            @click="openAppearanceFromDrawer"
          >
            <span class="tw:flex tw:items-center tw:gap-2">
              <Palette class="tw:h-4 tw:w-4 tw:shrink-0" />
              {{ adminT('appearance') }}
            </span>
          </button>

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

    <!-- Appearance Dialog -->
    <UiDialog v-model:show="showAppearanceDialog" :title="adminT('appearance')" class="tw:max-w-[760px]">
      <Appearance />
    </UiDialog>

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
.header-primary-nav {
  scrollbar-width: none;
}

.header-primary-nav::-webkit-scrollbar {
  display: none;
}

/* The dropdown's positioning engine measures from the physical left edge. */
:global(html[dir="rtl"] .v-binder-follower-content:has(> .header-locale-dropdown)) {
  left: 0;
}
</style>
