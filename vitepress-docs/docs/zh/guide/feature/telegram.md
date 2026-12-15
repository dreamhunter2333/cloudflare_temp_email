# 配置 Telegram Bot

试用地址：[@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning 注意
worker 默认的 `worker.dev` 域名的证书是不被 telegram 支持的，配置 Telegram Bot 请使用自定义域名
:::

> [!NOTE]
> 如果要使用 Telegram Bot, 请先绑定 `KV`
>
> 如果不需要 Telegram Bot, 可跳过此步骤
>
> 如果你想 Telegram 的解析邮件能力更强，参考 [配置 worker 使用 wasm 解析邮件](./mail_parser_wasm_worker)

## Telegram Bot 配置

请先创建一个 Telegram Bot，然后获取 `token`，然后执行下面的命令，将 `token` 添加到 secrets 中

> [!NOTE]
> 如果你觉得麻烦，也可以直接明文放在 `wrangler.toml` 中 `[vars]` 下面，但是不推荐这样做

如果你是通过 UI 部署的，可以在 Cloudflare 的 UI 界面中添加到 `Variables and Secrets` 下面

```bash
# 切换到 worker 目录
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### Webhook 请求校验 {#webhook-authentication}

将独立的 `TELEGRAM_WEBHOOK_SECRET` 保存为 Worker Secret。密钥长度为 1–256 个字符，只允许英文字母、数字、下划线和连字符，可以用 32 字节随机值的十六进制表示。新 Bot 先配置密钥，再点击 **初始化**。

未设置此 Secret 或值为空字符串时，已有 Bot 按原流程运行。要启用校验，请设置 Worker Secret，再点击 **初始化**。也可以先通过 Telegram 的 `setWebhook` 用同一个 `secret_token` 重新注册现有 URL，再设置 Worker Secret。请保留待推送消息，不设置 `drop_pending_updates`。切换期间，密钥缺失或不匹配的推送可能收到 HTTP 401。Telegram 会重试失败的推送，未送达的更新最多保留 24 小时。

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot

- 可设置白名单用户
- 点击`初始化`即可完成配置。
- 点击`查看状态`，可以查看当前配置的状态。

![telegram](/feature/telegram.png)

## 语言切换功能

> [!NOTE]
> 此功能从 v1.2.0 版本开始支持

用户可通过 `/lang <语言代码>` 设置语言偏好。 `zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`.

### 启用语言切换

需要在 worker 变量中配置 `TG_ALLOW_USER_LANG = true` 才能启用此功能。

### 使用方法

- `/lang zh` - 切换为中文
- `/lang en` - 切换为英文
- `/lang` - 查看当前语言设置

语言偏好会保存到 KV 中，每个用户可以独立设置。

## 每用户邮件推送

Telegram Bot 支持 **每用户独立推送**，用户绑定地址后，该地址收到的邮件会自动推送给对应用户。

### 用户操作流程

1. 在 Telegram 中找到你部署的 Bot
2. 使用 `/new [name@domain]` 创建新邮箱地址，或使用 `/bind <credential>` 绑定已有地址
3. 绑定后，该地址收到邮件时会 **自动推送通知给你**
4. 使用 `/address` 查看已绑定的地址列表
5. 使用 `/unbind <address>` 解绑地址

> [!TIP]
> 每个用户最多可绑定 `TG_MAX_ADDRESS`（默认 5）个地址

### 绑定站点账号（`/login`、`/logout`）

可以将当前 Telegram 会话绑定到站点用户账号，让 Bot 直接操作该账号已绑定的邮箱：

- `/login <user_token>` — 使用站点账号的 **User JWT**（`POST /user_api/login` 返回的 `jwt`，或前端用户中心中显示的 token）绑定当前 Telegram 会话。必须是未过期的 User JWT，Address JWT 会被拒绝。绑定成功后 Bot 会回复账号邮箱。
- `/logout` — 解除当前 Telegram 会话与站点账号的绑定，并清理其已绑定邮箱的推送归属。

绑定后，`/new`、`/address`、`/bind`、`/unbind`、`/delete`、`/mails` 以及 Mini App 都使用站点账号绑定的邮箱（`users_address`）：

- `/new` 通过与用户端相同的邮箱创建流程创建邮箱：需要启用 `ENABLE_USER_CREATE_EMAIL`，使用站点用户的角色域名/前缀，执行角色/全局邮箱数量限制，自动绑定到站点用户，并同步 Telegram 推送。
- `/bind <credential>` 将已有邮箱绑定到站点用户（会检查邮箱数量限制）；`/unbind <address>` 解除站点用户与邮箱的绑定；`/delete <address>` 删除该邮箱。
- Telegram 推送通过绑定账号的 `users.telegram_id` 同步；一个 Telegram 会话同一时间只能绑定一个站点用户，一个站点用户只保存一个 `telegram_id`。

未绑定时，Bot 保持上面描述的旧版 KV 绑定行为（最多 `TG_MAX_ADDRESS` 个地址，默认 5，绑定信息保存在 KV 中）。

### 全局推送

管理员可以在后台 `设置` -> `Telegram` 页面开启 **全局邮件推送**，将所有邮件推送给指定的 Telegram 用户 ID 列表。

- `enableGlobalMailPush`: 是否开启全局推送
- `globalMailPushList`: 接收全局推送的 Telegram 用户 ID 列表

> [!NOTE]
> 全局推送和每用户推送可以同时生效。如果某地址已绑定用户，同时该用户也在全局推送列表中，则会收到两条通知。

### 附件推送

> [!NOTE]
> 此功能从 v1.5.0 版本开始支持

设置 `ENABLE_TG_PUSH_ATTACHMENT = true` 后，附件会通过 Telegram 媒体组发送。媒体组至少需要两个文件；单个附件或最后只剩一个的批次目前不会发出。

- 单个附件大小限制 50MB（Telegram Bot API 限制），超过的附件会被跳过
- 多附件通过 `sendMediaGroup` 批量发送，每批最多 6 个
- 第一个附件会附带邮件发件人和主题信息作为 caption

## Mini App

可以通过命令行部署，或者 UI 界面部署

### UI 部署

修改下方的 `telegram-frontend.zip` 后，参照 [Pages 控制台上传步骤](/zh/guide/ui/pages) 部署该压缩包。

> [!NOTE]
> 从这里下载 zip, [telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> 修改压缩包里面的 index-xxx.js 文件 ，xx 是随机的字符串
>
> 搜索 `https://temp-email-api.xxx.xxx` ，替换成你worker 的域名，然后部署新的zip文件

### 命令行部署

```bash
cd frontend
pnpm install
```

首次部署时，从 `.env.example` 创建 `frontend` 中的 `.env.prod`。请选择适合当前终端的命令。

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

构建前编辑 `.env.prod`，设置 `VITE_IS_TELEGRAM=true`，并将示例 `VITE_API_BASE` 替换为已部署 Worker 的 HTTPS 地址，末尾不加斜杠。

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

将 `YOUR_TELEGRAM_PAGES_PROJECT` 替换为小程序专用的 Pages 项目名。 将小程序专用 Pages 项目的生产分支设为 `production`。下面两种部署命令都指向该分支。

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Windows 用户请注意：`npm scripts` 中的 `VITE_IS_TELEGRAM=true` 内联环境变量写法在 Windows 上不生效。
> 请在 `.env.prod` 文件中手动设置 `VITE_IS_TELEGRAM=true`，然后使用普通的 build 命令代替：
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- 部署完成后，请在 admin 后台的 `设置` -> `电报小程序` 页面 `电报小程序 URL` 中填写网页 URL。
- 请在 `@BotFather` 处执行 `/setmenubutton`，然后输入你的网页地址，设置左下角的 `Open App` 按钮。
- 请在 `@BotFather` 处执行 `/newapp` 新建 app 来注册 mini app。
