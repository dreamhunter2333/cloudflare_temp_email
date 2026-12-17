import { defineConfig, type DefaultTheme } from 'vitepress'
import { version } from '../../package.json'

export const ptBR = defineConfig({
    title: "Documentação de e-mail temporário",
    lang: 'pt-BR',
    description: 'E-mail de domínio temporário gratuito, alimentado por CloudFlare Workers, com suporte a múltiplos domínios, anexos, Bot do Telegram, Webhook e SMTP/IMAP',

    head: [
        ['meta', { property: 'og:locale', content: 'pt_BR' }],
        ['meta', { property: 'og:description', content: "E-mail de domínio temporário gratuito, alimentado por CloudFlare Workers, com suporte a múltiplos domínios, anexos, Bot do Telegram, Webhook e SMTP/IMAP" }],
    ],

    themeConfig: {
        nav: nav(),

        sidebar: {
            '/pt-BR/guide/': { base: '/pt-BR/guide/', items: sidebarGuide() },
            '/pt-BR/guide/features/': sidebarFeatures('/pt-BR/guide/features/'),
        },

        editLink: {
            pattern: 'https://github.com/dreamhunter2333/cloudflare_temp_email/edit/main/vitepress-docs/docs/:path',
            text: "Editar esta página no GitHub"
        },

        footer: {
            message: 'Baseado na licença MIT',
            copyright: `Copyright © 2023-${new Date().getFullYear()} Dream Hunter`
        },

        docFooter: {
            prev: 'Anterior',
            next: 'Próximo'
        },

        outline: {
            level: 'deep',
            label: 'Nesta página'
        },

        lastUpdated: {
            text: "Última atualização",
            formatOptions: {
                dateStyle: 'short',
                timeStyle: 'medium'
            }
        },

        langMenuLabel: 'Língua',
        returnToTopLabel: 'Voltar ao topo',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Tema',
        lightModeSwitchTitle: 'Mudar para modo claro',
        darkModeSwitchTitle: 'Mudar para modo escuro'
    }
})

function nav(): DefaultTheme.NavItem[] {
    return [
        {
            text: "Início",
            link: '/pt-BR/',
        },
        {
            text: "Guia",
            link: '/pt-BR/guide/quick-start',
            activeMatch: '^/pt-BR/guide/(?!features/)'
        },
        {
            text: "Guia de recursos",
            link: '/pt-BR/guide/features/overview',
            activeMatch: '^/pt-BR/guide/features/'
        },
        {
            text: "Status do serviço",
            link: '/pt-BR/status',
        },
        {
            text: "Referências",
            link: '/pt-BR/reference',
        },
        {
            text: process.env.TAG_NAME || `v${version}`,
            items: [
                {
                    text: "Histórico de alterações",
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/docs/changelog/CHANGELOG.PT-BR.md'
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
            text: "Introdução",
            collapsed: false,
            items: [
                { text: "O que é e-mail temporário", link: 'what-is-temp-mail' },
                { text: "Histórico de estrelas", link: 'star-history' },
                { text: "Início rápido", link: 'quick-start' },
                { text: "Acesso e credenciais", link: 'login' },
            ]
        },
        {
            text: "Implantação pela linha de comando",
            collapsed: false,
            items: [
                { text: "Preparação da CLI", link: 'cli/pre-requisite' },
                { text: "Banco de dados D1", link: 'cli/d1' },
                { text: "Backend no Cloudflare Workers", link: 'cli/worker' },
                { text: "Configurar o Email Routing", link: 'email-routing.md' },
                { text: "Frontend no Cloudflare Pages", link: 'cli/pages' },
                { text: "Configurar o envio de e-mails", link: 'config-send-mail' },
            ]
        },
        {
            text: "Implantação pelo painel",
            collapsed: false,
            items: [
                { text: "Banco de dados D1", link: 'ui/d1' },
                { text: "Backend no Cloudflare Workers", link: 'ui/worker' },
                { text: "Configurar o Email Routing", link: 'email-routing.md' },
                { text: "Frontend no Cloudflare Pages", link: 'ui/pages' },
                { text: "Configurar o envio de e-mails", link: 'config-send-mail' },
            ]
        },
        {
            text: "Implantação com GitHub Actions",
            collapsed: false,
            items: [
                { text: "Preparação do GitHub Actions", link: 'actions/pre-requisite' },
                { text: "Banco de dados D1", link: 'actions/d1' },
                { text: "Configuração do GitHub Actions", link: 'actions/github-action' },
                { text: "Configurar o Email Routing", link: 'email-routing.md' },
                { text: "Configurar o envio de e-mails", link: 'config-send-mail' },
                { text: "Configurar atualizações automáticas", link: 'actions/auto-update' },
            ]
        },
        {
            text: "Configuração básica",
            collapsed: false,
            items: [
                { text: "Variáveis do Worker", link: 'worker-vars' },
                { text: "Variáveis do frontend", link: 'frontend-vars' },
                { text: "Configurar o envio de e-mails", link: 'config-send-mail' },
            ]
        },
        {
            text: "Ajuda",
            collapsed: false,
            items: [
                { text: "Perguntas frequentes", link: 'common-issues' },
            ]
        },
        ...sidebarFeatures('/pt-BR/guide/feature/'),
        {
            text: "Extras",
            collapsed: false,
            items: [
                { text: "Interface Miuix da comunidade", link: 'miuix_frontend' },
            ]
        },
        { text: "Referências", base: "/pt-BR/", link: 'reference' }
    ]
}

function sidebarFeatures(base: string): DefaultTheme.SidebarItem[] {
    return [
        {
            text: "Guia de recursos",
            base,
            collapsed: false,
            items: [
                { text: "Guia de recursos", link: 'overview' },
                { text: "Guia da caixa postal", link: 'mailbox' },
                { text: "Endereços de e-mail", link: 'addresses' },
                { text: "Contas de usuário", link: 'accounts' },
                { text: "Conexões e integrações", link: 'connections' },
            ]
        },
        {
            text: "Recursos avançados",
            base,
            collapsed: false,
            items: [
                { text: "Reconhecimento de e-mail com IA", link: 'ai-extract' },
                { text: "Configurar e-mail em subdomínios", link: 'subdomain' },
                { text: "Salvar anexos no S3", link: 's3-attachment' },
                { text: "Configurar o analisador WASM", link: 'mail_parser_wasm_worker' },
                { text: "Estender com outros Workers", link: 'another-worker-enhanced' },
                { text: "Configurar códigos de resgate", link: 'redeem-code' },
                { text: "Configurar o Google Ads", link: 'google-ads.md' },
            ]
        },
        {
            text: "Notificações e integrações",
            base,
            collapsed: false,
            items: [
                { text: "Configurar o bot do Telegram", link: 'telegram' },
                { text: "Configurar webhooks", link: 'webhook' },
                { text: "Configurar um cliente SMTP/IMAP", link: 'config-smtp-proxy' },
                { text: "Login com OAuth2", link: 'user-oauth2' },
            ]
        },
        {
            text: "Endpoints da API",
            base,
            collapsed: false,
            items: [
                { text: "API de criação de endereços", link: 'new-address-api' },
                { text: "API de leitura de e-mails", link: 'mail-api' },
                { text: "Uso da caixa postal com agentes de IA", link: 'agent-email' },
                { text: "API de envio de e-mails", link: 'send-mail-api' },
                { text: "API de exclusão de endereços", link: 'delete-address' },
            ]
        },
        {
            text: "Painel administrativo",
            base,
            collapsed: false,
            items: [
                { text: "Guia de administração", link: 'operations' },
                { text: "Painel administrativo", link: 'admin' },
                { text: "Administração de usuários", link: 'admin-user-management' },
            ]
        },
    ]
}
