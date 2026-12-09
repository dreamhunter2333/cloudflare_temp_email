---
layout: home

hero:
  name: "臨時郵箱文件"
  tagline: "在自己的域名上使用 Cloudflare 收發臨時郵件。"
  actions:
    - theme: brand
      text: "線上體驗"
      link: https://mail.awsl.uk/
    - theme: alt
      text: "透過命令列部署"
      link: /zh-Hant/guide/cli/pre-requisite
    - theme: alt
      text: "透過控制檯部署"
      link: /zh-Hant/guide/ui/d1
    - theme: alt
      text: "透過 GitHub Actions 部署"
      link: /zh-Hant/guide/actions/pre-requisite
    - theme: alt
      text: "功能介紹"
      link: /zh-Hant/guide/features/overview

features:
  - title: "收發郵件"
    details: "雙欄閱讀、預覽附件，可透過網頁、API 或 SMTP 傳送純文字和 HTML 郵件，支援 DKIM。"
    link: /zh-Hant/guide/features/mailbox
  - title: "郵箱地址"
    details: "選擇域名並建立地址，透過憑證或郵箱密碼重新開啟，在郵箱設定中管理郵件。"
    link: /zh-Hant/guide/features/addresses
  - title: "使用者賬號"
    details: "使用郵箱註冊賬號，支援 OAuth2 和通行金鑰。可繫結多個郵箱並在它們之間切換。"
    link: /zh-Hant/guide/features/accounts
  - title: "郵件解析與 AI"
    details: "Rust/WASM 解析 MIME 郵件與附件。可提取驗證碼和連結，閱讀時也可生成摘要或翻譯正文。"
    link: /zh-Hant/guide/features/ai-extract
  - title: "轉發與通知"
    details: "設定自動回覆、轉發規則和 Webhook 篩選條件，繫結 Telegram 郵箱推送或開啟小程式。"
    link: /zh-Hant/guide/features/connections
  - title: "郵件客戶端、API 與 Agent"
    details: "透過 IMAP 與 SMTP 連線郵件客戶端，使用 API 操作郵箱，或透過內建 skill 接入 AI Agent。"
    link: /zh-Hant/guide/features/agent-email
  - title: "管理與訪問控制"
    details: "使用訪問密碼搭建私人站點，管理使用者、角色、兌換碼、限流、統計和清理任務。"
    link: /zh-Hant/guide/features/operations
  - title: "Cloudflare 部署與儲存"
    details: "使用自己的域名和 Cloudflare 免費套餐，透過 Workers、Pages、D1 和 Email Routing 部署，可選 S3 或 R2 儲存附件。"
    link: /zh-Hant/guide/quick-start
---
