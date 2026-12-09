import { readdirSync } from 'node:fs'

const locales = ['en', 'zh', 'ja', 'es', 'pt-BR', 'de', 'ar', 'zh-Hant', 'fr', 'ru', 'it']

export default {
  paths() {
    return locales.flatMap(locale => {
      const folder = new URL(`../../../${locale}/guide/feature/`, import.meta.url)
      return readdirSync(folder).filter(file => file.endsWith('.md')).map(file => ({
        params: { locale, feature: file.slice(0, -3) },
        content: `<!-- @include: @/${locale}/guide/feature/${file} -->`,
      }))
    })
  },
}
