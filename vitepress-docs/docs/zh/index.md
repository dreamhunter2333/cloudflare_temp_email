---
layout: home

hero:
  name: "临时邮箱文档"
  tagline: "在自己的域名上使用 Cloudflare 收发临时邮件。"
  actions:
    - theme: brand
      text: "在线体验"
      link: https://mail.awsl.uk/
    - theme: alt
      text: "通过命令行部署"
      link: /zh/guide/cli/pre-requisite
    - theme: alt
      text: "通过控制台部署"
      link: /zh/guide/ui/d1
    - theme: alt
      text: "通过 GitHub Actions 部署"
      link: /zh/guide/actions/pre-requisite
    - theme: alt
      text: "功能介绍"
      link: /zh/guide/features/overview

features:
  - title: "收发邮件"
    details: "双栏阅读、预览附件，可通过网页、API 或 SMTP 发送纯文本和 HTML 邮件，支持 DKIM。"
    link: /zh/guide/features/mailbox
  - title: "邮箱地址"
    details: "选择域名并创建地址，通过凭证或邮箱密码重新打开，在邮箱设置中管理邮件。"
    link: /zh/guide/features/addresses
  - title: "用户账号"
    details: "使用邮箱注册账号，支持 OAuth2 和通行密钥。可绑定多个邮箱并在它们之间切换。"
    link: /zh/guide/features/accounts
  - title: "邮件解析与 AI"
    details: "Rust/WASM 解析 MIME 邮件与附件。可提取验证码和链接，阅读时也可生成摘要或翻译正文。"
    link: /zh/guide/features/ai-extract
  - title: "转发与通知"
    details: "设置自动回复、转发规则和 Webhook 筛选条件，绑定 Telegram 邮箱推送或打开小程序。"
    link: /zh/guide/features/connections
  - title: "邮件客户端、API 与 Agent"
    details: "通过 IMAP 与 SMTP 连接邮件客户端，使用 API 操作邮箱，或通过内置 skill 接入 AI Agent。"
    link: /zh/guide/features/agent-email
  - title: "管理与访问控制"
    details: "使用访问密码搭建私人站点，管理用户、角色、兑换码、限流、统计和清理任务。"
    link: /zh/guide/features/operations
  - title: "Cloudflare 部署与存储"
    details: "使用自己的域名和 Cloudflare 免费套餐，通过 Workers、Pages、D1 和 Email Routing 部署，可选 S3 或 R2 存储附件。"
    link: /zh/guide/quick-start
---
