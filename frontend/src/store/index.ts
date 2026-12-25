import { computed, ref, watch } from 'vue'
import {
  createGlobalState,
  useStorage,
  useColorMode,
  useLocalStorage,
  useSessionStorage,
} from '@vueuse/core'
import type { TelegramWebApp } from '../models'
import type { CustomThemeOverrides } from '../theme/presets'

export type ThemeMode = 'auto' | 'light' | 'dark'

export interface DomainOption {
  label: string
  value: string
}

export interface SmtpImapEndpointConfig {
  host: string
  port: number
  starttls: boolean
}

export interface OpenSettings {
  fetched: boolean
  title: string
  description?: string
  announcement: string
  alwaysShowAnnouncement: boolean
  prefix: string
  addressRegex: string
  minAddressLen?: number
  maxAddressLen?: number
  needAuth: boolean
  adminContact: string
  disableUserSystem: boolean
  enableUserCreateEmail: boolean
  disableAnonymousUserCreateEmail: boolean
  disableCustomAddressName: boolean
  enableUserDeleteEmail: boolean
  enableMailReadStatus: boolean
  enableAddressExpiry: boolean
  enableAutoReply: boolean
  enableIndexAbout: boolean
  defaultDomains: string[]
  randomSubdomainDomains: string[]
  domainLabels?: string[]
  domains: DomainOption[]
  copyright: string
  cfTurnstileSiteKey: string
  webPushPublicKey?: string
  enableWebhook: boolean
  isS3Enabled: boolean
  enableSendMail: boolean
  version?: string
  showGithub: boolean
  showGithubForUser: boolean
  disableAdminPasswordCheck: boolean
  enableAddressPassword: boolean
  addressPasswordLoginOnly: boolean
  enableAgentEmailInfo: boolean
  enableRedeemCode: boolean
  redeemCodeUrl: string
  smtpImapProxyConfig: {
    smtp: SmtpImapEndpointConfig
    imap: SmtpImapEndpointConfig
  }
  statusUrl: string
  enableGlobalTurnstileCheck: boolean
}

export interface MailboxSettings {
  fetched: boolean
  enableMailProcessing: boolean
  enableCustomMailProcessing: boolean
  enableMailProcessingReadFromServer: boolean
  address: string
  auto_reply?: {
    subject: string
    message: string
    enabled: boolean
    source_prefix: string
    name: string
  }
}

export interface SendMailModel {
  fromName: string
  toName: string
  toMail: string
  subject: string
  contentType: string
  content: string
}

export interface Oauth2ClientPublic {
  clientID: string
  name: string
  icon?: string
}

export interface UserOpenSettings {
  fetched: boolean
  enable: boolean
  enableMailVerify: boolean
  oauth2ClientIDs: Oauth2ClientPublic[]
}

export interface UserRoleInfo {
  domains: string[] | undefined | null
  role: string
  prefix: string | undefined | null
}

export interface UserSettings {
  fetched: boolean
  user_email: string
  user_id: number
  is_admin: boolean
  access_token: string | null
  new_user_token: string | null
  user_role: UserRoleInfo | null
}

export const useGlobalState = createGlobalState(() => {
  const colorMode = useColorMode({
    emitAuto: true,
    initialValue: 'auto',
    storageKey: 'vueuse-color-scheme',
  })
  const themeMode = colorMode.store
  const isDark = computed(() => colorMode.state.value === 'dark')
  const setThemeMode = (mode: string) => {
    if (mode === 'auto' || mode === 'light' || mode === 'dark') {
      colorMode.store.value = mode
    }
  }
  const toggleDark = (val?: boolean) => {
    if (typeof val === 'boolean') {
      colorMode.store.value = val ? 'dark' : 'light'
      return
    }
    const order: ThemeMode[] = ['auto', 'light', 'dark']
    const idx = order.indexOf(colorMode.store.value as ThemeMode)
    colorMode.store.value = order[(idx + 1) % order.length]
  }
  const lightThemePreset = useLocalStorage<string>('lightThemePreset', 'emerald-light')
  const darkThemePreset = useLocalStorage<string>('darkThemePreset', 'emerald-dark')
  const customLightTheme = useLocalStorage<CustomThemeOverrides>('customLightTheme', {})
  const customDarkTheme = useLocalStorage<CustomThemeOverrides>('customDarkTheme', {})
  const loading = ref(false)
  const announcement = useLocalStorage('announcement', '')
  const useSimpleIndex = useLocalStorage('useSimpleIndex', false)
  const openSettings = ref<OpenSettings>({
    fetched: false,
    title: '',
    announcement: '',
    alwaysShowAnnouncement: false,
    prefix: '',
    addressRegex: '',
    needAuth: false,
    adminContact: '',
    disableUserSystem: false,
    enableUserCreateEmail: false,
    disableAnonymousUserCreateEmail: false,
    disableCustomAddressName: false,
    enableUserDeleteEmail: false,
    enableMailReadStatus: false,
    enableAddressExpiry: false,
    enableAutoReply: false,
    enableIndexAbout: false,
    defaultDomains: [],
    randomSubdomainDomains: [],
    domains: [],
    copyright: 'Dream Hunter',
    cfTurnstileSiteKey: '',
    enableWebhook: false,
    isS3Enabled: false,
    enableSendMail: false,
    showGithub: true,
    showGithubForUser: true,
    disableAdminPasswordCheck: false,
    enableAddressPassword: false,
    addressPasswordLoginOnly: false,
    enableAgentEmailInfo: false,
    enableRedeemCode: false,
    redeemCodeUrl: '',
    smtpImapProxyConfig: {
      smtp: {
        host: '',
        port: 8025,
        starttls: false,
      },
      imap: {
        host: '',
        port: 11143,
        starttls: false,
      },
    },
    statusUrl: '',
    enableGlobalTurnstileCheck: false,
  })
  const settings = ref<MailboxSettings>({
    fetched: false,
    enableMailProcessing: false,
    enableCustomMailProcessing: false,
    enableMailProcessingReadFromServer: false,
    address: '',
    auto_reply: {
      subject: '',
      message: '',
      enabled: false,
      source_prefix: '',
      name: '',
    },
  })
  const sendMailModel = useSessionStorage<SendMailModel>('sendMailModel', {
    fromName: '',
    toName: '',
    toMail: '',
    subject: '',
    contentType: 'text',
    content: '',
  })
  const showAuth = ref(false)
  const showAddressCredential = ref(false)
  const showAdminAuth = ref(false)
  const auth = useStorage('auth', '')
  const adminAuth = useStorage('adminAuth', '')
  const jwt = useStorage('jwt', '')
  const addressPassword = useSessionStorage('addressPassword', '')
  const adminTab = useSessionStorage('adminTab', 'account')
  const adminMailTabAddress = ref('')
  const adminSendBoxTabAddress = ref('')
  const mailboxSplitSize = useStorage('mailboxSplitSize', 0.25)
  const mailListView = useStorage('mailListView', false)
  const inboxShowTotal = useStorage('inboxShowTotal', false)
  const mailListPreviewLineClamp = useStorage('mailListPreviewLineClamp', 1)
  const useIframeShowMail = useStorage('useIframeShowMail', false)
  const preferShowTextMail = useStorage('preferShowTextMail', false)
  const mailTranslationLanguage = useStorage('mailTranslationLanguage', '')
  const userJwt = useStorage('userJwt', '')
  const preferredLocale = useStorage('preferredLocale', '')
  const userTab = useSessionStorage('userTab', 'address_management')
  const indexTab = useSessionStorage('indexTab', 'mailbox')
  const globalTabplacement = useStorage<'top' | 'left' | 'right' | 'bottom'>('globalTabplacement', 'top')
  const useSideMargin = useStorage('useSideMargin', true)
  const useUTCDate = useStorage('useUTCDate', false)
  const autoLoadRemoteImages = useStorage('autoLoadRemoteImages', true)
  const autoRefresh = useStorage('autoRefresh', false)
  const configAutoRefreshInterval = useStorage('configAutoRefreshInterval', 60)
  const userOpenSettings = ref<UserOpenSettings>({
    fetched: false,
    enable: false,
    enableMailVerify: false,
    oauth2ClientIDs: [],
  })
  const initialUserSettings: UserSettings = {
    fetched: false,
    user_email: '',
    user_id: 0,
    is_admin: false,
    access_token: null,
    new_user_token: null,
    user_role: null,
  }
  const userSettings = ref({ ...initialUserSettings })
  let expiredUserToken = ''
  watch(userJwt, token => {
    if (token) expiredUserToken = ''
  }, { flush: 'sync' })
  const isExpiredUserSession = (token: string) => !userJwt.value && token === expiredUserToken
  const clearUserSession = () => {
    expiredUserToken = userJwt.value
    userJwt.value = ''
    userSettings.value = { ...initialUserSettings, fetched: true }
  }
  const showUserSystem = computed(
    () => openSettings.value.fetched && !openSettings.value.disableUserSystem,
  )
  const showUserMailboxes = computed(() => showUserSystem.value && !!userJwt.value)
  const showAdminPage = computed(
    () =>
      !!adminAuth.value
      || userSettings.value.is_admin
      || openSettings.value.disableAdminPasswordCheck,
  )
  const telegramApp = ref<TelegramWebApp>(window.Telegram?.WebApp || {})
  const isTelegram = ref(!!window.Telegram?.WebApp?.initData)
  const _oauth2StateSession = useSessionStorage('userOauth2SessionState', '')
  const _oauth2StateFallback = useStorage('userOauth2SessionState_fb', '')
  const userOauth2SessionState = computed({
    get: () => _oauth2StateSession.value || _oauth2StateFallback.value,
    set: (v: string) => {
      _oauth2StateSession.value = v
      _oauth2StateFallback.value = v
    },
  })
  const _oauth2ClientIDSession = useSessionStorage('userOauth2SessionClientID', '')
  const _oauth2ClientIDFallback = useStorage('userOauth2SessionClientID_fb', '')
  const userOauth2SessionClientID = computed({
    get: () => _oauth2ClientIDSession.value || _oauth2ClientIDFallback.value,
    set: (v: string) => {
      _oauth2ClientIDSession.value = v
      _oauth2ClientIDFallback.value = v
    },
  })
  const browserFingerprint = ref('')

  return {
    themeMode,
    setThemeMode,
    isDark,
    toggleDark,
    lightThemePreset,
    darkThemePreset,
    customLightTheme,
    customDarkTheme,
    loading,
    settings,
    sendMailModel,
    announcement,
    openSettings,
    showAuth,
    showAddressCredential,
    auth,
    jwt,
    adminAuth,
    showAdminAuth,
    adminTab,
    adminMailTabAddress,
    adminSendBoxTabAddress,
    mailboxSplitSize,
    mailListView,
    inboxShowTotal,
    mailListPreviewLineClamp,
    useIframeShowMail,
    preferShowTextMail,
    mailTranslationLanguage,
    userJwt,
    preferredLocale,
    userTab,
    indexTab,
    userOpenSettings,
    userSettings,
    clearUserSession,
    isExpiredUserSession,
    globalTabplacement,
    useSideMargin,
    useUTCDate,
    autoLoadRemoteImages,
    autoRefresh,
    configAutoRefreshInterval,
    telegramApp,
    isTelegram,
    showAdminPage,
    showUserSystem,
    showUserMailboxes,
    userOauth2SessionState,
    userOauth2SessionClientID,
    useSimpleIndex,
    addressPassword,
    browserFingerprint,
  }
})
