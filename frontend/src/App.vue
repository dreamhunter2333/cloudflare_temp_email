<script setup lang="ts">
import { darkTheme } from 'naive-ui'
import { computed, nextTick, onMounted, watch, watchEffect } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { useGlobalState } from './store'
import { useIsMobile } from './utils/composables'
import Header from './views/Header.vue'
import Footer from './views/Footer.vue'
import { api } from './api'
import { getNaiveLocaleConfig } from './i18n/naive-locale'
import { naiveRtl } from './i18n/naive-rtl'
import { getLocaleDirection } from './i18n/locale-registry'
import { DEFAULT_LOCALE, isSupportedLocale } from './i18n/utils'
import { APP_CONFIG } from './config'
import { getNaiveThemeOverrides } from './theme/naive'
import { resolveThemePalette, applyThemeCssVariables } from './theme/presets'

interface WindowWithAdsbygoogle extends Window {
  adsbygoogle?: Array<Record<string, unknown>>
}

const {
  isDark, loading, useSideMargin, telegramApp, isTelegram,
  lightThemePreset, darkThemePreset,
} = useGlobalState()
const adClient = APP_CONFIG.GOOGLE_AD_CLIENT
const adSlot = APP_CONFIG.GOOGLE_AD_SLOT
const { locale } = useI18n({ useScope: 'global' })
const theme = computed(() => isDark.value ? darkTheme : null)
const localeConfig = computed(() => getNaiveLocaleConfig(isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE))
const direction = computed(() => getLocaleDirection(isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE))
const rtlConfig = computed(() => direction.value === 'rtl' ? naiveRtl : undefined)
const activePalette = computed(() => resolveThemePalette(
  isDark.value,
  lightThemePreset.value,
  darkThemePreset.value,
))
const themeOverrides = computed(() => getNaiveThemeOverrides(
  isDark.value,
  direction.value === 'rtl',
  activePalette.value,
))
const isMobile = useIsMobile()
// Leave room for the centered 420px login card and the 365px notification beside it.
const narrowScreen = useMediaQuery('(max-width: 1199px)')
const showSideMargin = computed(() => !isMobile.value && useSideMargin.value)
const showAd = computed(() => showSideMargin.value && Boolean(adClient && adSlot))

let adScriptPromise: Promise<boolean> | null = null

const ensureAdSenseScript = (): Promise<boolean> => {
  if (adScriptPromise) return adScriptPromise
  const src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adClient}`
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
  if (existing) {
    adScriptPromise = Promise.resolve(true)
    return adScriptPromise
  }
  adScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script')
    script.async = true
    script.crossOrigin = 'anonymous'
    script.src = src
    script.onload = () => resolve(true)
    script.onerror = () => {
      script.remove()
      adScriptPromise = null
      resolve(false)
    }
    document.head.appendChild(script)
  })
  return adScriptPromise
}

const initAdSenseSlots = async () => {
  if (typeof document === 'undefined' || !showAd.value) return
  const loaded = await ensureAdSenseScript()
  if (!loaded) return
  await nextTick()
  if (!showAd.value) return
  const adWindow = window as WindowWithAdsbygoogle
  const uninitializedSlots = document.querySelectorAll<HTMLElement>(
    'ins.adsbygoogle:not([data-adsbygoogle-status]):not([data-ad-pushed])',
  )
  for (const slot of uninitializedSlots) {
    slot.dataset.adPushed = '1'
    ;(adWindow.adsbygoogle = adWindow.adsbygoogle || []).push({})
  }
}

watchEffect(() => {
  if (typeof document === 'undefined') return
  document.documentElement.lang = isSupportedLocale(locale.value) ? locale.value : DEFAULT_LOCALE
  document.documentElement.dir = direction.value
  applyThemeCssVariables(activePalette.value)
})

watch(showAd, (visible) => {
  if (visible) {
    void initAdSenseSlots()
  }
})

onMounted(async () => {
  if (showAd.value) {
    void initAdSenseSlots()
  }

  try {
    await api.getUserSettings()
  } catch (error) {
    console.error(error)
  }

  const token = APP_CONFIG.CF_WEB_ANALY_TOKEN
  const exist = document.querySelector('script[src="https://static.cloudflareinsights.com/beacon.min.js"]') !== null
  if (token && !exist) {
    const script = document.createElement('script')
    script.defer = true
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
    script.dataset.cfBeacon = `{ token: ${token} }`
    document.body.appendChild(script)
  }

  // Check if Telegram Mini App mode is enabled
  const enableTelegram = APP_CONFIG.IS_TELEGRAM
  if (
    (typeof enableTelegram === 'boolean' && enableTelegram === true)
    || (typeof enableTelegram === 'string' && enableTelegram === 'true')
  ) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://telegram.org/js/telegram-web-app.js'
      script.onload = resolve
      script.onerror = reject
      document.body.appendChild(script)
    })
    telegramApp.value = window.Telegram?.WebApp || {}
    isTelegram.value = !!window.Telegram?.WebApp?.initData
  }
})
</script>

<template>
  <n-config-provider
    :locale="localeConfig.locale"
    :date-locale="localeConfig.dateLocale"
    :theme="theme"
    :theme-overrides="themeOverrides"
    :rtl="rtlConfig"
  >
    <n-global-style />
    <n-spin description="loading..." :show="loading">
      <n-notification-provider
        :placement="narrowScreen ? 'bottom' : 'top-right'"
        :container-style="narrowScreen ? 'margin-bottom: env(safe-area-inset-bottom); z-index: 1999;' : 'margin-top: 60px; z-index: 1999;'"
      >
        <n-message-provider container-style="margin-top: 20px;">
          <div class="tw:min-h-screen tw:flex tw:flex-col tw:bg-background tw:text-foreground">
            <Header />

            <div class="tw:flex-1 tw:flex tw:min-w-0">
              <aside v-if="showAd" class="tw:w-44 tw:shrink-0 tw:px-2 tw:pt-4">
                <ins
                  class="adsbygoogle"
                  style="display:block"
                  :data-ad-client="adClient"
                  :data-ad-slot="adSlot"
                  data-ad-format="auto"
                  data-full-width-responsive="true"
                />
              </aside>

              <main
                class="app-main tw:box-border tw:flex-1 tw:min-w-0 tw:flex tw:flex-col tw:pt-3"
                :class="showSideMargin ? 'tw:mx-auto tw:w-full tw:max-w-7xl tw:px-4 tw:sm:px-6' : 'tw:w-full tw:px-2 tw:sm:px-4'"
              >
                <router-view />
              </main>

              <aside v-if="showAd" class="tw:w-44 tw:shrink-0 tw:px-2 tw:pt-4">
                <ins
                  class="adsbygoogle"
                  style="display:block"
                  :data-ad-client="adClient"
                  :data-ad-slot="adSlot"
                  data-ad-format="auto"
                  data-full-width-responsive="true"
                />
              </aside>
            </div>

            <Footer />
          </div>

          <n-back-top />
        </n-message-provider>
      </n-notification-provider>
    </n-spin>
  </n-config-provider>
</template>

<style>
html:lang(ar) body {
  font-family: 'Noto Sans Arabic', system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif;
  line-height: 1.7;
}

.n-switch {
  margin-inline-start: 10px;
  margin-inline-end: 10px;
}

@media (hover: none) and (pointer: coarse) and (max-width: 1024px) {
  :where(input, textarea, select, [contenteditable="true"]) {
    font-size: 16px !important;
  }

  :where(.n-input, .n-input-number, .n-base-selection, .n-input-group-label) {
    --n-font-size: 16px !important;
  }
}
</style>

<style scoped>
.app-main {
  text-align: center;
}
</style>
