# 连接与集成

## Webhook 与邮件筛选 {#webhooks-and-message-filters}

- 打开 **邮箱 → Webhook 设置**，选用模板或填写目标地址、HTTP 方法和请求体。
- 可用可视化或 JSON 编辑器配置条件，选邮件检查匹配结果，再测试通知并保存。
- 管理员还可以配置全局 Webhook 或邮箱白名单。

[字段、运算符与模板](./webhook)

[![Webhook 模板与可视化邮件筛选器](/screenshots/webhook-zh.webp)](/screenshots/webhook-zh.webp)

## Telegram {#telegram}

- 在 **管理后台 → 电报机器人** 中连接 Bot，配置通知目标。
- 用户可以绑定邮箱、在 Telegram 阅读来信，站点配置小程序后也可直接打开。

[Bot 配置、命令与小程序](./telegram)

[![Telegram 机器人连接与推送设置](/screenshots/telegram-zh.webp)](/screenshots/telegram-zh.webp)

## 邮件客户端、API 与 AI Agent {#mail-clients-the-api-and-ai-agents}

| 接入方式 | 使用方法 |
| --- | --- |
| SMTP 和 IMAP | 部署代理，配置主机、端口和 TLS，再在邮件客户端中添加邮箱。SMTP 用于发信，IMAP 用于读信。[代理配置](./config-smtp-proxy) |
| 邮箱 API | [创建地址](./new-address-api)，用邮箱凭证[读取邮件](./mail-api)或[发送邮件](./send-mail-api)，使用完毕后可按需[删除地址](./delete-address)。 |
| AI Agent | 在 **邮箱设置** 中打开凭证面板，将 API 地址和邮箱凭证提供给内置 skill，即可读取解析后的邮件或回复。[Agent 配置](./agent-email) |

启用 `ENABLE_AGENT_EMAIL_INFO` 后，凭证弹窗会显示 AI Agent 接入说明。

[![AI Agent 配置与示例邮箱凭证](/screenshots/agent-zh.webp)](/screenshots/agent-zh.webp)

![邮件客户端中的 IMAP 和 SMTP 账户设置](/feature/imap.png)

## 路由、解析与扩展 {#routing-parsing-and-extensions}

- 配置 [Cloudflare Email Routing](../email-routing)，让来信到达 Worker。运营者可以在 [Worker 配置](../worker-vars) 中设置全局转发目标，或按域名、发件人及收件人匹配。
- Rust/WASM 解析 MIME 邮件与附件。需要独立解析器的集成可参阅[解析 Worker 配置](./mail_parser_wasm_worker)。
- Webhook 处理完成后，还可通过 RPC 服务绑定将邮件交给其他 Worker。[使用其他 Worker 扩展](./another-worker-enhanced)
- 前端部署支持设置 Google Ads 和访问统计。[配置 Google Ads](./google-ads) · [前端变量](../frontend-vars)

[![按域名、发件人和收件人匹配的转发规则](/screenshots/forwarding-zh.webp)](/screenshots/forwarding-zh.webp)
