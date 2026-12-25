import {
  arDZ,
  dateArDZ,
  dateDeDE,
  dateEnUS,
  dateEsAR,
  dateFrFR,
  dateItIT,
  dateJaJP,
  datePtBR,
  dateRuRU,
  dateViVN,
  dateZhCN,
  dateZhTW,
  deDE,
  enUS,
  esAR,
  frFR,
  itIT,
  jaJP,
  ptBR,
  ruRU,
  viVN,
  zhCN,
  zhTW,
} from 'naive-ui'

import type { NDateLocale, NLocale } from 'naive-ui'

type NaiveLocaleConfig = {
  locale: NLocale
  dateLocale: NDateLocale
}

type LocaleRegistryEntry = {
  locale: string
  label: string
  browserMatches: string[]
  naive: NaiveLocaleConfig
  turnstileLocale: string
  dir?: 'rtl' | 'ltr'
}

export const LOCALE_REGISTRY = [
  {
    locale: 'zh-Hant',
    label: '繁體中文',
    browserMatches: ['zh-hant', 'zh-tw', 'zh-hk', 'zh-mo'],
    naive: { locale: zhTW, dateLocale: dateZhTW },
    turnstileLocale: 'zh-tw',
  },
  {
    locale: 'zh',
    label: '简体中文',
    browserMatches: ['zh'],
    naive: { locale: zhCN, dateLocale: dateZhCN },
    turnstileLocale: 'zh-CN',
  },
  {
    locale: 'en',
    label: 'English',
    browserMatches: ['en'],
    naive: { locale: enUS, dateLocale: dateEnUS },
    turnstileLocale: 'en',
  },
  {
    locale: 'es',
    label: 'Español',
    browserMatches: ['es'],
    naive: { locale: esAR, dateLocale: dateEsAR },
    turnstileLocale: 'es',
  },
  {
    locale: 'pt-BR',
    label: 'Português (Brasil)',
    browserMatches: ['pt'],
    naive: { locale: ptBR, dateLocale: datePtBR },
    turnstileLocale: 'pt-BR',
  },
  {
    locale: 'ja',
    label: '日本語',
    browserMatches: ['ja'],
    naive: { locale: jaJP, dateLocale: dateJaJP },
    turnstileLocale: 'ja',
  },
  {
    locale: 'de',
    label: 'Deutsch',
    browserMatches: ['de'],
    naive: { locale: deDE, dateLocale: dateDeDE },
    turnstileLocale: 'de',
  },
  {
    locale: 'ar',
    label: 'العربية',
    browserMatches: ['ar'],
    naive: { locale: arDZ, dateLocale: dateArDZ },
    turnstileLocale: 'ar',
    dir: 'rtl',
  },
  {
    locale: 'fr',
    label: 'Français',
    browserMatches: ['fr'],
    naive: { locale: frFR, dateLocale: dateFrFR },
    turnstileLocale: 'fr',
  },
  {
    locale: 'ru',
    label: 'Русский',
    browserMatches: ['ru'],
    naive: { locale: ruRU, dateLocale: dateRuRU },
    turnstileLocale: 'ru',
  },
  {
    locale: 'it',
    label: 'Italiano',
    browserMatches: ['it'],
    naive: { locale: itIT, dateLocale: dateItIT },
    turnstileLocale: 'it',
  },
  {
    locale: 'vi',
    label: 'Tiếng Việt',
    browserMatches: ['vi'],
    naive: { locale: viVN, dateLocale: dateViVN },
    turnstileLocale: 'vi',
  },
] as const satisfies readonly LocaleRegistryEntry[]

export type SupportedLocale = (typeof LOCALE_REGISTRY)[number]['locale']

export const SUPPORTED_LOCALES = LOCALE_REGISTRY.map(({ locale }) => locale) as SupportedLocale[]

const localeRegistryMap = Object.fromEntries(
  LOCALE_REGISTRY.map((entry) => [entry.locale, entry]),
) as Record<SupportedLocale, (typeof LOCALE_REGISTRY)[number]>

export const getLocaleRegistryEntry = (locale: SupportedLocale) => {
  return localeRegistryMap[locale]
}

export const getLocaleLabel = (locale: SupportedLocale) => {
  return getLocaleRegistryEntry(locale).label
}

export const getLocaleOptions = () => {
  const { zh, en, ...otherLocales } = localeRegistryMap
  return [zh, en, ...Object.values(otherLocales)].map(({ locale, label }) => ({
    label,
    value: locale,
    key: locale,
  }))
}

export const getNaiveLocaleConfig = (locale: SupportedLocale) => {
  return getLocaleRegistryEntry(locale).naive
}

export const getLocaleDirection = (locale: SupportedLocale): 'rtl' | 'ltr' => {
  const entry = getLocaleRegistryEntry(locale)
  return 'dir' in entry ? entry.dir : 'ltr'
}

export const getTurnstileLocale = (locale: SupportedLocale) => {
  return getLocaleRegistryEntry(locale).turnstileLocale
}

