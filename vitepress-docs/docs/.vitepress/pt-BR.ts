import { defineConfig, type DefaultTheme } from 'vitepress'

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
            activeMatch: '/pt-BR/guide/'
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
            text: process.env.TAG_NAME || 'v0.2.2',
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
            text: "Guia de recursos",
            collapsed: false,
            items: [
                { text: "Guia de recursos", link: 'feature/overview' },
                { text: "Guia da caixa postal", link: 'feature/mailbox' },
                { text: "Endereços e contas", link: 'feature/accounts' },
                { text: "Conexões e integrações", link: 'feature/connections' },
                { text: "Guia de administração", link: 'feature/operations' },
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
            collapsed: true,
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
        {
            text: "Notificações e integrações",
            collapsed: false,
            items: [
                { text: "Configurar o bot do Telegram", link: 'feature/telegram' },
                { text: "Configurar webhooks", link: 'feature/webhook' },
                { text: "Configurar um cliente SMTP/IMAP", link: 'feature/config-smtp-proxy' },
                { text: "Login com OAuth2", link: 'feature/user-oauth2' },
            ]
        },
        {
            text: "Recursos avançados",
            collapsed: false,
            items: [
                { text: "Reconhecimento de e-mail com IA", link: 'feature/ai-extract' },
                { text: "Configurar e-mail em subdomínios", link: 'feature/subdomain' },
                { text: "Salvar anexos no S3", link: 'feature/s3-attachment' },
                { text: "Configurar o analisador WASM", link: 'feature/mail_parser_wasm_worker' },
                { text: "Estender com outros Workers", link: 'feature/another-worker-enhanced' },
                { text: "Configurar códigos de resgate", link: 'feature/redeem-code' },
                { text: "Configurar o Google Ads", link: 'feature/google-ads.md' },
            ]
        },
        {
            text: "Endpoints da API",
            collapsed: false,
            items: [
                { text: "API de criação de endereços", link: 'feature/new-address-api' },
                { text: "API de leitura de e-mails", link: 'feature/mail-api' },
                { text: "Uso da caixa postal com agentes de IA", link: 'feature/agent-email' },
                { text: "API de envio de e-mails", link: 'feature/send-mail-api' },
                { text: "API de exclusão de endereços", link: 'feature/delete-address' },
            ]
        },
        {
            text: "Painel administrativo",
            collapsed: false,
            items: [
                { text: "Painel administrativo", link: 'feature/admin' },
                { text: "Administração de usuários", link: 'feature/admin-user-management' },
            ]
        },
        { text: "Referências", base: "/pt-BR/", link: 'reference' }
    ]
}
