import { defineConfig, type DefaultTheme } from 'vitepress'
import { version } from '../../package.json'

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
            '/es/guide/features/': sidebarFeatures('/es/guide/features/'),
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
            activeMatch: '^/es/guide/(?!features/)'
        },
        {
            text: "Guía de funciones",
            link: '/es/guide/features/overview',
            activeMatch: '^/es/guide/features/'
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
            text: process.env.TAG_NAME || `v${version}`,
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
            collapsed: false,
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
        ...sidebarFeatures('/es/guide/feature/'),
        {
            text: "Extras",
            collapsed: false,
            items: [
                { text: "Interfaz comunitaria Miuix", link: 'miuix_frontend' },
            ]
        },
        { text: "Referencias", base: "/es/", link: 'reference' }
    ]
}

function sidebarFeatures(base: string): DefaultTheme.SidebarItem[] {
    return [
        {
            text: "Guía de funciones",
            base,
            collapsed: false,
            items: [
                { text: "Guía de funciones", link: 'overview' },
                { text: "Guía del buzón", link: 'mailbox' },
                { text: "Direcciones de correo", link: 'addresses' },
                { text: "Cuentas de usuario", link: 'accounts' },
                { text: "Conexiones e integraciones", link: 'connections' },
            ]
        },
        {
            text: "Funciones avanzadas",
            base,
            collapsed: false,
            items: [
                { text: "Reconocimiento de correo con IA", link: 'ai-extract' },
                { text: "Configurar correo en subdominios", link: 'subdomain' },
                { text: "Guardar adjuntos en S3", link: 's3-attachment' },
                { text: "Configurar el analizador WASM", link: 'mail_parser_wasm_worker' },
                { text: "Extender con otros Workers", link: 'another-worker-enhanced' },
                { text: "Configurar códigos de canje", link: 'redeem-code' },
                { text: "Configurar Google Ads", link: 'google-ads.md' },
            ]
        },
        {
            text: "Notificaciones e integraciones",
            base,
            collapsed: false,
            items: [
                { text: "Configurar el bot de Telegram", link: 'telegram' },
                { text: "Configurar webhooks", link: 'webhook' },
                { text: "Configurar un cliente SMTP/IMAP", link: 'config-smtp-proxy' },
                { text: "Inicio de sesión con OAuth2", link: 'user-oauth2' },
            ]
        },
        {
            text: "API",
            base,
            collapsed: false,
            items: [
                { text: "API para crear direcciones", link: 'new-address-api' },
                { text: "API de lectura de correo", link: 'mail-api' },
                { text: "Uso del buzón con agentes de IA", link: 'agent-email' },
                { text: "API de envío de correo", link: 'send-mail-api' },
                { text: "API para eliminar direcciones", link: 'delete-address' },
            ]
        },
        {
            text: "Consola de administración",
            base,
            collapsed: false,
            items: [
                { text: "Guía de administración", link: 'operations' },
                { text: "Consola de administración", link: 'admin' },
                { text: "Administración de usuarios", link: 'admin-user-management' },
            ]
        },
    ]
}
