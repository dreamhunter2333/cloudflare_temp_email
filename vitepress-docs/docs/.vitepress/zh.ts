import { defineConfig, type DefaultTheme } from 'vitepress'
import { version } from '../../package.json'

export const zh = defineConfig({
    title: "临时邮箱文档",
    lang: 'zh-Hans',
    description: 'CloudFlare 免费收发临时域名邮箱，支持多域名、附件、Telegram Bot、Webhook、SMTP/IMAP',

    head: [
        ['meta', { property: 'og:locale', content: 'zh_CN' }],
        ['meta', { property: 'og:description', content: 'CloudFlare 免费收发临时域名邮箱，支持多域名、附件、Telegram Bot、Webhook、SMTP/IMAP' }],
    ],

    themeConfig: {
        nav: nav(),

        sidebar: {
            '/zh/guide/': { base: '/zh/guide/', items: sidebarGuide() },
            '/zh/guide/features/': sidebarFeatures('/zh/guide/features/'),
        },

        editLink: {
            pattern: 'https://github.com/dreamhunter2333/cloudflare_temp_email/edit/main/vitepress-docs/docs/:path',
            text: '在 GitHub 上编辑此页面'
        },

        footer: {
            message: '基于 MIT 许可发布',
            copyright: `版权所有 © 2023-${new Date().getFullYear()} Dream Hunter`
        },

        docFooter: {
            prev: '上一页',
            next: '下一页'
        },

        outline: {
            level: 'deep',
            label: '页面导航'
        },

        lastUpdated: {
            text: '最后更新于',
            formatOptions: {
                dateStyle: 'short',
                timeStyle: 'medium'
            }
        },

        langMenuLabel: '多语言',
        returnToTopLabel: '回到顶部',
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '主题',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式'
    }
})

function nav(): DefaultTheme.NavItem[] {
    return [
        {
            text: '主页',
            link: '/zh/',
        },
        {
            text: '指南',
            link: '/zh/guide/quick-start',
            activeMatch: '^/zh/guide/(?!features/)'
        },
        {
            text: '功能介绍',
            link: '/zh/guide/features/overview',
            activeMatch: '^/zh/guide/features/'
        },
        {
            text: '服务状态',
            link: '/zh/status',
        },
        {
            text: '参考',
            link: '/zh/reference',
        },
        {
            text: process.env.TAG_NAME || `v${version}`,
            items: [
                {
                    text: '更新日志',
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.ZH-CN.md'
                },
                {
                    text: '参与贡献',
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email'
                }
            ]
        }
    ]
}

function sidebarGuide(): DefaultTheme.SidebarItem[] {
    return [
        {
            text: '简介',
            collapsed: false,
            items: [
                { text: '什么是临时邮箱', link: 'what-is-temp-mail' },
                { text: 'Star History', link: 'star-history' },
                { text: '快速开始部署', link: 'quick-start' },
                { text: '登录入口与凭据', link: 'login' },
            ]
        },
        {
            text: '通过命令行部署',
            collapsed: false,
            items: [
                { text: '命令行部署准备', link: 'cli/pre-requisite' },
                { text: 'D1 数据库', link: 'cli/d1' },
                { text: 'Cloudflare workers 后端', link: 'cli/worker' },
                { text: '配置邮件转发', link: 'email-routing.md' },
                { text: 'Cloudflare Pages 前端', link: 'cli/pages' },
                { text: '配置发送邮件', link: 'config-send-mail' },
            ]
        },
        {
            text: '通过用户界面部署',
            collapsed: false,
            items: [
                { text: 'D1 数据库', link: 'ui/d1' },
                { text: 'Cloudflare workers 后端', link: 'ui/worker' },
                { text: '配置邮件转发', link: 'email-routing.md' },
                { text: 'Cloudflare Pages 前端', link: 'ui/pages' },
                { text: '配置发送邮件', link: 'config-send-mail' },
            ]
        },
        {
            text: '通过 Github Actions 部署',
            collapsed: false,
            items: [
                { text: 'Github Actions 部署准备', link: 'actions/pre-requisite' },
                { text: 'D1 数据库', link: 'actions/d1' },
                { text: 'Github Actions 配置', link: 'actions/github-action' },
                { text: '配置邮件转发', link: 'email-routing.md' },
                { text: '配置发送邮件', link: 'config-send-mail' },
                { text: '自动更新配置', link: 'actions/auto-update' },
            ]
        },
        {
            text: '核心配置',
            collapsed: false,
            items: [
                { text: 'Worker 变量说明', link: 'worker-vars' },
                { text: '前端变量说明', link: 'frontend-vars' },
                { text: '配置发送邮件', link: 'config-send-mail' },
            ]
        },
        {
            text: '帮助',
            collapsed: false,
            items: [
                { text: '常见问题 (FAQ)', link: 'common-issues' },
            ]
        },
        ...sidebarFeatures('/zh/guide/feature/'),
        {
            text: '附加内容',
            collapsed: false,
            items: [
                { text: 'Miuix 社区前端', link: 'miuix_frontend' },
            ]
        },
        { text: '参考', base: "/zh/", link: 'reference' }
    ]
}

function sidebarFeatures(base: string): DefaultTheme.SidebarItem[] {
    return [
        {
            text: '功能介绍',
            base,
            collapsed: false,
            items: [
                { text: '功能介绍', link: 'overview' },
                { text: '邮箱使用指南', link: 'mailbox' },
                { text: "邮箱地址", link: 'addresses' },
                { text: "用户账号", link: 'accounts' },
                { text: '连接与集成', link: 'connections' },
            ]
        },
        {
            text: '高级功能',
            base,
            collapsed: false,
            items: [
                { text: 'AI 邮件识别', link: 'ai-extract' },
                { text: '配置子域名邮箱', link: 'subdomain' },
                { text: '配置 S3 附件', link: 's3-attachment' },
                { text: '配置 worker 使用 wasm 解析邮件', link: 'mail_parser_wasm_worker' },
                { text: '配置其他 worker 增强', link: 'another-worker-enhanced' },
                { text: '配置兑换码', link: 'redeem-code' },
                { text: '给网页增加 Google Ads', link: 'google-ads.md' },
            ]
        },
        {
            text: '通知与集成',
            base,
            collapsed: false,
            items: [
                { text: '配置 Telegram Bot', link: 'telegram' },
                { text: '配置 webhook', link: 'webhook' },
                { text: '配置 SMTP/IMAP 邮件客户端', link: 'config-smtp-proxy' },
                { text: 'Oauth2 第三方登录', link: 'user-oauth2' },
            ]
        },
        {
            text: 'API 接口',
            base,
            collapsed: false,
            items: [
                { text: '新建邮箱地址 API', link: 'new-address-api' },
                { text: '查看邮件 API', link: 'mail-api' },
                { text: 'AI Agent 使用邮箱', link: 'agent-email' },
                { text: '发送邮件 API', link: 'send-mail-api' },
                { text: '删除邮箱地址 API', link: 'delete-address' },
            ]
        },
        {
            text: '管理后台',
            base,
            collapsed: false,
            items: [
                { text: '管理后台指南', link: 'operations' },
                { text: 'Admin 控制台', link: 'admin' },
                { text: 'Admin 用户管理', link: 'admin-user-management' },
            ]
        },
    ]
}
