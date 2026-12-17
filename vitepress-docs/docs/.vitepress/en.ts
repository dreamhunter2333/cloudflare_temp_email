import { defineConfig, type DefaultTheme } from 'vitepress'
import { version } from '../../package.json'

export const en = defineConfig({
    title: "Temp Mail Doc",
    lang: 'en-US',
    description: 'Free temporary domain email powered by CloudFlare Workers, with multi-domain, attachments, Telegram Bot, Webhook, SMTP/IMAP support',

    head: [
        ['meta', { property: 'og:locale', content: 'en_US' }],
        ['meta', { property: 'og:description', content: 'Free temporary domain email powered by CloudFlare Workers, with multi-domain, attachments, Telegram Bot, Webhook, SMTP/IMAP support' }],
    ],

    themeConfig: {
        nav: nav(),

        sidebar: {
            '/en/guide/': { base: '/en/guide/', items: sidebarGuide() },
            '/en/guide/features/': sidebarFeatures('/en/guide/features/'),
        },

        editLink: {
            pattern: 'https://github.com/dreamhunter2333/cloudflare_temp_email/edit/main/vitepress-docs/docs/:path',
            text: 'Edit this page on GitHub'
        },

        footer: {
            message: 'Based on MIT license',
            copyright: `Copyright © 2023-${new Date().getFullYear()} Dream Hunter`
        },

        docFooter: {
            prev: 'Previous',
            next: 'Next'
        },

        outline: {
            level: 'deep',
            label: 'On this page'
        },

        lastUpdated: {
            text: 'Last updated',
            formatOptions: {
                dateStyle: 'short',
                timeStyle: 'medium'
            }
        },

        langMenuLabel: 'Language',
        returnToTopLabel: 'Return to top',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Theme',
        lightModeSwitchTitle: 'Switch to light mode',
        darkModeSwitchTitle: 'Switch to dark mode'
    }
})

function nav(): DefaultTheme.NavItem[] {
    return [
        {
            text: 'Home',
            link: '/en/',
        },
        {
            text: 'Guide',
            link: '/en/guide/quick-start',
            activeMatch: '^/en/guide/(?!features/)'
        },
        {
            text: 'Feature guide',
            link: '/en/guide/features/overview',
            activeMatch: '^/en/guide/features/'
        },
        {
            text: 'Service Status',
            link: '/en/status',
        },
        {
            text: 'Reference',
            link: '/en/reference',
        },
        {
            text: process.env.TAG_NAME || `v${version}`,
            items: [
                {
                    text: 'CHANGELOG',
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md'
                },
                {
                    text: 'Contribute',
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email'
                }
            ]
        }
    ]
}

function sidebarGuide(): DefaultTheme.SidebarItem[] {
    return [
        {
            text: 'Introduction',
            collapsed: false,
            items: [
                { text: 'What is Temporary Email', link: 'what-is-temp-mail' },
                { text: 'Star History', link: 'star-history' },
                { text: 'Quick Start', link: 'quick-start' },
                { text: 'Login Entry Points and Credentials', link: 'login' },
            ]
        },
        {
            text: 'Deploy via Command Line',
            collapsed: false,
            items: [
                { text: 'CLI Prerequisites', link: 'cli/pre-requisite' },
                { text: 'D1 Database', link: 'cli/d1' },
                { text: 'Cloudflare Workers Backend', link: 'cli/worker' },
                { text: 'Configure Email Routing', link: 'email-routing.md' },
                { text: 'Cloudflare Pages Frontend', link: 'cli/pages' },
                { text: 'Configure Email Sending', link: 'config-send-mail' },
            ]
        },
        {
            text: 'Deploy via User Interface',
            collapsed: false,
            items: [
                { text: 'D1 Database', link: 'ui/d1' },
                { text: 'Cloudflare Workers Backend', link: 'ui/worker' },
                { text: 'Configure Email Routing', link: 'email-routing.md' },
                { text: 'Cloudflare Pages Frontend', link: 'ui/pages' },
                { text: 'Configure Email Sending', link: 'config-send-mail' },
            ]
        },
        {
            text: 'Deploy via Github Actions',
            collapsed: false,
            items: [
                { text: 'Github Actions Prerequisites', link: 'actions/pre-requisite' },
                { text: 'D1 Database', link: 'actions/d1' },
                { text: 'Github Actions Configuration', link: 'actions/github-action' },
                { text: 'Configure Email Routing', link: 'email-routing.md' },
                { text: 'Configure Email Sending', link: 'config-send-mail' },
                { text: 'Auto-Update Configuration', link: 'actions/auto-update' },
            ]
        },
        {
            text: 'Core Configuration',
            collapsed: false,
            items: [
                { text: 'Worker Variables', link: 'worker-vars' },
                { text: 'Frontend Variables', link: 'frontend-vars' },
                { text: 'Configure Email Sending', link: 'config-send-mail' },
            ]
        },
        {
            text: 'Help',
            collapsed: false,
            items: [
                { text: 'FAQ', link: 'common-issues' },
            ]
        },
        ...sidebarFeatures('/en/guide/feature/'),
        {
            text: 'Extras',
            collapsed: false,
            items: [
                { text: 'Miuix community frontend', link: 'miuix_frontend' },
            ]
        },
        { text: 'Reference', base: "/en/", link: 'reference' }
    ]
}

function sidebarFeatures(base: string): DefaultTheme.SidebarItem[] {
    return [
        {
            text: 'Feature guide',
            base,
            collapsed: false,
            items: [
                { text: 'Feature guide', link: 'overview' },
                { text: 'Mailbox walkthrough', link: 'mailbox' },
                { text: "Mailbox addresses", link: 'addresses' },
                { text: "User accounts", link: 'accounts' },
                { text: 'Connections and integrations', link: 'connections' },
            ]
        },
        {
            text: 'Advanced Features',
            base,
            collapsed: false,
            items: [
                { text: 'AI Email Recognition', link: 'ai-extract' },
                { text: 'Configure Subdomain Email', link: 'subdomain' },
                { text: 'Configure S3 Attachments', link: 's3-attachment' },
                { text: 'Configure WASM Email Parser', link: 'mail_parser_wasm_worker' },
                { text: 'Enhance with Other Workers', link: 'another-worker-enhanced' },
                { text: 'Configure Redemption Codes', link: 'redeem-code' },
                { text: 'Add Google Ads', link: 'google-ads.md' },
            ]
        },
        {
            text: 'Notifications & Integrations',
            base,
            collapsed: false,
            items: [
                { text: 'Configure Telegram Bot', link: 'telegram' },
                { text: 'Configure Webhook', link: 'webhook' },
                { text: 'Configure SMTP/IMAP Mail Client', link: 'config-smtp-proxy' },
                { text: 'OAuth2 Third-party Login', link: 'user-oauth2' },
            ]
        },
        {
            text: 'API Endpoints',
            base,
            collapsed: false,
            items: [
                { text: 'New Address API', link: 'new-address-api' },
                { text: 'View Email API', link: 'mail-api' },
                { text: 'AI Agent Mailbox Usage', link: 'agent-email' },
                { text: 'Send Email API', link: 'send-mail-api' },
                { text: 'Delete Address API', link: 'delete-address' },
            ]
        },
        {
            text: 'Admin Console',
            base,
            collapsed: false,
            items: [
                { text: 'Admin walkthrough', link: 'operations' },
                { text: 'Admin Console', link: 'admin' },
                { text: 'Admin User Management', link: 'admin-user-management' },
            ]
        },
    ]
}
