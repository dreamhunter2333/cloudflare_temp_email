import {
  useGlobalState,
  type MailboxSettings,
  type OpenSettings,
  type UserOpenSettings,
  type UserSettings,
} from '../store'
import { h } from 'vue'
import { Megaphone } from '@lucide/vue'
import axios, { type AxiosResponse, type Method } from 'axios'
import type { MessageApiInjection } from 'naive-ui/es/message/src/MessageProvider'
import type { NotificationApiInjection } from 'naive-ui/es/notification/src/NotificationProvider'

import i18n from '../i18n'
import { getFingerprint } from '../utils/fingerprint'
import { safeBearerHeader, safeHeaderValue } from '../utils/headers'
import { sanitizeHtml } from '../utils/sanitize-html'
import { APP_CONFIG } from '../config'
import { createUserAccessTokenInterceptor } from './user-access-token-interceptor'
import { ErrorCode } from './error-codes'

export class UnauthorizedError extends Error {}

export interface ApiFetchOptions {
  method?: Method
  body?: unknown
  timeout?: number
  mailboxJwt?: string
  userJwt?: string
  showLoading?: boolean
  message?: MessageApiInjection
}

interface OpenSettingsResponse extends Partial<Omit<OpenSettings, 'fetched' | 'domains'>> {
  domains?: string[]
  domainLabels?: string[]
}

interface MailboxSettingsResponse extends Omit<MailboxSettings, 'fetched'> {
  new_address_token?: string
}

export interface ProxyMailProcessingResult {
  subject?: string
  text?: string
  html?: string
}

const getResponseErrorMessage = (data: unknown): string => {
  if (typeof data === 'object' && data !== null && 'message' in data) {
    const msg = (data as { message?: unknown }).message
    if (msg !== undefined && msg !== null) return String(msg)
  }
  return String(data)
}

const API_BASE = APP_CONFIG.API_BASE || ''
const {
  loading, auth, jwt, settings, openSettings,
  userOpenSettings, userSettings, clearUserSession, announcement,
  showAuth, adminAuth, showAdminAuth, userJwt, showUserSystem,
} = useGlobalState()

const instance = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  validateStatus: (status) => status >= 200 && status <= 500,
})

const responseInterceptors = [createUserAccessTokenInterceptor(instance)]

const interceptResponse = async (path: string, response: AxiosResponse): Promise<AxiosResponse> => {
  for (const { matches, handle } of responseInterceptors) {
    if (matches(path, response)) return await handle(response)
  }
  return response
}

const apiFetch = async <T = unknown>(path: string, options: ApiFetchOptions = {}): Promise<T> => {
  const showLoading = options.showLoading !== false
  if (showLoading) loading.value = true
  try {
    // Get browser fingerprint for request tracking
    const fingerprint = await getFingerprint()

    // Skip auth headers whose value is empty / "undefined" / contains
    // control chars (otherwise axios throws "Invalid character in header
    // content" before the request is sent — see issue #1000).
    const headers: Record<string, string> = {
      'x-lang': i18n.global.locale.value,
      'x-fingerprint': fingerprint,
      'Content-Type': 'application/json',
    }
    const userTokenHeader = safeHeaderValue(options.userJwt || userJwt.value)
    if (userTokenHeader) headers['x-user-token'] = userTokenHeader
    const userAccessHeader = safeHeaderValue(userSettings.value.access_token)
    if (userAccessHeader) headers['x-user-access-token'] = userAccessHeader
    const customAuthHeader = safeHeaderValue(auth.value)
    if (customAuthHeader) headers['x-custom-auth'] = customAuthHeader
    const adminAuthHeader = safeHeaderValue(adminAuth.value)
    if (adminAuthHeader) headers['x-admin-auth'] = adminAuthHeader
    const authorizationHeader = safeBearerHeader(options.mailboxJwt ?? jwt.value)
    if (authorizationHeader) headers['Authorization'] = authorizationHeader

    const initialResponse = await instance.request({
      url: path,
      method: options.method || 'GET',
      data: options.body || null,
      timeout: options.timeout,
      headers,
    })
    const response = await interceptResponse(path, initialResponse)
    if (ErrorCode.isAdminAuthError(response)) {
      showAdminAuth.value = true
    }
    if (ErrorCode.isSiteAuthError(response)) {
      showAuth.value = true
    }
    if (response.status >= 300) {
      const message = `[${response.status}]: ${getResponseErrorMessage(response.data)}`
      if (response.status === 401 && !response.data?.code) {
        // Binding can also reject the mailbox JWT. Confirm the account independently.
        if (path.startsWith('/user_api/') && path !== '/user_api/settings'
          && userTokenHeader && userTokenHeader === safeHeaderValue(userJwt.value)) {
          await getUserSettings()
        }
        throw new UnauthorizedError(message)
      }
      throw new Error(message)
    }
    return response.data as T
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        `Code ${error.response.status}: ${getResponseErrorMessage(error.response.data)}`,
      )
    }
    throw error
  } finally {
    if (showLoading) loading.value = false
  }
}

const proxyMailProcessing = async (
  mailId: string | number,
  body: Record<string, unknown>,
  signal: AbortSignal,
): Promise<ProxyMailProcessingResult> => {
  const url = new URL(API_BASE.replace(/\/+$/, '') + `/api/mails/${mailId}/custom-model`, window.location.origin)
  const authorization = safeBearerHeader(jwt.value)
  if (window.location.protocol !== 'https:' || url.protocol !== 'https:' || !authorization) {
    throw new Error('Secure mailbox session required')
  }
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: authorization,
    'x-lang': i18n.global.locale.value,
  }
  const password = safeHeaderValue(auth.value)
  if (password) headers['x-custom-auth'] = password
  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    redirect: 'error',
    cache: 'no-store',
    credentials: 'same-origin',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.any([signal, AbortSignal.timeout(120_000)]),
  })
  if (!response.ok) throw new Error('Custom model proxy request failed')
  return response.json() as Promise<ProxyMailProcessingResult>
}

const getOpenSettings = async (
  message: MessageApiInjection,
  notification: NotificationApiInjection,
): Promise<void> => {
  try {
    const res = await api.fetch<OpenSettingsResponse>('/open_api/settings')
    const domains = Array.isArray(res.domains) ? res.domains : []
    const domainLabels = res.domainLabels || []
    if (domains.length < 1) {
      message.error('No domains found, please check your worker settings')
    }
    Object.assign(openSettings.value, {
      ...res,
      title: res.title || '',
      prefix: res.prefix || '',
      minAddressLen: res.minAddressLen || 1,
      maxAddressLen: res.maxAddressLen || 30,
      needAuth: res.needAuth || false,
      defaultDomains: res.defaultDomains || [],
      randomSubdomainDomains: res.randomSubdomainDomains || [],
      domains: domains.map((domain, index) => ({
        label: domainLabels.length > index ? domainLabels[index] : domain,
        value: domain,
      })),
      adminContact: res.adminContact || '',
      disableUserSystem: res.disableUserSystem === true,
      enableUserCreateEmail: res.enableUserCreateEmail || false,
      disableAnonymousUserCreateEmail: res.disableAnonymousUserCreateEmail || false,
      disableCustomAddressName: res.disableCustomAddressName || false,
      enableUserDeleteEmail: res.enableUserDeleteEmail || false,
      enableMailReadStatus: res.enableMailReadStatus === true,
      enableAddressExpiry: res.enableAddressExpiry === true,
      enableAutoReply: res.enableAutoReply || false,
      enableIndexAbout: res.enableIndexAbout || false,
      copyright: res.copyright || openSettings.value.copyright,
      cfTurnstileSiteKey: res.cfTurnstileSiteKey || '',
      enableWebhook: res.enableWebhook || false,
      isS3Enabled: res.isS3Enabled || false,
      showGithubForUser: res.showGithubForUser ?? openSettings.value.showGithubForUser,
      enableAddressPassword: res.enableAddressPassword || false,
      addressPasswordLoginOnly: res.addressPasswordLoginOnly === true,
      enableAgentEmailInfo: res.enableAgentEmailInfo || false,
      enableRedeemCode: res.enableRedeemCode || false,
      redeemCodeUrl: res.redeemCodeUrl || '',
      smtpImapProxyConfig: res.smtpImapProxyConfig || openSettings.value.smtpImapProxyConfig,
      statusUrl: res.statusUrl || '',
      enableGlobalTurnstileCheck: res.enableGlobalTurnstileCheck || false,
    })
    if (openSettings.value.needAuth) {
      showAuth.value = true
    }
    if (
      openSettings.value.announcement
      && !openSettings.value.fetched
      && (openSettings.value.announcement !== announcement.value
        || openSettings.value.alwaysShowAnnouncement)
    ) {
      announcement.value = openSettings.value.announcement
      notification.info({
        avatar: () => h(Megaphone, {
          class: 'tw:box-border tw:size-7 tw:rounded-lg tw:bg-muted tw:p-1.5 tw:text-muted-foreground',
        }),
        content: () =>
          h('div', {
            class: 'tw:max-[768px]:max-h-[min(24dvh,6lh)] tw:min-[768px]:max-[1200px]:max-h-[2lh] tw:max-[1200px]:overflow-auto tw:[&_a]:text-brand',
            tabindex: 0,
            innerHTML: sanitizeHtml(announcement.value),
          }),
      })
    }
  } catch (error) {
    message.error((error as Error).message || 'error')
  } finally {
    openSettings.value.fetched = true
  }
}

const getSettings = async (): Promise<string | void> => {
  const requestJwt = jwt.value
  try {
    if (typeof requestJwt !== 'string' || requestJwt.trim() === '' || requestJwt === 'undefined') {
      return ''
    }
    const res = await apiFetch<MailboxSettingsResponse>('/api/settings')
    if (jwt.value !== requestJwt) return
    if (res.new_address_token) {
      jwt.value = res.new_address_token
    }
    settings.value = {
      address: res.address,
      auto_reply: res.auto_reply,
      enableMailProcessing: res.enableMailProcessing,
      enableCustomMailProcessing: res.enableCustomMailProcessing,
      enableMailProcessingReadFromServer: res.enableMailProcessingReadFromServer,
      fetched: true,
    }
  } finally {
    if (jwt.value === requestJwt) {
      settings.value.fetched = true
    } else if (!settings.value.fetched) {
      await getSettings()
    }
  }
}

const getUserOpenSettings = async (message: MessageApiInjection): Promise<void> => {
  try {
    const res = await api.fetch<Partial<UserOpenSettings>>('/user_api/open_settings')
    Object.assign(userOpenSettings.value, res)
  } catch (error) {
    message.error((error as Error).message || 'fetch settings failed')
  } finally {
    userOpenSettings.value.fetched = true
  }
}

const pendingUserSettings = new Map<string, Promise<void>>()

const loadUserSettings = async (requestJwt: string, message?: MessageApiInjection): Promise<void> => {
  try {
    const res = await api.fetch<Partial<UserSettings>>('/user_api/settings', { userJwt: requestJwt })
    if (userJwt.value !== requestJwt) return
    Object.assign(userSettings.value, res)
    // auto refresh user jwt
    const newToken = res.new_user_token
    if (newToken) {
      try {
        await api.fetch('/user_api/settings', { userJwt: newToken })
        if (userJwt.value !== requestJwt) return
        userJwt.value = newToken
        console.log('User JWT updated successfully')
      } catch (error) {
        console.error('Failed to update user JWT', error)
      }
    }
  } catch (error) {
    if (userJwt.value !== requestJwt) return
    if (error instanceof UnauthorizedError) clearUserSession()
    message?.error((error as Error).message || 'error')
  } finally {
    pendingUserSettings.delete(requestJwt)
    userSettings.value.fetched = true
  }
}

const getUserSettings = async (message?: MessageApiInjection): Promise<void> => {
  if (!openSettings.value.fetched) return
  const token = userJwt.value
  if (!showUserSystem.value || !token) {
    userSettings.value.fetched = true
    return
  }
  const pending = pendingUserSettings.get(token)
  if (pending) return pending
  const request = loadUserSettings(token, message)
  pendingUserSettings.set(token, request)
  return request
}

const adminShowAddressCredential = async (id: number | string): Promise<string> => {
  const { jwt: addressCredential } = await apiFetch<{ jwt: string }>(`/admin/show_password/${id}`)
  return addressCredential
}

const adminDeleteAddress = async (id: number | string): Promise<void> => {
  await apiFetch(`/admin/delete_address/${id}`, {
    method: 'DELETE',
  })
}

const bindUserAddress = async (): Promise<void> => {
  if (!userJwt.value) return
  await apiFetch('/user_api/bind_address', {
    method: 'POST',
  })
}

export const api = {
  fetch: apiFetch,
  proxyMailProcessing,
  getSettings,
  getOpenSettings,
  getUserOpenSettings,
  getUserSettings,
  adminShowAddressCredential,
  adminDeleteAddress,
  bindUserAddress,
}
