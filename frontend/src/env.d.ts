/// <reference types="vite/client" />
/// <reference types="naive-ui/volar" />

import type { TelegramWebApp } from './models'

declare global {
  const useMessage: typeof import('naive-ui')['useMessage']
  const useNotification: typeof import('naive-ui')['useNotification']
  const NButton: typeof import('naive-ui')['NButton']
  const NPopconfirm: typeof import('naive-ui')['NPopconfirm']
  const NIcon: typeof import('naive-ui')['NIcon']

  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp
    }
    turnstile?: {
      render: (container: string | HTMLElement, options: Record<string, unknown>) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
      getResponse: (widgetId?: string) => string | undefined
    }
  }

  interface ImportMetaEnv {
    readonly PACKAGE_VERSION?: string
    readonly VITE_API_BASE?: string
    readonly VITE_IS_TELEGRAM?: string
    readonly VITE_PWA_DISABLED?: string
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv
  }
}
