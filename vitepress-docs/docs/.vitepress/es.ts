import { defineConfig, type DefaultTheme } from 'vitepress'

export const es = defineConfig({
    title: "Documentación de correo temporal",
    lang: 'es',
    description: 'Correo electrónico de dominio temporal gratuito, impulsado por CloudFlare Workers, con soporte para múltiples dominios, archivos adjuntos, Bot de Telegram, Webhook y SMTP/IMAP.',

    head: [
        ['meta', { property: 'og:locale', content: 'es_ES' }],
        ['meta', { property: 'og:description', content: "Correo electrónico de dominio temporal gratuito, impulsado por CloudFlare Workers, con soporte para múltiples dominios, archivos adjuntos, Bot de Telegram, Webhook y SMTP/IMAP." }],
    ],

    themeConfig: {
        nav: nav(),

        sidebar: {
            '/es/guide/': { base: '/es/guide/', items: sidebarGuide() },
        },

        editLink: {
            pattern: 'https://github.com/dreamhunter2333/cloudflare_temp_email/edit/main/vitepress-docs/docs/:path',
            text: "Editar esta página en GitHub"
        },

        footer: {
            message: 'Basado en la licencia MIT',
            copyright: `Copyright © 2023-${new Date().getFullYear()} Dream Hunter`
        },

        docFooter: {
            prev: 'Anterior',
            next: 'Siguiente'
        },

        outline: {
            level: 'deep',
            label: 'En esta página'
        },

        lastUpdated: {
            text: "Última actualización",
            formatOptions: {
                dateStyle: 'short',
                timeStyle: 'medium'
            }
        },

        langMenuLabel: 'Idioma',
        returnToTopLabel: 'Volver al inicio',
        sidebarMenuLabel: 'Menú',
        darkModeSwitchLabel: 'Tema',
        lightModeSwitchTitle: 'Cambiar a modo ligero',
        darkModeSwitchTitle: 'Cambiar a modo oscuro'
    }
})

function nav(): DefaultTheme.NavItem[] {
    return [
        {
            text: "Inicio",
            link: '/es/',
        },
        {
            text: "Guía",
            link: '/es/guide/quick-start',
            activeMatch: '/es/guide/'
        },
        {
            text: "Estado del servicio",
            link: '/es/status',
        },
        {
            text: "Referencias",
            link: '/es/reference',
        },
        {
            text: process.env.TAG_NAME || 'v0.2.2',
            items: [
                {
                    text: "Historial de cambios",
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/docs/changelog/CHANGELOG.ES.md'
                },
                {
                    text: "Contribuir",
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email'
                }
            ]
        }
    ]
}

function sidebarGuide(): DefaultTheme.SidebarItem[] {
    return [
        {
            text: "Introducción",
            collapsed: false,
            items: [
                { text: "Qué es el correo temporal", link: 'what-is-temp-mail' },
                { text: "Historial de estrellas", link: 'star-history' },
                { text: "Inicio rápido", link: 'quick-start' },
                { text: "Acceso y credenciales", link: 'login' },
            ]
        },
        {
            text: "Guía de funciones",
            collapsed: false,
            items: [
                { text: "Guía de funciones", link: 'feature/overview' },
                { text: "Guía del buzón", link: 'feature/mailbox' },
                { text: "Direcciones y cuentas", link: 'feature/accounts' },
                { text: "Conexiones e integraciones", link: 'feature/connections' },
                { text: "Guía de administración", link: 'feature/operations' },
            ]
        },
        {
            text: "Despliegue por línea de comandos",
            collapsed: false,
            items: [
                { text: "Preparación de la CLI", link: 'cli/pre-requisite' },
                { text: "Base de datos D1", link: 'cli/d1' },
                { text: "Backend en Cloudflare Workers", link: 'cli/worker' },
                { text: "Configurar Email Routing", link: 'email-routing.md' },
                { text: "Frontend en Cloudflare Pages", link: 'cli/pages' },
                { text: "Configurar el envío de correo", link: 'config-send-mail' },
            ]
        },
        {
            text: "Despliegue desde el panel",
            collapsed: false,
            items: [
                { text: "Base de datos D1", link: 'ui/d1' },
                { text: "Backend en Cloudflare Workers", link: 'ui/worker' },
                { text: "Configurar Email Routing", link: 'email-routing.md' },
                { text: "Frontend en Cloudflare Pages", link: 'ui/pages' },
                { text: "Configurar el envío de correo", link: 'config-send-mail' },
            ]
        },
        {
            text: "Despliegue con GitHub Actions",
            collapsed: true,
            items: [
                { text: "Preparativos para GitHub Actions", link: 'actions/pre-requisite' },
                { text: "Base de datos D1", link: 'actions/d1' },
                { text: "Configuración de GitHub Actions", link: 'actions/github-action' },
                { text: "Configurar Email Routing", link: 'email-routing.md' },
                { text: "Configurar el envío de correo", link: 'config-send-mail' },
                { text: "Configurar actualizaciones automáticas", link: 'actions/auto-update' },
            ]
        },
        {
            text: "Configuración básica",
            collapsed: false,
            items: [
                { text: "Variables del Worker", link: 'worker-vars' },
                { text: "Variables del frontend", link: 'frontend-vars' },
                { text: "Configurar el envío de correo", link: 'config-send-mail' },
            ]
        },
        {
            text: "Ayuda",
            collapsed: false,
            items: [
                { text: "Preguntas frecuentes", link: 'common-issues' },
            ]
        },
        {
            text: "Notificaciones e integraciones",
            collapsed: false,
            items: [
                { text: "Configurar el bot de Telegram", link: 'feature/telegram' },
                { text: "Configurar webhooks", link: 'feature/webhook' },
                { text: "Configurar un cliente SMTP/IMAP", link: 'feature/config-smtp-proxy' },
                { text: "Inicio de sesión con OAuth2", link: 'feature/user-oauth2' },
            ]
        },
        {
            text: "Funciones avanzadas",
            collapsed: false,
            items: [
                { text: "Reconocimiento de correo con IA", link: 'feature/ai-extract' },
                { text: "Configurar correo en subdominios", link: 'feature/subdomain' },
                { text: "Guardar adjuntos en S3", link: 'feature/s3-attachment' },
                { text: "Configurar el analizador WASM", link: 'feature/mail_parser_wasm_worker' },
                { text: "Extender con otros Workers", link: 'feature/another-worker-enhanced' },
                { text: "Configurar códigos de canje", link: 'feature/redeem-code' },
                { text: "Configurar Google Ads", link: 'feature/google-ads.md' },
            ]
        },
        {
            text: "API",
            collapsed: false,
            items: [
                { text: "API para crear direcciones", link: 'feature/new-address-api' },
                { text: "API de lectura de correo", link: 'feature/mail-api' },
                { text: "Uso del buzón con agentes de IA", link: 'feature/agent-email' },
                { text: "API de envío de correo", link: 'feature/send-mail-api' },
                { text: "API para eliminar direcciones", link: 'feature/delete-address' },
            ]
        },
        {
            text: "Consola de administración",
            collapsed: false,
            items: [
                { text: "Consola de administración", link: 'feature/admin' },
                { text: "Administración de usuarios", link: 'feature/admin-user-management' },
            ]
        },
        { text: "Referencias", base: "/es/", link: 'reference' }
    ]
}
