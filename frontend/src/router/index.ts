import { createRouter, createWebHistory } from 'vue-router'
import Index from '../views/Index.vue'
import i18n, { ensureLocaleLoaded } from '../i18n'
import { useGlobalState } from '../store'
import type { SupportedLocale } from '../i18n/locale-registry'
import {
  DEFAULT_LOCALE,
  getBrowserLocales,
  getPreferredLocale,
  replaceLocaleInFullPath,
  resolveSupportedLocale,
} from '../i18n/utils'

const { jwt, preferredLocale } = useGlobalState()

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      alias: '/:lang/',
      component: Index,
    },
    {
      path: '/user',
      alias: '/:lang/user',
      component: () => import('../views/User.vue'),
    },
    {
      path: '/redeem',
      alias: '/:lang/redeem',
      component: () => import('../views/Redeem.vue'),
    },
    {
      path: '/user/oauth2/callback',
      alias: '/:lang/user/oauth2/callback',
      component: () => import('../views/user/UserOauth2Callback.vue'),
    },
    {
      path: '/admin',
      alias: '/:lang/admin',
      component: () => import('../views/Admin.vue'),
    },
    {
      path: '/telegram_mail',
      alias: '/:lang/telegram_mail',
      component: () => import('../views/telegram/Mail.vue'),
    },
    {
      name: 'not-found',
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

const INITIAL_LOCALE_LOAD_TIMEOUT_MS = 3000

const waitForLocaleWithTimeout = async (locale: SupportedLocale, timeoutMs: number): Promise<void> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      ensureLocaleLoaded(locale),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`Timed out loading locale "${locale}"`))
        }, timeoutMs)
      }),
    ])
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

let localeNavigationSeq = 0
let isInitialNavigation = true

router.beforeEach(async (to, _from, next) => {
  const navigationSeq = ++localeNavigationSeq
  const initialNavigation = isInitialNavigation
  isInitialNavigation = false
  const routeLocale = resolveSupportedLocale(to.path.split('/')[1])
  const resolvedLocale = routeLocale || DEFAULT_LOCALE

  let loadedLocale = resolvedLocale
  try {
    if (initialNavigation) {
      await waitForLocaleWithTimeout(resolvedLocale, INITIAL_LOCALE_LOAD_TIMEOUT_MS)
    } else {
      await ensureLocaleLoaded(resolvedLocale)
    }
  } catch (error) {
    console.error(`Failed to load locale "${resolvedLocale}":`, error)
    loadedLocale = 'en'
  }

  if (navigationSeq !== localeNavigationSeq) {
    next(false)
    return
  }

  i18n.global.locale.value = loadedLocale

  if (routeLocale) {
    preferredLocale.value = routeLocale
  } else if (!preferredLocale.value) {
    preferredLocale.value = getPreferredLocale('', getBrowserLocales())
  }

  if (Object.prototype.hasOwnProperty.call(to.query, 'jwt')) {
    const jwtQuery = Array.isArray(to.query.jwt) ? to.query.jwt[0] : to.query.jwt
    if (typeof jwtQuery === 'string') {
      jwt.value = jwtQuery
    }
    const query = { ...to.query }
    delete query.jwt
    next({
      path: to.path,
      query,
      hash: to.hash,
      replace: true,
    })
    return
  }

  if (routeLocale) {
    const canonicalRoutePath = replaceLocaleInFullPath(to.fullPath, routeLocale)
    if (canonicalRoutePath !== to.fullPath) {
      return next(canonicalRoutePath)
    }
  }

  if (routeLocale === DEFAULT_LOCALE) {
    return next(replaceLocaleInFullPath(to.fullPath, DEFAULT_LOCALE))
  }

  next()
})

export default router
