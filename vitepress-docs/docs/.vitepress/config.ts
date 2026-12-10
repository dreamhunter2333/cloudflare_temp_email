import { defineConfig, type HeadConfig } from 'vitepress'
import { zh } from './zh'
import { en } from './en'
import { searchLocales } from './search'
import { ja } from './ja'
import { es } from './es'
import { ptBR } from './pt-BR'
import { de } from './de'
import { ar } from './ar'
import { fr } from './fr'
import { it } from './it'
import { ru } from './ru'
import { zhHant } from './zh-Hant'

const siteUrl = 'https://temp-mail-docs.awsl.uk'
const locales = {
  zh: { label: '简体中文', ...zh },
  en: { label: 'English', ...en },
  ja: { label: '日本語', ...ja },
  es: { label: 'Español', ...es },
  'pt-BR': { label: 'Português (Brasil)', ...ptBR },
  de: { label: 'Deutsch', ...de },
  ar: { label: 'العربية', ...ar },
  'zh-Hant': { label: '繁體中文', ...zhHant },
  fr: { label: 'Français', ...fr },
  ru: { label: 'Русский', ...ru },
  it: { label: 'Italiano', ...it },
}

export default defineConfig({
  title: "Temp Mail Doc",
  description: 'CloudFlare 免费收发临时域名邮箱 | Free temporary domain email on CloudFlare',
  lang: 'zh-CN',
  cleanUrls: true,
  lastUpdated: true,
  locales,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/logo.png' }],
    ['meta', { name: 'theme-color', content: '#5f67ee' }],
    ['meta', { name: 'robots', content: 'index, follow' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Temp Mail' }],
    ['meta', { property: 'og:image', content: 'https://temp-mail-docs.awsl.uk/logo.png' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:image', content: 'https://temp-mail-docs.awsl.uk/logo.png' }],
  ],
  transformPageData(pageData) {
    if (pageData.relativePath.includes('/guide/features/')) {
      return { filePath: pageData.relativePath.replace('/guide/features/', '/guide/feature/') }
    }
  },
  transformHead({ pageData, siteData }) {
    const [lang, ...parts] = pageData.relativePath.replace('/guide/features/', '/guide/feature/').split('/')
    const isRoot = pageData.relativePath === 'index.md'
    if (!isRoot && !(lang in locales)) return []
    const path = parts.join('/').replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
    const canonical = siteUrl + '/' + (isRoot ? 'zh' : lang) + '/' + path
    const title = pageData.title ? pageData.title + ' | ' + siteData.title : siteData.title
    const description = pageData.description || (isRoot && zh.description) || siteData.description
    const alternate = (language: string, href: string): HeadConfig =>
      ['link', { rel: 'alternate', hreflang: language, href }]
    return [
      ['link', { rel: 'canonical', href: canonical }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
      ...(isRoot ? (zh.head ?? []) : []),
      ...Object.entries(locales).map(([key, locale]) => alternate(locale.lang ?? key, siteUrl + '/' + key + '/' + path)),
      alternate('x-default', siteUrl + '/zh/' + path),
    ]
  },
  sitemap: {
    hostname: siteUrl,
    transformItems(items) {
      return items.filter((item) => !item.url.includes('migration') && !item.url.includes('/guide/features/'))
    }
  },
  themeConfig: {
    logo: { src: '/logo.png', width: 24, height: 24 },
    search: { provider: 'local', options: { locales: searchLocales } },
    socialLinks: [
      {
        icon: 'discord',
        link: 'https://discord.gg/dQEwTWhA6Q'
      },
      {
        icon: {
          svg: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 448 512"><path d="M446.7 98.6l-67.6 318.8c-5.1 22.5-18.4 28.1-37.3 17.5l-103-75.9l-49.7 47.8c-5.5 5.5-10.1 10.1-20.7 10.1l7.4-104.9l190.9-172.5c8.3-7.4-1.8-11.5-12.9-4.1L117.8 284L16.2 252.2c-22.1-6.9-22.5-22.1 4.6-32.7L418.2 66.4c18.4-6.9 34.5 4.1 28.5 32.2z" fill="currentColor"></path></svg>'
        },
        link: 'https://t.me/cloudflare_temp_email'
      },
      {
        icon: 'github',
        link: 'https://github.com/dreamhunter2333/cloudflare_temp_email'
      }
    ]
  }
})
