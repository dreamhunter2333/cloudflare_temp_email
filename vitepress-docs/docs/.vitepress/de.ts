import { defineConfig, type DefaultTheme } from 'vitepress'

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
        returnToTopLabel: 'Zurück zur Startseite',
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
            activeMatch: '/de/guide/'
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
            text: process.env.TAG_NAME || 'v0.2.2',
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
            text: "Funktionsübersicht",
            collapsed: false,
            items: [
                { text: "Funktionsübersicht", link: 'feature/overview' },
                { text: "Postfach verwenden", link: 'feature/mailbox' },
                { text: "Adressen und Konten", link: 'feature/accounts' },
                { text: "Anbindungen und Integrationen", link: 'feature/connections' },
                { text: "Verwaltungsleitfaden", link: 'feature/operations' },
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
            collapsed: true,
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
        {
            text: "Benachrichtigungen und Integrationen",
            collapsed: false,
            items: [
                { text: "Telegram-Bot einrichten", link: 'feature/telegram' },
                { text: "Webhooks einrichten", link: 'feature/webhook' },
                { text: "SMTP/IMAP-Client einrichten", link: 'feature/config-smtp-proxy' },
                { text: "Anmeldung mit OAuth2", link: 'feature/user-oauth2' },
            ]
        },
        {
            text: "Erweiterte Funktionen",
            collapsed: false,
            items: [
                { text: "KI-gestützte E-Mail-Erkennung", link: 'feature/ai-extract' },
                { text: "Postfächer auf Subdomains", link: 'feature/subdomain' },
                { text: "Anhänge in S3 speichern", link: 'feature/s3-attachment' },
                { text: "WASM-Mailparser einrichten", link: 'feature/mail_parser_wasm_worker' },
                { text: "Mit weiteren Workern erweitern", link: 'feature/another-worker-enhanced' },
                { text: "Einlösecodes einrichten", link: 'feature/redeem-code' },
                { text: "Google Ads einrichten", link: 'feature/google-ads.md' },
            ]
        },
        {
            text: "API-Endpunkte",
            collapsed: false,
            items: [
                { text: "API zum Anlegen von Adressen", link: 'feature/new-address-api' },
                { text: "API zum Lesen von Nachrichten", link: 'feature/mail-api' },
                { text: "Postfachzugriff für KI-Agenten", link: 'feature/agent-email' },
                { text: "API für den E-Mail-Versand", link: 'feature/send-mail-api' },
                { text: "API zum Löschen von Adressen", link: 'feature/delete-address' },
            ]
        },
        {
            text: "Administrationskonsole",
            collapsed: false,
            items: [
                { text: "Administrationskonsole", link: 'feature/admin' },
                { text: "Benutzerverwaltung", link: 'feature/admin-user-management' },
            ]
        },
        { text: "Referenz", base: "/de/", link: 'reference' }
    ]
}
