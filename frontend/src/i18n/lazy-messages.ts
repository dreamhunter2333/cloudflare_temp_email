import { MESSAGE_REGISTRY, getMessageSource } from './message-registry'
import type { MessageKey, MessageNamespace } from './message-registry'
import type { SupportedLocale } from './locale-registry'

export type LocaleTree = { [key: string]: string | LocaleTree }
type SourceLocale = Extract<SupportedLocale, 'en' | 'zh'>
type AdditionalLocale = Exclude<SupportedLocale, SourceLocale>

const setNestedValue = (target: LocaleTree, path: string, value: string) => {
  const segments = path.split('.')
  let current: LocaleTree = target

  for (const segment of segments.slice(0, -1)) {
    const existing = current[segment]
    if (typeof existing === 'object' && existing !== null) {
      current = existing
      continue
    }
    const next: LocaleTree = {}
    current[segment] = next
    current = next
  }

  current[segments.at(-1) as string] = value
}

export const buildSourceLocaleMessages = (locale: SourceLocale): LocaleTree => {
  const messages: LocaleTree = {}
  for (const namespace of Object.keys(MESSAGE_REGISTRY) as MessageNamespace[]) {
    const keys = Object.keys(MESSAGE_REGISTRY[namespace]) as MessageKey<typeof namespace>[]
    for (const key of keys) {
      const message = getMessageSource(namespace, key, locale)
      if (message === undefined) continue
      setNestedValue(messages, `${namespace}.${key}`, message)
    }
  }
  return messages
}

const buildFlatLocaleMessages = (source: Record<string, string>): LocaleTree => {
  const messages: LocaleTree = {}
  for (const [key, value] of Object.entries(source)) {
    setNestedValue(messages, key, value)
  }
  return messages
}

const onLocaleLoadError = (error: unknown): never => {
  window.dispatchEvent(new CustomEvent('app:localeFallback', { detail: error }))
  throw error
}

const additionalLocaleLoaders: Record<AdditionalLocale, () => Promise<Record<string, string>>> = {
  es: () => import('./locales/source/es').then((m) => m.esMessages),
  'pt-BR': () => import('./locales/source/ptBR').then((m) => m.ptBRMessages),
  ja: () => import('./locales/source/ja').then((m) => m.jaMessages),
  de: () => import('./locales/source/de').then((m) => m.deMessages),
  ar: async () => {
    const [, m] = await Promise.all([
      Promise.all([
        import('@fontsource/noto-sans-arabic/400.css').catch(onLocaleLoadError),
        import('@fontsource/noto-sans-arabic/700.css').catch(onLocaleLoadError),
      ]).catch((error) => {
        console.error('Failed to load Arabic font styles:', error)
      }),
      import('./locales/source/ar'),
    ])
    return m.arMessages
  },
  fr: () => import('./locales/source/fr').then((m) => m.frMessages),
  ru: () => import('./locales/source/ru').then((m) => m.ruMessages),
  it: () => import('./locales/source/it').then((m) => m.itMessages),
  vi: () => import('./locales/source/vi').then((m) => m.viMessages),
  'zh-Hant': () => import('./locales/source/zhHant').then((m) => m.zhHantMessages),
}

export const BASE_I18N_MESSAGES: Record<string, LocaleTree> = {
  en: buildSourceLocaleMessages('en'),
  zh: buildSourceLocaleMessages('zh'),
}

const loadedLocales = new Set<SupportedLocale>(['en', 'zh'])
const inflightLoads = new Map<SupportedLocale, Promise<void>>()

export async function loadAdditionalLocaleMessages(
  locale: SupportedLocale,
  setLocaleMessage: (locale: SupportedLocale, messages: LocaleTree) => void,
): Promise<void> {
  if (loadedLocales.has(locale)) return
  if (inflightLoads.has(locale)) {
    await inflightLoads.get(locale)
    return
  }

  const loader = additionalLocaleLoaders[locale as AdditionalLocale]
  if (!loader) return

  const task = loader()
    .catch(onLocaleLoadError)
    .then((flat) => {
      setLocaleMessage(locale, buildFlatLocaleMessages(flat))
      loadedLocales.add(locale)
    })
    .finally(() => {
      inflightLoads.delete(locale)
    })

  inflightLoads.set(locale, task)
  await task
}
