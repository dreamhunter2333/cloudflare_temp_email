import { defineConfig, type DefaultTheme } from 'vitepress'
import { version } from '../../package.json'

export const de = defineConfig({
    title: "Dokumentation für temporäre E-Mails",
    lang: 'de',
    description: 'Kostenloser vorübergehender Domain-E-Mail-Service mit CloudFlare Workers, mit Mehr-Domain-Funktionen, Anhänge, Telegram-Bot, Webhook und SMTP/IMAP-Unterstützung',

    head: [
        ['meta', { property: 'og:locale', content: 'de_DE' }],
        ['meta', { property: 'og:description', content: "Kostenloser vorübergehender Domain-E-Mail-Service mit CloudFlare Workers, mit Mehr-Domain-Funktionen, Anhänge, Telegram-Bot, Webhook und SMTP/IMAP-Unterstützung" }],
    ],

    themeConfig: {
        nav: nav(),

        sidebar: {
            '/de/guide/': { base: '/de/guide/', items: sidebarGuide() },
            '/de/guide/features/': sidebarFeatures('/de/guide/features/'),
        },

        editLink: {
            pattern: 'https://github.com/dreamhunter2333/cloudflare_temp_email/edit/main/vitepress-docs/docs/:path',
            text: "Diese Seite auf GitHub bearbeiten"
        },

        footer: {
            message: 'Basierend auf der MIT-Lizenz',
            copyright: `Copyright © 2023-${new Date().getFullYear()} Dream Hunter`
        },

        docFooter: {
            prev: 'Vorherige Seite',
            next: 'Nächstes'
        },

        outline: {
            level: 'deep',
            label: 'Auf dieser Seite'
        },

        lastUpdated: {
            text: "Zuletzt aktualisiert",
            formatOptions: {
                dateStyle: 'short',
                timeStyle: 'medium'
            }
        },

        langMenuLabel: 'Sprache',
        returnToTopLabel: 'Nach oben',
        sidebarMenuLabel: 'Menü',
        darkModeSwitchLabel: 'Thema',
        lightModeSwitchTitle: 'In Lichtmodus wechseln',
        darkModeSwitchTitle: 'In den Dunkelmodus wechseln'
    }
})

function nav(): DefaultTheme.NavItem[] {
    return [
        {
            text: "Startseite",
            link: '/de/',
        },
        {
            text: "Anleitung",
            link: '/de/guide/quick-start',
            activeMatch: '^/de/guide/(?!features/)'
        },
        {
            text: "Funktionsübersicht",
            link: '/de/guide/features/overview',
            activeMatch: '^/de/guide/features/'
        },
        {
            text: "Dienststatus",
            link: '/de/status',
        },
        {
            text: "Referenz",
            link: '/de/reference',
        },
        {
            text: process.env.TAG_NAME || `v${version}`,
            items: [
                {
                    text: "Änderungsprotokoll",
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/docs/changelog/CHANGELOG.DE.md'
                },
                {
                    text: "Mitwirken",
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email'
                }
            ]
        }
    ]
}

function sidebarGuide(): DefaultTheme.SidebarItem[] {
    return [
        {
            text: "Einführung",
            collapsed: false,
            items: [
                { text: "Was ist eine temporäre E-Mail-Adresse?", link: 'what-is-temp-mail' },
                { text: "GitHub-Sterne im Zeitverlauf", link: 'star-history' },
                { text: "Schnellstart", link: 'quick-start' },
                { text: "Anmeldung und Zugangsdaten", link: 'login' },
            ]
        },
        {
            text: "Bereitstellung per CLI",
            collapsed: false,
            items: [
                { text: "CLI vorbereiten", link: 'cli/pre-requisite' },
                { text: "D1-Datenbank", link: 'cli/d1' },
                { text: "Backend auf Cloudflare Workers", link: 'cli/worker' },
                { text: "E-Mail-Routing einrichten", link: 'email-routing.md' },
                { text: "Frontend auf Cloudflare Pages", link: 'cli/pages' },
                { text: "E-Mail-Versand einrichten", link: 'config-send-mail' },
            ]
        },
        {
            text: "Bereitstellung im Dashboard",
            collapsed: false,
            items: [
                { text: "D1-Datenbank", link: 'ui/d1' },
                { text: "Backend auf Cloudflare Workers", link: 'ui/worker' },
                { text: "E-Mail-Routing einrichten", link: 'email-routing.md' },
                { text: "Frontend auf Cloudflare Pages", link: 'ui/pages' },
                { text: "E-Mail-Versand einrichten", link: 'config-send-mail' },
            ]
        },
        {
            text: "Bereitstellung mit GitHub Actions",
            collapsed: false,
            items: [
                { text: "GitHub Actions vorbereiten", link: 'actions/pre-requisite' },
                { text: "D1-Datenbank", link: 'actions/d1' },
                { text: "GitHub Actions einrichten", link: 'actions/github-action' },
                { text: "E-Mail-Routing einrichten", link: 'email-routing.md' },
                { text: "E-Mail-Versand einrichten", link: 'config-send-mail' },
                { text: "Automatische Updates einrichten", link: 'actions/auto-update' },
            ]
        },
        {
            text: "Grundeinstellungen",
            collapsed: false,
            items: [
                { text: "Worker-Umgebungsvariablen", link: 'worker-vars' },
                { text: "Frontend-Variablen", link: 'frontend-vars' },
                { text: "E-Mail-Versand einrichten", link: 'config-send-mail' },
            ]
        },
        {
            text: "Hilfe",
            collapsed: false,
            items: [
                { text: "Häufige Fragen", link: 'common-issues' },
            ]
        },
        ...sidebarFeatures('/de/guide/feature/'),
        {
            text: "Extras",
            collapsed: false,
            items: [
                { text: "Miuix-Frontend der Community", link: 'miuix_frontend' },
            ]
        },
        { text: "Referenz", base: "/de/", link: 'reference' }
    ]
}

function sidebarFeatures(base: string): DefaultTheme.SidebarItem[] {
    return [
        {
            text: "Funktionsübersicht",
            base,
            collapsed: false,
            items: [
                { text: "Funktionsübersicht", link: 'overview' },
                { text: "Postfach verwenden", link: 'mailbox' },
                { text: "E-Mail-Adressen", link: 'addresses' },
                { text: "Benutzerkonten", link: 'accounts' },
                { text: "Anbindungen und Integrationen", link: 'connections' },
            ]
        },
        {
            text: "Erweiterte Funktionen",
            base,
            collapsed: false,
            items: [
                { text: "KI-gestützte E-Mail-Erkennung", link: 'ai-extract' },
                { text: "Postfächer auf Subdomains", link: 'subdomain' },
                { text: "Anhänge in S3 speichern", link: 's3-attachment' },
                { text: "WASM-Mailparser einrichten", link: 'mail_parser_wasm_worker' },
                { text: "Mit weiteren Workern erweitern", link: 'another-worker-enhanced' },
                { text: "Einlösecodes einrichten", link: 'redeem-code' },
                { text: "Google Ads einrichten", link: 'google-ads.md' },
            ]
        },
        {
            text: "Benachrichtigungen und Integrationen",
            base,
            collapsed: false,
            items: [
                { text: "Telegram-Bot einrichten", link: 'telegram' },
                { text: "Webhooks einrichten", link: 'webhook' },
                { text: "SMTP/IMAP-Client einrichten", link: 'config-smtp-proxy' },
                { text: "Anmeldung mit OAuth2", link: 'user-oauth2' },
            ]
        },
        {
            text: "API-Endpunkte",
            base,
            collapsed: false,
            items: [
                { text: "API zum Anlegen von Adressen", link: 'new-address-api' },
                { text: "API zum Lesen von Nachrichten", link: 'mail-api' },
                { text: "Postfachzugriff für KI-Agenten", link: 'agent-email' },
                { text: "API für den E-Mail-Versand", link: 'send-mail-api' },
                { text: "API zum Löschen von Adressen", link: 'delete-address' },
            ]
        },
        {
            text: "Administrationskonsole",
            base,
            collapsed: false,
            items: [
                { text: "Verwaltungsleitfaden", link: 'operations' },
                { text: "Administrationskonsole", link: 'admin' },
                { text: "Benutzerverwaltung", link: 'admin-user-management' },
            ]
        },
    ]
}
