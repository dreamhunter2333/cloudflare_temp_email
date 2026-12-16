import { defineConfig, type DefaultTheme } from 'vitepress'
import { version } from '../../package.json'

export const ja = defineConfig({
    title: "一時メールのドキュメント",
    lang: 'ja',
    description: 'CloudFlare Workersを利用した無料の一時的なドメインメール。複数のドメイン、添付ファイル、Telegram Bot、Webhook、SMTP/IMAP対応',

    head: [
        ['meta', { property: 'og:locale', content: 'ja_JP' }],
        ['meta', { property: 'og:description', content: "CloudFlare Workersを利用した無料の一時的なドメインメール。複数のドメイン、添付ファイル、Telegram Bot、Webhook、SMTP/IMAP対応" }],
    ],

    themeConfig: {
        nav: nav(),

        sidebar: {
            '/ja/guide/': { base: '/ja/guide/', items: sidebarGuide() },
            '/ja/guide/features/': sidebarFeatures('/ja/guide/features/'),
        },

        editLink: {
            pattern: 'https://github.com/dreamhunter2333/cloudflare_temp_email/edit/main/vitepress-docs/docs/:path',
            text: "GitHub でこのページを編集"
        },

        footer: {
            message: 'MITライセンスに基づく',
            copyright: `Copyright © 2023-${new Date().getFullYear()} Dream Hunter`
        },

        docFooter: {
            prev: '前回',
            next: '次へ'
        },

        outline: {
            level: 'deep',
            label: 'このページで'
        },

        lastUpdated: {
            text: "最終更新",
            formatOptions: {
                dateStyle: 'short',
                timeStyle: 'medium'
            }
        },

        langMenuLabel: '言語',
        returnToTopLabel: 'トップに戻る',
        sidebarMenuLabel: 'メニュー',
        darkModeSwitchLabel: 'テーマ',
        lightModeSwitchTitle: 'ライトモードに切り替え',
        darkModeSwitchTitle: 'ダークモードに切り替え'
    }
})

function nav(): DefaultTheme.NavItem[] {
    return [
        {
            text: "ホーム",
            link: '/ja/',
        },
        {
            text: "ガイド",
            link: '/ja/guide/quick-start',
            activeMatch: '^/ja/guide/(?!features/)'
        },
        {
            text: "機能ガイド",
            link: '/ja/guide/features/overview',
            activeMatch: '^/ja/guide/features/'
        },
        {
            text: "稼働状況",
            link: '/ja/status',
        },
        {
            text: "参考資料",
            link: '/ja/reference',
        },
        {
            text: process.env.TAG_NAME || `v${version}`,
            items: [
                {
                    text: "変更履歴",
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/docs/changelog/CHANGELOG.JA.md'
                },
                {
                    text: "開発に参加",
                    link: 'https://github.com/dreamhunter2333/cloudflare_temp_email'
                }
            ]
        }
    ]
}

function sidebarGuide(): DefaultTheme.SidebarItem[] {
    return [
        {
            text: "はじめに",
            collapsed: false,
            items: [
                { text: "一時メールとは", link: 'what-is-temp-mail' },
                { text: "GitHub スターの推移", link: 'star-history' },
                { text: "クイックスタート", link: 'quick-start' },
                { text: "ログイン方法と認証情報", link: 'login' },
            ]
        },
        {
            text: "コマンドラインでのデプロイ",
            collapsed: false,
            items: [
                { text: "CLI の事前準備", link: 'cli/pre-requisite' },
                { text: "D1 データベース", link: 'cli/d1' },
                { text: "Cloudflare Workers バックエンド", link: 'cli/worker' },
                { text: "メールルーティングの設定", link: 'email-routing.md' },
                { text: "Cloudflare Pages フロントエンド", link: 'cli/pages' },
                { text: "メール送信の設定", link: 'config-send-mail' },
            ]
        },
        {
            text: "管理画面でのデプロイ",
            collapsed: false,
            items: [
                { text: "D1 データベース", link: 'ui/d1' },
                { text: "Cloudflare Workers バックエンド", link: 'ui/worker' },
                { text: "メールルーティングの設定", link: 'email-routing.md' },
                { text: "Cloudflare Pages フロントエンド", link: 'ui/pages' },
                { text: "メール送信の設定", link: 'config-send-mail' },
            ]
        },
        {
            text: "GitHub Actions でのデプロイ",
            collapsed: false,
            items: [
                { text: "GitHub Actions の事前準備", link: 'actions/pre-requisite' },
                { text: "D1 データベース", link: 'actions/d1' },
                { text: "GitHub Actions の設定", link: 'actions/github-action' },
                { text: "メールルーティングの設定", link: 'email-routing.md' },
                { text: "メール送信の設定", link: 'config-send-mail' },
                { text: "自動更新の設定", link: 'actions/auto-update' },
            ]
        },
        {
            text: "基本設定",
            collapsed: false,
            items: [
                { text: "Worker の環境変数", link: 'worker-vars' },
                { text: "フロントエンド変数", link: 'frontend-vars' },
                { text: "メール送信の設定", link: 'config-send-mail' },
            ]
        },
        {
            text: "ヘルプ",
            collapsed: false,
            items: [
                { text: "よくある質問", link: 'common-issues' },
            ]
        },
        ...sidebarFeatures('/ja/guide/feature/'),
        {
            text: "付録",
            collapsed: false,
            items: [
                { text: "Miuix フロントエンド", link: 'miuix_frontend' },
            ]
        },
        { text: "参考資料", base: "/ja/", link: 'reference' }
    ]
}

function sidebarFeatures(base: string): DefaultTheme.SidebarItem[] {
    return [
        {
            text: "機能ガイド",
            base,
            collapsed: false,
            items: [
                { text: "機能ガイド", link: 'overview' },
                { text: "メールボックスの使い方", link: 'mailbox' },
                { text: "メールアドレス", link: 'addresses' },
                { text: "ユーザーアカウント", link: 'accounts' },
                { text: "接続と外部連携", link: 'connections' },
            ]
        },
        {
            text: "高度な機能",
            base,
            collapsed: false,
            items: [
                { text: "AI によるメール認識", link: 'ai-extract' },
                { text: "サブドメインのメール設定", link: 'subdomain' },
                { text: "添付ファイルの S3 保存", link: 's3-attachment' },
                { text: "WASM メールパーサーの設定", link: 'mail_parser_wasm_worker' },
                { text: "他の Worker との連携", link: 'another-worker-enhanced' },
                { text: "引換コードの設定", link: 'redeem-code' },
                { text: "Google Ads の設定", link: 'google-ads.md' },
            ]
        },
        {
            text: "通知と連携",
            base,
            collapsed: false,
            items: [
                { text: "Telegram Bot の設定", link: 'telegram' },
                { text: "Webhook の設定", link: 'webhook' },
                { text: "SMTP・IMAP クライアントの設定", link: 'config-smtp-proxy' },
                { text: "OAuth2 ログイン", link: 'user-oauth2' },
            ]
        },
        {
            text: "API エンドポイント",
            base,
            collapsed: false,
            items: [
                { text: "アドレス作成 API", link: 'new-address-api' },
                { text: "メール取得 API", link: 'mail-api' },
                { text: "AI エージェントからの利用", link: 'agent-email' },
                { text: "メール送信 API", link: 'send-mail-api' },
                { text: "アドレス削除 API", link: 'delete-address' },
            ]
        },
        {
            text: "管理コンソール",
            base,
            collapsed: false,
            items: [
                { text: "管理画面の使い方", link: 'operations' },
                { text: "管理コンソール", link: 'admin' },
                { text: "管理者によるユーザー管理", link: 'admin-user-management' },
            ]
        },
    ]
}
