import { createRouter, createWebHistory, isNavigationFailure, NavigationFailureType } from 'vue-router'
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
      path: '/login',
      alias: '/:lang/login',
      component: () => import('../views/LoginPage.vue'),
    },
    {
      path: '/user',
      alias: '/:lang/user',
      component: () => import('../views/User.vue'),
    },
    {
      path: '/user/login',
      alias: '/:lang/user/login',
      component: () => import('../views/UserLoginPage.vue'),
    },
    {
      path: '/redeem',
      alias: '/:lang/redeem',
      component: () => import('../views/Redeem.vue'),
    },
    {
      path: '/appearance',
      alias: '/:lang/appearance',
      component: () => import('../views/common/Appearance.vue'),
    },
    {
      path: '/support',
      alias: '/:lang/support',
      component: () => import('../views/Support.vue'),
    },
    {
      path: '/user/oauth2/callback',
      alias: '/:lang/user/oauth2/callback',
      component: () => import('../views/user/UserOauth2Callback.vue'),
    },
    {
      path: '/admin',
      alias: ['/:lang/admin', '/admin/login', '/:lang/admin/login'],
      redirect: to => to.path.replace(/\/admin(?=\/|$)/i, '/admin-portal'),
    },
    {
      path: '/admin-portal',
      alias: '/:lang/admin-portal',
      meta: { wideLayout: true },
      component: () => import('../views/Admin.vue'),
    },
    {
      path: '/admin-portal/login',
      alias: '/:lang/admin-portal/login',
      component: () => import('../views/AdminLoginPage.vue'),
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

const waitForPromiseWithTimeout = async (
  promise: Promise<void>,
  timeoutMs: number,
  locale: SupportedLocale,
): Promise<void> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      promise,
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
let initialLocaleDeadline: number | null = null
const timedOutLocales = new Set<SupportedLocale>()

let pendingPath: string | undefined

router.onError((error, to) => {
  const fullPath = to.fullPath === pendingPath ? pendingPath : undefined
  window.dispatchEvent(new CustomEvent('app:routeError', { detail: { error, fullPath } }))
  console.error(error)
})

router.afterEach((_to, _from, failure) => {
  isInitialNavigation = false
  // Re-selecting the current page cancels navigation without running beforeEach.
  if (!failure || isNavigationFailure(failure, NavigationFailureType.duplicated)) {
    pendingPath = undefined
    window.dispatchEvent(new Event('app:routeReady'))
  }
})

router.beforeEach(async (to, _from, next) => {
  pendingPath = to.fullPath
  window.dispatchEvent(new Event('app:routeStart'))
  const navigationSeq = ++localeNavigationSeq
  const routeLocale = resolveSupportedLocale(to.path.split('/')[1])
  const resolvedLocale = routeLocale || DEFAULT_LOCALE

  let loadedLocale = resolvedLocale
  const localeLoadPromise = ensureLocaleLoaded(resolvedLocale)
  try {
    if (timedOutLocales.has(resolvedLocale)) {
      throw new Error(`Locale "${resolvedLocale}" load is still pending after timeout`)
    }
    if (isInitialNavigation) {
      if (initialLocaleDeadline === null) {
        initialLocaleDeadline = Date.now() + INITIAL_LOCALE_LOAD_TIMEOUT_MS
      }
      const remainingMs = initialLocaleDeadline - Date.now()
      if (remainingMs <= 0) {
        timedOutLocales.add(resolvedLocale)
        void localeLoadPromise.finally(() => {
          timedOutLocales.delete(resolvedLocale)
        }).catch(() => {})
        throw new Error(`Timed out loading locale "${resolvedLocale}"`)
      }
      try {
        await waitForPromiseWithTimeout(localeLoadPromise, remainingMs, resolvedLocale)
      } catch (error) {
        timedOutLocales.add(resolvedLocale)
        void localeLoadPromise.finally(() => {
          timedOutLocales.delete(resolvedLocale)
        }).catch(() => {})
        throw error
      }
    } else {
      await localeLoadPromise
    }
  } catch (error) {
    console.error(`Failed to load locale "${resolvedLocale}":`, error)
    loadedLocale = 'en'
    void localeLoadPromise
      .then(() => {
        const currentRouteLocale = resolveSupportedLocale(router.currentRoute.value.path.split('/')[1]) || DEFAULT_LOCALE
        if (navigationSeq === localeNavigationSeq && currentRouteLocale === resolvedLocale) {
          i18n.global.locale.value = resolvedLocale
        }
      })
      .catch(() => {})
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
