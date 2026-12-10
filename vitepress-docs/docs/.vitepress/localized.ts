import type { DefaultTheme, LocaleSpecificConfig } from 'vitepress'
import { en } from './en'

type LocalizedTheme = Pick<DefaultTheme.Config, 'langMenuLabel' | 'returnToTopLabel' | 'sidebarMenuLabel' | 'darkModeSwitchLabel' | 'lightModeSwitchTitle' | 'darkModeSwitchTitle'>

export function localizedDocs(locale: string, config: LocaleSpecificConfig, theme: LocalizedTheme, labels: Record<string, string>) {
    const localLink = (link?: string) => link?.replace(/^\/en\//, `/${locale}/`)
    const localText = (text: string) => labels[text] || text
    const localActiveMatch = (match?: string) => match?.replace('/en/', `/${locale}/`)
    const localNavLink = (entry: DefaultTheme.NavItemWithLink): DefaultTheme.NavItemWithLink => {
        const link = entry.text === 'CHANGELOG'
            ? entry.link.replace('CHANGELOG.md', `docs/changelog/CHANGELOG.${locale.toUpperCase()}.md`)
            : localLink(entry.link)!
        return { ...entry, text: localText(entry.text), link, activeMatch: localActiveMatch(entry.activeMatch) }
    }
    const localNav = (entry: DefaultTheme.NavItem): DefaultTheme.NavItem => {
        if ('component' in entry) return entry
        if ('link' in entry) return localNavLink(entry)
        return {
            ...entry,
            text: entry.text && localText(entry.text),
            activeMatch: localActiveMatch(entry.activeMatch),
            items: entry.items.map(item => {
                if ('component' in item) return item
                if ('link' in item) return localNavLink(item)
                return { ...item, text: item.text && localText(item.text), items: item.items.map(localNavLink) }
            }),
        }
    }
    const localSidebar = (item: DefaultTheme.SidebarItem): DefaultTheme.SidebarItem => ({
        ...item,
        text: item.text && localText(item.text),
        base: localLink(item.base),
        link: localLink(item.link),
        items: item.items?.map(localSidebar),
    })
    const guide = `/${locale}/guide/`
    const enSidebar = en.themeConfig!.sidebar as DefaultTheme.SidebarMulti
    const guides = enSidebar['/en/guide/'] as { items: DefaultTheme.SidebarItem[] }
    const features = enSidebar['/en/guide/features/'] as DefaultTheme.SidebarItem[]
    return {
        ...config,
        themeConfig: {
            ...theme,
            nav: en.themeConfig!.nav!.map(localNav),
            sidebar: {
                [guide]: { base: guide, items: guides.items.map(localSidebar) },
                [`${guide}features/`]: features.map(localSidebar),
            },
            editLink: { ...en.themeConfig!.editLink!, text: labels['Edit this page on GitHub'] },
            footer: { ...en.themeConfig!.footer, message: labels['Based on MIT license'] },
            docFooter: { prev: labels.Previous, next: labels.Next },
            outline: { level: 'deep' as const, label: labels['On this page'] },
            lastUpdated: { ...en.themeConfig!.lastUpdated, text: labels['Last updated'] },
        },
    }
}
