# Worker 变量说明

> [!NOTE] 注意
> 通过 CLI 部署时的写法请参考 `worker/wrangler.toml.template`

## 默认值与示例值

表格分别列出“是否必填”“默认值/未配置时”和“示例”。必填变量必须按部署环境配置；其他变量的默认值表示 Worker 运行时在未配置该变量时的实际行为，不代表 `wrangler.toml.template` 中的示例配置。

除非对应条目或补充说明明确写了其他回退行为，`文本/JSON` 类型的布尔变量只有布尔值 `true` 或字符串 `"true"` 才会启用；不填写时按 `false` 处理。因此，未配置的 `ENABLE_*` 功能默认关闭，未配置的 `DISABLE_*` 限制默认不生效。字符串、数字、数组和对象的未配置行为以各条目说明为准。

## 基础变量

| 变量名                     | 类型        | 是否必填 | 说明                                       | 默认值/未配置时 | 示例                                 |
| -------------------------- | ----------- | -------- | ------------------------------------------ | --------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | 是       | 用于临时邮箱的所有域名，支持多个域名       | 无              | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET`               | 文本/Secret | 是       | 用于签名 JWT 的密钥，JWT 用于登录鉴权。请使用随机字符串，例如通过 `openssl rand -hex 32` 生成 | 无 | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | 否       | 管理后台密码；不配置时禁用管理员密码登录   | `[]`            | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | 文本/JSON   | 否       | 拦截用户系统接口，隐藏前端用户界面         | `false`         | `true` |
| `ENABLE_USER_CREATE_EMAIL` | 文本/JSON   | 否       | 是否允许用户创建邮箱                       | `false`         | `true` |
| `ENABLE_USER_DELETE_EMAIL` | 文本/JSON   | 否       | 是否允许用户删除邮件                       | `false`         | `true` |
| `ENABLE_MAIL_READ_STATUS`  | 文本/JSON   | 否       | 启用邮件已读/未读状态。启用前需要升级数据库 Schema | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | 否 | [新邮件通知](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | 否 | Web Push · 公钥 | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | 否 | Web Push · 私钥 | — | Base64url |
| `VAPID_SUBJECT` | Text | 否 | Web Push · 联系地址 | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | 文本/JSON   | 否       | 启用[站点 AI 服务](./feature/ai-extract#mail-processing)提供的按需摘要和翻译，不影响自动提取 | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | 文本/JSON | 否 | 允许所有邮箱在[浏览器中配置模型](./feature/ai-extract#custom-mail-models) | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | 文本/JSON | 否 | 摘要和翻译时由 Worker 读取并解析原信，不使用浏览器上传的内容 | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | 文本/JSON | 否 | 两种模式共用的模型输入字符上限，最多 120,000；仍受模型自身限制 | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | 文本       | 功能开启时 | 按需摘要和翻译的站点模型服务 | 无 | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | 文本        | 外部 API 必填 | 邮件摘要和翻译使用的模型 | 仅 Workers AI 有默认模型 | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | 文本        | 否       | 外部服务的 HTTPS API 前缀 | 对应服务的默认地址 | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | Secret      | 外部 API 必填 | 所选服务的 API 密钥 | 无 | 设置为 Worker Secret |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | 文本 | 否 | 自定义摘要指令 | 内置指令 | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | 文本 | 否 | 自定义翻译指令 | 内置指令 | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | 文本/JSON   | 否       | [AI 发件审核](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | 文本 | 否 | 审核服务 | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | 文本 | 外部 API 必填 | 审核模型 | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | 文本        | 否       | 外部服务的 HTTPS API 前缀 | 对应服务的默认地址 | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | Secret      | 外部 API 必填 | 所选服务的 API 密钥 | 无 | 设置为 Worker Secret |
| `AI_SEND_REVIEW_PROMPT` | 文本 | 否 | 附加审核规则 | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY`    | 文本/JSON   | 否       | 启用邮箱过期时间（`expiresAt`）、鉴权过期校验及定时清理。启用前需先升级数据库至 `v0.0.11`；关闭后暂停校验与清理，不会清除已保存的过期时间 | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | 文本/JSON   | 否       | 启用兑换码页面、用户兑换 API 和管理端兑换码功能 | `false` | `true` |
| `REDEEM_CODE_URL`          | 文本        | 否       | 获取兑换码的外部平台链接                   | 空，不展示入口  | `https://example.com/redeem-codes` |

> [!IMPORTANT] DOMAINS 与 DEFAULT_DOMAINS 必须先在 Cloudflare 配置好
> 这里填写的所有域名（包括下文「邮箱相关变量」里的 `DEFAULT_DOMAINS`、`USER_ROLES.domains`、`RANDOM_SUBDOMAIN_DOMAINS` 等）必须是你**已经在 Cloudflare Email Routing 中启用并完成邮件 DNS 记录下发**的域名。Worker 部署完成后，还需要把该域名的 Catch-all 规则绑定到这个 Worker，否则邮件无法投递到 Worker。
> 配置步骤见 [Cloudflare Email Routing](/zh/guide/email-routing)。

## 后台相关变量

| 变量名                         | 类型      | 是否必填 | 说明                                 | 默认值/未配置时 | 示例             |
| ------------------------------ | --------- | -------- | ------------------------------------ | --------------- | ---------------- |
| `PASSWORDS`                    | JSON      | 否       | 网站私有密码，须为字符串数组（Secret 也需填写 JSON 数组）；格式错误返回 `500 / Invalid PASSWORDS configuration`，不会关闭密码保护 | 未配置、空字符串或过滤空密码后为空：公开访问 | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | 否       | Admin API IP 白名单，配置后所有 `/admin/*` 请求仅允许列表中的 IP | `[]`，不限制来源 IP | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | 文本/JSON | 否       | 警告：跳过管理后台的密码或用户检查   | `false`         | `true`           |

`ADMIN_API_IP_WHITELIST` 未配置或为空数组时不限制来源 IP。配置后，它会同时限制管理员密码和 Admin 用户令牌访问，只信任 Cloudflare 提供的 `CF-Connecting-IP`，缺少该请求头也会拒绝访问。

## 邮箱相关变量

| 变量名                                | 类型      | 是否必填 | 说明                                                                                                                              | 默认值/未配置时 | 示例                                      |
| ------------------------------------- | --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------- |
| `PREFIX`                              | 文本      | 否       | 新建 `邮箱名称` 的默认前缀                                                                                                        | 空，不加前缀    | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | 数字      | 否       | `邮箱名称` 的最小长度                                                                                                             | `1`             | `1`                                       |
| `MAX_ADDRESS_LEN`                     | 数字      | 否       | `邮箱名称` 的最大长度                                                                                                             | `30`            | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | 文本/JSON | 否       | 禁用自定义邮箱地址名称，如果设置为 true，则用户无法输入自定义邮箱名称，将由后台自动生成                                           | `false`         | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | 文本/JSON | 否       | 设为 `true` 时停止单地址及用户批量的主动保活刷新，并禁用内置手动和定时不活跃地址清理。地址初始时间、密码操作及其他清理规则不变     | `false`         | `true` |
| `ADDRESS_CHECK_REGEX`                 | 文本      | 否       | `邮箱名称` 的正则表达式，只用于检查                                                                                                | 空，不检查      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | 文本      | 否       | `邮箱名称` 替换非法符号的正则表达式，不在其中的符号将被替换；需谨慎使用，有些符号可能导致无法收件                                 | `[^a-z0-9]`     | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | 否       | 默认用户可用的域名（未登录或未分配角色的用户）                                                                                    | 回退到 `DOMAINS` | `["awsl.uk", "dreamhunter2333.xyz"]`     |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | 文本/JSON | 否       | 创建新地址时是否优先使用默认域名；开启后，未指定域名时使用第一个域名，主要用于 Telegram Bot 场景                                  | `false`         | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | 文本/JSON | 否     | 是否允许创建邮箱 API 使用“基础域名后缀匹配”。开启后，如果允许域名里有 `example.com`，则 `/api/new_address` 与 `/admin/new_address` 可以接受 `foo.example.com`、`a.b.example.com` 这类子域名 | `false`（后台也未设置时） | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | 否       | 允许使用随机或手动子域名的基础域名列表，随机模式可把 `name@abc.com` 创建成 `name@随机串.abc.com`                                  | `[]`，禁用      | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | 数字      | 否       | 随机子域名长度，范围 `1-63`                                                                                                       | `8`             | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | 否       | 对于中文域名，可以使用 DOMAIN_LABELS 显示域名的中文展示名称                                                                       | `[]`，显示原域名 | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | 文本/JSON | 否       | 允许自动回复邮件。发件人过滤（`source_prefix`）支持三种模式：留空匹配所有发件人、填写前缀进行 `startsWith` 匹配、使用 `/regex/` 语法进行正则匹配（如 `/@example\.com$/`） | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | 数字/文本 | 否       | 默认发送邮件余额；当值大于 `0` 时，用户打开前端设置页或首次发送邮件时会自动初始化该额度                                            | `0`             | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | 文本/JSON | 否 | 仅向已绑定注册账号的邮箱发放默认发件额度。 | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | 文本/JSON | 否       | 启用邮箱地址密码功能，启用后创建新地址时会自动生成密码，并支持密码登录和修改                                                      | `false`         | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | 文本/JSON | 否       | 仅在 `ENABLE_ADDRESS_PASSWORD=true` 时生效；登录页仅显示密码登录，各创建、登录及授权入口签发可续期的 30 天邮箱 JWT。旧凭据、登录链接和 API 访问仍兼容。见[邮箱会话](./feature/mail-api#邮箱密码登录-jwt-的鉴权与续期) | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | 文本/JSON | 否       | 是否在前端“地址凭证与连接方式”弹窗中展示 AI Agent 接入信息（Address JWT、parsed-mail API、skill 链接）                             | `false`         | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | 否       | 在前端“地址凭证与连接方式”弹窗中展示 SMTP/IMAP 代理连接信息；仅用于展示给用户，不会启动代理服务，代理服务仍需单独部署               | 空，不展示      | 见下方示例                                |
| `SEND_MAIL_DOMAINS`                   | JSON      | 否       | 限制 `SEND_MAIL` binding 可用于哪些发件域名                                                                                        | `[]`，允许所有域名 | `["example.com", "mail.example.com"]`   |

> [!NOTE]
> `DEFAULT_DOMAINS` 未配置或配置为空数组时，会回退使用 `DOMAINS`。
>
> `RANDOM_SUBDOMAIN_DOMAINS` 定义前端随机及手动子域名模式共同使用的基础域名范围，不会自动帮你
> 创建 Cloudflare 侧的子域名路由。
>
> 要让 `name@<随机>.abc.com` 这种随机子域名地址真的能收到邮件，**必须在基础域名的 DNS 中为
> `*` 子域添加通配 MX 记录**：把基础域名上现有的每一条 MX 记录都复制到 `*` 主机名上，
> 并保留 priority 与 target；Email Routing 子域不继承父域配置，详见 Cloudflare 的
> [Email Routing — Subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> 文档、[#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) 与
> [配置子域名邮箱](/zh/guide/feature/subdomain)。
>
> 子域名地址通常更适合收件；如果要发件，仍建议优先使用主域名。
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` 与上述前端模式独立：它允许 API 调用方在其他允许的
> 基础域名下**直接指定** `foo.example.com` 这类子域名。
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` 的优先级为：当 env 明确设置为 `false` 时，全局硬禁用；
> 其他情况下优先使用后台持久化设置，后台未设置时再回退到 env 值。
>
> 管理后台提供三种显式状态：**跟随环境变量**、**强制开启**、**强制关闭**。当你选择
> “跟随环境变量”并保存时，会清空后台覆盖，恢复到“未设置”的回退行为。
>
> `SEND_MAIL_DOMAINS` 只影响 `SEND_MAIL` binding 的兜底发信路径和 `/admin/send_mail_by_binding`。
> 它不影响 Resend、SMTP、`verifiedAddressList` 等其他发信通道。
>
> `SMTP_IMAP_PROXY_CONFIG` 示例：
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> SMTP 与 IMAP 可以使用不同主机名，便于反向代理或不同端口映射。

## 接受邮件相关变量

| 变量名                          | 类型      | 是否必填 | 说明                                                                       | 默认值/未配置时 | 示例                       |
| ------------------------------- | --------- | -------- | -------------------------------------------------------------------------- | --------------- | -------------------------- |
| `BLACK_LIST`                    | 文本      | 否       | 发件人关键词，以逗号分隔。对 SMTP 信封发件人和 `From` 中的每个地址做区分大小写的子串匹配，忽略显示名称。命中时默认拒收，也可[移至垃圾箱](./feature/admin#received-email-sender-blocklist)。 | 空，不拦截 | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | 文本/JSON | 否       | 是否启用垃圾邮件检查，配合下列两个列表使用                                 | `false`         | `true`                     |
| `JUNK_MAIL_CHECK_LIST`          | JSON      | 否       | 存在性检查；已注册的失败/错误结果判定为垃圾邮件，`none` 和 SPF/DKIM `neutral` 按不存在处理 | `[]` | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | 否       | 强制通过检查；每一项都必须明确返回 `pass`，否则判定为垃圾邮件              | `[]`            | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | 否       | 全局转发地址列表，仅支持外部地址，通过 Cloudflare 转发，不走站内收件流程   | `[]`，不转发    | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | 文本/JSON | 否       | 如果附件大小超过 2MB，则删除附件，邮件可能由于解析而丢失一些信息           | `false`         | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | 文本/JSON | 否       | 移除所有附件，邮件可能由于解析而丢失一些信息                               | `false`         | `true`                     |
| `ENABLE_MAIL_GZIP`              | 文本/JSON | 否       | 启用后新邮件将 Gzip 压缩存储到 `raw_blob` 字段，可节省 D1 数据库空间。已有明文 `raw` 数据自动兼容读取。**启用前请先执行数据库迁移（`Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema` 或 `POST /admin/db_migration`），确保 `raw_blob` 列已创建。该功能会增加压缩/解压 CPU 开销，建议使用 Cloudflare Worker 付费 Plan 再开启。** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS`        | 文本/JSON | 否       | 启用后，原文（或 Gzip 压缩后）超过 1,000,000 字节的新邮件分片存入 `raw_mail_chunks` 表，避免超出 D1 单行 2MB 限制而无法保存。**仅启用此功能时需要执行数据库迁移（`Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema` 或 `POST /admin/db_migration`）；迁移前即使开启也按原方式写入。** 关闭后新邮件恢复原有写入方式，已分片的邮件仍可正常读取 | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | 数字      | 否       | 内置邮件、发件箱及地址清理任务的单次处理上限，有效范围 `1-5000`。较小值可降低单次 D1 压力，较大值可加快积压数据清理 | `3000` | `3000` |

> [!NOTE]
> 认证结果遵循各自规范：SPF `none` 表示没有可检查的域名或 SPF 记录，SPF `neutral` 必须与 `none` 相同处理；DKIM `none` 表示邮件未签名，DKIM `neutral` 同样按未签名处理；DMARC `none` 表示没有适用的 DMARC 策略。未注册结果和不支持的方法版本也会被忽略。`JUNK_MAIL_CHECK_LIST` 将这些结果视为认证方法不存在，`JUNK_MAIL_FORCE_PASS_LIST` 仍只接受明确且受支持的 `pass`
>
> `ENABLE_MAIL_GZIP` 会增加邮件写入压缩与读取解压的 CPU 消耗，免费版 Worker 更容易触发 CPU 限制，建议付费 Plan 再开启
>
> `垃圾邮件检查` 和 `移除附件功能` 需要解析邮件，免费版 CPU 有限，可能会导致大邮件解析超时
>
> 如果你想解析邮件能力更强
>
> 参考 [配置 worker 使用 wasm 解析邮件](/zh/guide/feature/mail_parser_wasm_worker)

## webhook 相关变量

| 变量名           | 类型      | 是否必填 | 说明                                  | 默认值/未配置时 | 示例               |
| ---------------- | --------- | -------- | ------------------------------------- | --------------- | ------------------ |
| `ENABLE_WEBHOOK` | 文本/JSON | 否       | 是否启用 webhook                      | `false`         | `true`             |
| `FRONTEND_URL`   | 文本      | 否       | 前端地址，用于发送 webhook 的邮件 URL | 空              | `https://xxxx.xxx` |
| `BACKEND_URL`    | 文本      | 否       | 后端公网根地址，用于附件签名链接      | 空，附件 URL 为空 | `https://temp-email-api.example.com` |

> [!NOTE]
> webhook 功能需要解析邮件，免费版 CPU 有限，可能会导致大邮件解析超时
>
> 如果你想解析邮件能力更强
>
> 参考 [配置 worker 使用 wasm 解析邮件](/zh/guide/feature/mail_parser_wasm_worker)

## 用户相关变量

| 变量名                                | 类型      | 是否必填 | 说明                                                                     | 默认值/未配置时 | 示例    |
| ------------------------------------- | --------- | -------- | ------------------------------------------------------------------------ | --------------- | ------- |
| `USER_DEFAULT_ROLE` | 文本 | 否 | 新用户的默认角色，适用于启用邮件验证的注册，也适用于首次 OAuth2 登录。不要设置为 `ADMIN_USER_ROLE`。 | 空，不分配角色 | `vip` |
| `ADMIN_USER_ROLE`                     | 文本      | 否       | 管理员角色配置；用户角色等于 `ADMIN_USER_ROLE` 时可访问管理后台          | 空，不授予角色管理权限 | `admin` |
| `USER_ROLES`                          | JSON      | 否       | 自定义用户角色列表；`role` 是自定义名称，`vip` 和 `admin` 仅为示例       | `[]`            | 见下方  |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | 文本/JSON | 否       | 禁用匿名用户创建邮箱；开启后，用户只能在登录后创建邮箱地址               | `false`         | `true`  |
| `NO_LIMIT_SEND_ROLE`                  | 文本      | 否       | 可以无限发送邮件的角色，多个角色使用逗号分隔 `vip,admin`                 | 空，所有角色均检查额度 | `vip` |

> [!NOTE] USER_ROLES 用户角色配置说明
>
> - `role` 名称由部署者自定义；示例中的 `vip`、`admin` 不是固定角色。`USER_DEFAULT_ROLE`、`ADMIN_USER_ROLE` 和 `NO_LIMIT_SEND_ROLE` 通过相同的角色名称引用这里的配置
> - 如果 `domains` 为空将使用 `DEFAULT_DOMAINS`；如果 `DEFAULT_DOMAINS` 也为空，则继续回退到 `DOMAINS`
> - 如果 prefix 为 null 将使用默认前缀, 如果 prefix 为空字符串将不使用前缀
>
> 通过用户界面部署时 `USER_ROLES` 请配置为此格式 `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> CLI 部署时 `USER_ROLES` 请参考 `worker/wrangler.toml.template` 配置为此格式 `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## 网页相关变量

| 变量名                     | 类型        | 是否必填 | 说明                                             | 默认值/未配置时 | 示例                  |
| -------------------------- | ----------- | -------- | ------------------------------------------------ | --------------- | --------------------- |
| `DEFAULT_LANG`             | 文本        | 否       | Worker 错误信息默认语言，支持 `zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`          | 通用接口回退 `en`；Telegram 回退 `zh` | `zh` |
| `TITLE`                    | 文本        | 否       | 自定义前端页面网站标题，支持 HTML                | 使用内置多语言标题 | `Custom Title`      |
| `ANNOUNCEMENT`             | 文本        | 否       | 自定义前端页面公告，支持 HTML                    | 空，不显示      | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | 文本/JSON   | 否       | 是否总是显示公告（即使无更改）                   | `false`         | `true`                |
| `COPYRIGHT`                | 文本        | 否       | 自定义前端界面页脚文本，支持 HTML                | `Dream Hunter`  | `Custom Copyright`    |
| `ADMIN_CONTACT`            | 文本        | 否       | 管理员联系方式，可配置任意字符串                 | 空，不显示      | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | 文本/JSON   | 否       | 是否全局隐藏 GitHub 链接                         | `false`，显示   | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | 文本/JSON | 否     | 是否仅对普通用户隐藏 GitHub 链接，管理员仍显示   | `false`，显示   | `true`                |
| `STATUS_URL`               | 文本        | 否       | 状态监控页面 URL，配置后显示 Status 菜单按钮     | 空，不显示      | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | 文本/Secret | 否       | Turnstile 人机验证配置（用于新建邮箱、注册验证码等） | 空，关闭相关验证 | `xxx`              |
| `CF_TURNSTILE_SECRET_KEY`  | 文本/Secret | 否       | Turnstile 人机验证配置（用于新建邮箱、注册验证码等） | 空，关闭相关验证 | `xxx`              |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | 文本/JSON | 否   | 启用全局登录表单的 Turnstile 人机验证（管理员登录、用户登录、邮箱密码登录），需同时配置上述 Turnstile 密钥 | `false` | `true` |

## Telegram Bot 相关变量

| 变量名              | 类型      | 是否必填 | 说明                                                                   | 默认值/未配置时 | 示例  |
| ------------------- | --------- | -------- | ---------------------------------------------------------------------- | --------------- | ----- |
| `TELEGRAM_WEBHOOK_SECRET` | 密钥 | 否 | 校验 Telegram Webhook 推送。旧部署可暂不配置。 [Telegram](./feature/telegram.md#webhook-authentication) | — | — |
| `TG_MAX_ADDRESS`    | 数字      | 否       | Telegram Bot 最多绑定邮箱数量                                          | `5`             | `5`   |
| `TG_BOT_INFO`       | 文本      | 否       | 预定义的 Bot 信息可以降低 webhook 延迟                                 | 空，运行时查询  | `{}`  |
| `TG_ALLOW_USER_LANG`| 文本/JSON | 否       | 是否允许用户通过 `/lang` 命令切换语言                                 | `false`         | `true`|
| `ENABLE_TG_PUSH_ATTACHMENT`| 文本/JSON | 否 | 是否启用 Telegram 推送邮件附件，单文件限制 50MB                       | `false`         | `true`|

> [!NOTE]
> Telegram 功能需要解析邮件，免费版 CPU 有限，可能会导致大邮件解析超时
>
> 如果你想解析邮件能力更强
>
> 参考 [配置 worker 使用 wasm 解析邮件](/zh/guide/feature/mail_parser_wasm_worker)

## 邮件转发相关变量

Admin 或 `SUBDOMAIN_FORWARD_ADDRESS_LIST` 规则将转发目标设为 `DOMAINS` 中域名下的地址，即可复用收件流程入库并独立提取和推送，但不再转发或自动回复；未知地址仍按原收件配置决定是否拒收。默认保留原邮件；规则可开启“转发成功后删除原邮件”，在收件流程最后删除本次原件。`FORWARD_ADDRESS_LIST` 仅支持通过 Cloudflare 转发到外部地址，不走站内收件流程。无需数据库迁移。

| 变量名                            | 类型 | 是否必填 | 说明                                                                                                       | 默认值/未配置时 | 示例   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------------------------- | --------------- | ------ |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | 否       | 子域名/规则转发配置，支持按域名和来源地址正则过滤转发                                                       | `[]`，不转发    | 见下方 |

> [!NOTE] SUBDOMAIN_FORWARD_ADDRESS_LIST 配置说明
>
> v1.2.0 新增 `sourcePatterns` 和 `sourceMatchMode` 字段，支持按发件人地址正则过滤转发：
>
> - `domains`: 目标域名列表，为空则匹配所有域名
> - `forward`: 转发目标地址
> - `deleteOriginal`: 该规则转发成功后，在收件流程最后删除原邮件（可选，默认 `false`；自转发或失败不删除，删除后原邮件及其附件链接失效）
> - `sourcePatterns`: 来源地址正则表达式列表（可选）
> - `sourceMatchMode`: 匹配模式，`any`(任一匹配，默认) 或 `all`(全部匹配)
> - `recipientPatterns`、`recipientMatchMode`: 可选的收件人正则列表和 `any`（默认）/ `all` 匹配模式，沿用来源正则的行为
>
> 域名、发件人和收件人条件需同时满足，空条件不限制。正则不区分大小写，匹配完整信封地址，而非 MIME 邮件头。例如 `{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}` 可将收件地址包含 `admin` 的邮件转发至站内管理员邮箱；原收件地址未注册时，需关闭“禁止接收未知地址邮件”。既有拒收、转发和删除行为不变，无需数据库迁移。
>
> 转发正则最长 200 字符。仍应检查正则是否存在高开销回溯，长度限制本身无法防止 ReDoS。
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## 其他变量

| 变量名                  | 类型      | 是否必填 | 说明                                                                                                                                                                              | 默认值/未配置时 | 示例    |
| ----------------------- | --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------- |
| `ENABLE_ANOTHER_WORKER` | 文本/JSON | 否       | 是否开启其他 Worker 处理邮件                                                                                                                                                      | `false`         | `true`  |
| `ANOTHER_WORKER_LIST`   | JSON      | 否       | - 其他 Worker 处理邮件的配置，可以配置多个其他 Worker <br/> - 通过关键词筛选，调用对应绑定的 Worker 方法（默认方法名为 `rpcEmail`）<br/> - `keywords` 必填，否则 Worker 不会被触发 | `[]` | 见下方 |

> [!NOTE]
> `ANOTHER_WORKER_LIST` 的配置示例
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> #
> ```
