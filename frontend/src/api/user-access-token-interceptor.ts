import {
  AxiosHeaders,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { useGlobalState } from '../store'
import { safeBearerHeader, safeHeaderValue } from '../utils/headers'
import { ErrorCode } from './error-codes'

export interface ResponseInterceptor {
  matches: (path: string, response: AxiosResponse) => boolean
  handle: (response: AxiosResponse) => Promise<AxiosResponse>
}

const { userJwt, userSettings, jwt, clearUserSession, isExpiredUserSession } = useGlobalState()
const mailboxPaths = new Set(['/api/settings', '/api/send_balance', '/api/send_mail'])
const paths = ['/admin/', ...mailboxPaths, '/user_api/bind_address', '/user_api/address/']
const getPathname = (url?: string): string => new URL(url || '', window.location.origin).pathname

const isCurrentSession = ({ headers, url }: InternalAxiosRequestConfig): boolean => {
  if (safeHeaderValue(headers.get('Authorization')) !== safeBearerHeader(jwt.value)) return false
  const token = safeHeaderValue(headers.get('x-user-token'))
  if (token === safeHeaderValue(userJwt.value)) return true
  return !!token && mailboxPaths.has(getPathname(url)) && isExpiredUserSession(token)
}

const matches = (path: string, response: AxiosResponse): boolean => {
  if (!ErrorCode.isUserAccessTokenError(response)) return false
  const pathname = getPathname(path)
  if (!paths.some(prefix => pathname.startsWith(prefix))) return false
  const { config } = response
  if (!isCurrentSession(config)) return false
  if (!safeHeaderValue(config.headers.get('x-user-access-token'))) return false

  const token = safeHeaderValue(config.headers.get('x-user-token'))
  return Boolean(token) || mailboxPaths.has(pathname)
}

async function loadUserSettings(
  token: string,
  client: AxiosInstance,
  headers: AxiosHeaders,
): Promise<void> {
  const response = await client.get('/user_api/settings', { headers })
  if (response.status >= 300) {
    const message = `[${response.status}]: ${response.data?.message || response.data}`
    if (response.status === 401 && !response.data?.code && safeHeaderValue(userJwt.value) === token) {
      clearUserSession()
    }
    throw new Error(message)
  }
  if (safeHeaderValue(userJwt.value) === token) {
    Object.assign(userSettings.value, response.data)
  }
}

export const createUserAccessTokenInterceptor = (client: AxiosInstance): ResponseInterceptor => {
  const pendingRefreshes = new Map<string, Promise<void>>()

  async function refreshUserSettings(token: string, headers: AxiosHeaders): Promise<void> {
    if (pendingRefreshes.has(token)) return await pendingRefreshes.get(token)
    const request = loadUserSettings(token, client, headers)
    pendingRefreshes.set(token, request)
    try {
      await request
    } finally {
      pendingRefreshes.delete(token)
    }
  }

  async function resolveAccessToken(config: InternalAxiosRequestConfig): Promise<string | undefined> {
    const token = safeHeaderValue(config.headers.get('x-user-token'))
    if (!token) return
    const currentToken = safeHeaderValue(userSettings.value.access_token)
    if (currentToken !== safeHeaderValue(config.headers.get('x-user-access-token'))) {
      return currentToken
    }

    try {
      await refreshUserSettings(token, config.headers)
    } catch (error) {
      if (!mailboxPaths.has(getPathname(config.url))) throw error
      return
    }
    return safeHeaderValue(userSettings.value.access_token)
  }

  return {
    matches,
    handle: async ({ config }: AxiosResponse): Promise<AxiosResponse> => {
      const accessToken = await resolveAccessToken(config)
      if (!isCurrentSession(config)) throw new Error('User session changed, please retry')
      const headers = new AxiosHeaders(config.headers)
      headers.delete('x-user-access-token')
      if (!userJwt.value) headers.delete('x-user-token')
      else if (accessToken) headers.set('x-user-access-token', accessToken)
      return await client.request({ ...config, headers })
    },
  }
}
