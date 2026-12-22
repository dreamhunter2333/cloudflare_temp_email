# AI 邮件识别

> [!NOTE]
> 此功能从 v1.1.0 版本开始支持
>
> 本功能参考自 [Alle 项目](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54)

## 功能说明

邮件识别功能会自动分析收到的邮件内容，提取其中的重要信息，并支持两种互斥的识别模式：

| 模式 | 识别内容 | 隐私 | 依赖 |
| ---- | -------- | ---- | ---- |
| `local`（默认） | 仅**验证码** (auth_code) | 在 Worker 内用内置规则识别，邮件内容**不会发送给任何 AI 模型** | 无，零成本 |
| `ai` | 验证码、认证链接、服务链接、订阅管理链接、其他链接 | 邮件内容会发送给你 Cloudflare 账号下的 Workers AI 模型 | Workers AI 绑定 |

`ai` 模式可识别的类型：

- **验证码** (auth_code) - OTP、安全码、确认码等
- **认证链接** (auth_link) - 登录、验证、激活、重置密码链接
- **服务链接** (service_link) - GitHub、GitLab、部署通知等服务相关链接
- **订阅管理链接** (subscription_link) - 退订、管理订阅等链接
- **其他链接** (other_link) - 其他有价值的链接

提取结果会自动保存到数据库的 `metadata` 字段中，前端可以直接展示提取的验证码或链接，Telegram 推送与 Webhook 占位符也会复用该结果。

## 配置变量

| 变量名                    | 类型      | 说明                                                                                                                           | 示例                             |
| ------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT` | 文本/JSON | 是否启用邮件识别功能（总开关，两种模式都需要）                                                                                   | `true`                           |
| `AI_EXTRACT_MODE`         | 文本      | 识别模式：`local` 仅用内置规则，`ai` 优先使用 Workers AI。不填默认为 `local`，填写其他值会记录错误日志并跳过识别                        | `local`                          |
| `AI_EXTRACT_MODEL`        | 文本      | 仅 `ai` 模式生效。AI 模型名称，从[支持 JSON 模式的模型](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models)中选择 | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] 从旧版本升级
> 旧版本在配置了 Workers AI 绑定时会自动使用 AI 识别。现在不填 `AI_EXTRACT_MODE` 时默认使用本地规则，如需继续使用 AI 识别，请显式设置 `AI_EXTRACT_MODE = "ai"`。

两种模式的主要行为：

- `local` 模式即使配置了 Workers AI 绑定，也不会调用 AI
- `ai` 模式未配置 Workers AI 绑定或调用模型失败时，会记录错误日志并跳过本封邮件的识别，不会改用本地规则
- `ai` 模式下如果地址未命中 AI 提取白名单，只会跳过 Workers AI 调用，仍会改用本地规则尝试提取验证码

## 本地规则模式（local）

- 仅提取**验证码**（`auth_code`），不提取链接
- 零依赖、零成本，在 Worker 内本地完成，邮件内容不会离开 Worker
- 同时识别**邮件标题**和正文，标题中的验证码（如 `123456 is your verification code`）也能提取
- 支持中文、英文、日文、韩文，以及俄语、西班牙语、葡萄牙语、法语、德语、意大利语、土耳其语、希伯来语的常见写法，例如：
  - 关键词在前：`验证码：123456`、`Apple ID代码为：724818`、`認証コードは 123456 です`、`인증번호 [123456]`、`Ваш код: 123456`
  - 验证码在前：`123456 是您的验证码`、`116352（动态验证码）`、`G-123456 is your Google verification code`、`123456 est votre code de sécurité`
  - 关键词与验证码之间有其他词：`Your OTP for payment of Rs 5000 is 482913`
- 支持带分隔符、空格、零宽字符或全角数字的验证码（如 `123-456`、`8 4 9 2 0 1`、`K9X-4B2`、`１２３４５６`），结果会去掉分隔符和 `G-` 这类字母前缀
- 字母数字混合的验证码必须包含数字，纯字母验证码（如 `QGFDAE`）不会识别，以免把 `EXPIRED` 这类单词误判为验证码
- 自动排除：年份与 `YYYYMMDD` 日期、超过 8 位的数字（如电话号码）、小数与金额、时间、URL 和邮箱地址中的数字，以及 promo / tracking / order / reference / voucher code 等非验证码
- 没有明确关键词时，只有在验证类邮件中、且数字**单独成行**或紧跟「输入 / use / enter」时才会识别，避免把订单号、客服电话、邮编误判为验证码
- 标题最多取前 1000 个字符，与正文合并后只分析前 20000 个字符，保证大邮件的 CPU 耗时可控

## AI 模式（ai）

推荐使用 `@cf/meta/llama-3.1-8b-instruct-fast` 作为默认模型，它支持当前实现依赖的 JSON Mode，且 Cloudflare 说明 `-fast` 变体会保持可用。价格更低的 `@cf/meta/llama-3.1-8b-instruct-fp8-fast` 目前不在 JSON Mode 支持列表中，不建议用于本功能。Cloudflare 推荐的新模型 `@cf/zai-org/glm-4.7-flash` 适合多语言场景，但用于本功能前请先确认它在你的账号/区域支持结构化 JSON 输出。旧默认模型 `@cf/meta/llama-3.1-8b-instruct` 已于 2026-05-30 被 Cloudflare 弃用，不建议继续使用。

### 内容长度限制

为避免 AI 模型 token 限制，邮件内容最大处理长度为 **4000 字符**。超过此长度的邮件内容将被截断后再进行 AI 分析。

### Workers AI 绑定

需要在 `wrangler.toml` 中配置 Workers AI 绑定：

在现有 `[vars]` 中配置 `AI_EXTRACT_MODE`，并在顶层 `[ai]` 中配置 AI 绑定。

```toml
[vars]
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

或在 Cloudflare Dashboard 的 Worker 设置中添加：
- **Variable name**: `AI`
- **Type**: Workers AI

## 地址白名单（可选）

为了控制成本和资源使用，可以在 Admin 控制台的 **AI 提取设置** 页面配置地址白名单。启用后，只有命中的邮箱地址能使用 Workers AI 提取验证码，或使用站点提供的[按需摘要和翻译](#mail-processing)；后者配置为 OpenAI 或 Claude 时也受此限制。本地验证码提取规则不受限制，`ai` 模式下未命中的地址仍会回退到本地规则。

### 配置说明

- **未启用白名单**：所有邮箱地址都可使用 Workers AI 提取
- **启用白名单**：仅白名单中的邮箱地址会调用 Workers AI；未命中的地址会跳过 Workers AI，并回退到本地验证码提取

### 白名单格式

每行一个地址，支持通配符 `*` 匹配任意字符：

- **精确匹配**：`user@example.com` - 仅匹配该邮箱
- **域名通配符**：`*@example.com` - 匹配 example.com 域名下的所有邮箱
- **用户通配符**：`admin*@example.com` - 匹配 admin 开头的邮箱
- **任意位置通配符**：`*test*@example.com` - 匹配包含 test 的邮箱
- **多个通配符**：`admin*@*.com` - 匹配所有 .com 域名下 admin 开头的邮箱

### 配置示例

```text
user@example.com
*@mydomain.com
admin*@company.com
```

此配置将只对以下邮箱调用 Workers AI：
- `user@example.com`（精确匹配）
- 所有 `@mydomain.com` 的邮箱（如 `test@mydomain.com`、`admin@mydomain.com`）
- 所有 `admin` 开头的 `@company.com` 邮箱（如 `admin@company.com`、`admin123@company.com`）

## 按需摘要和翻译 {#mail-processing}

设置 `ENABLE_MAIL_PROCESSING = true` 并配置有效的 `MAIL_PROCESSING_PROVIDER` 后，邮件操作栏会显示「摘要」和「翻译」。摘要可关闭；翻译会在阅读区替换标题和正文。提示词要求模型保留 HTML 排版和链接，实际结果以模型输出为准。点击「查看原文」即可恢复。默认跟随界面语言；展开邮箱设置底部的「邮件 AI 助手」可另选翻译目标语言，仅保存在当前浏览器。打开邮件不会调用模型，不保存结果、不修改原文，也无需数据库迁移。

| 接入方式 | 配置值 | 所需配置 |
| --- | --- | --- |
| Workers AI | `workers-ai` | 给 Worker 添加 `AI` 绑定，默认模型为 `@cf/meta/llama-3.1-8b-instruct-fast`。 |
| OpenAI Chat Completions | `openai-chat` | 设置 `MAIL_PROCESSING_MODEL` 和 `MAIL_PROCESSING_API_KEY` Secret。 |
| OpenAI Responses | `openai-responses` | 设置 `MAIL_PROCESSING_MODEL` 和 `MAIL_PROCESSING_API_KEY` Secret。 |
| Claude Messages | `claude-messages` | 设置 `MAIL_PROCESSING_MODEL` 和 `MAIL_PROCESSING_API_KEY` Secret。 |

`ENABLE_MAIL_PROCESSING` 只控制站点提供的 AI 摘要和翻译服务，默认关闭，不影响 `ENABLE_AI_EMAIL_EXTRACT`。外部服务可通过 `MAIL_PROCESSING_BASE_URL` 指定 HTTPS API 前缀，例如 `https://api.openai.com/v1`；后端负责追加接口路径。

可在 Worker 设置 `MAIL_PROCESSING_SUMMARY_PROMPT` 和 `MAIL_PROCESSING_TRANSLATION_PROMPT`，分别替换两种操作的默认风格指令。实际操作和目标语言仍以请求为准。

默认由浏览器提供标题和正文。设置 `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true` 后，Worker 校验邮件归属，再读取并解析原信。模型只接收处理所需的内容，不接收原始邮件或单独的附件；HTML 可能包含链接和内嵌内容。两种模式共用 `MAIL_PROCESSING_MAX_INPUT_LENGTH`（默认 24,000 字符），仍受模型上下文和输出限制。公开部署建议启用地址白名单和 Worker 限流；AI 请求不计入现有的 IP 共享日配额。

站点模型共用后台 **AI 提取设置** 的地址白名单。未启用白名单时，所有邮箱可使用站点模型；启用白名单时，只有命中的邮箱才能使用站点模型。站点模型和提示词通过 Worker 配置。

### 浏览器自定义模型 {#custom-mail-models}

设置 `ENABLE_CUSTOM_MAIL_PROCESSING = true` 后，可在 **邮箱设置 → 邮件 AI 助手** 中配置自定义模型。有权限的邮箱默认使用站点模型。保存自定义模型后，摘要和翻译优先使用自定义模型；移除后恢复站点模型。开关默认关闭，不要求先配置站点模型。若 Worker 无法确认已配置的站点模型的使用权限，则暂停开放自定义模型，直到可以重新确认。不改变原有白名单和自动验证码提取。

点击「配置模型」，选择 OpenAI Chat Completions、OpenAI Responses 或 Claude Messages，填写 HTTPS API 地址（必要时带版本前缀）、模型名和专用 API Key。配置按邮箱保存在浏览器，密钥只保留在当前标签页会话中。请使用可信服务，避免使用长期主密钥。

默认在点击「摘要」或「翻译」时由浏览器直接向模型发送主题和正文。直连要求模型服务通过 CORS 允许本站来源及对应协议的请求头。HTML 翻译复用原有阅读器并要求模型保留链接和排版，实际结果取决于模型。

在 HTTPS 站点上使用服务端代理无需额外配置兼容性标志。同一 Cloudflare 区域内的请求沿用 Worker 现有路由，可能直接访问源站。

由用户填写模型的公网 HTTPS 域名。服务端代理不支持直接填写 IP 或本地域名。浏览器先通过 `GET /api/mails/custom-model?baseUrl=...` 检查代理和地址，再通过 `POST /api/mails/:mail_id/custom-model` 提交邮件内容和密钥。Worker 代发前会校验地址和邮件归属，不跟随重定向，不存储、不缓存、不记录内容或密钥。代理不可用时，取消勾选「使用服务端代理」并保存即可改用直连，不会自动切换。

## AI 发件审核 {#send-review}

启用后，疑似钓鱼、冒充第三方、诈骗或群发垃圾邮件会在投递前被拦截，不走备用通道，不扣发件余额。管理员发件和系统验证码豁免。

所选服务会收到收发双方的显示名、主题和正文。去除图片后保留的 HTML 文字即使被隐藏也会参与审核。SVG 图片内的文字随图片一起移除。Clef 分数 ≥ 0.8 视为高风险。审核失败、模型调用超时（15 秒）、触发限流或输入 JSON 超过 24,000 字符时也会阻止发送。

仅审核用户主动发件，自动回复不参与审核。Worker 先去掉 HTML 图片并保留链接地址，再检查长度。没有剩余文字或链接时拒发。通过后按原样投递。审核服务暂不可用时返回 HTTP 503（SMTP 451）。

[`AI_SEND_REVIEW_*`](../worker-vars) · `workers-ai` (`AI`) · `openai-chat` · `openai-responses` · `claude-messages`

发件审核无需更改收件提取模式 `AI_EXTRACT_MODE`。将以下变量加入 `wrangler.toml` 已有的 `[vars]` 段。

```toml
ENABLE_AI_SEND_REVIEW = true
AI_SEND_REVIEW_PROVIDER = "workers-ai"
AI_SEND_REVIEW_MODEL = "@cf/cloudflare/clef-flash"
```

使用 Workers AI 时，复用名为 `AI` 的绑定。若尚未配置，请在顶层添加以下独立的 `[ai]` 段。

```toml
[ai]
binding = "AI"
```
