# Cloudflare Worker 後端

> [!warning] 注意
> `worker.dev` 域名在中國無法訪問，請自定義域名

## 初始化專案

```bash
cd worker
pnpm install
test -e wrangler.toml || cp wrangler.toml.template wrangler.toml
```

## 建立 KV 快取

> [!NOTE]
> 如果你要啟用註冊使用者功能，並需要傳送郵件驗證，則需要建立 `KV` 快取, 不需要可跳過此步驟
> 如果需要 Telegram Bot，需要建立 `KV` 快取，不需要可跳過此步驟

透過命令列建立 KV 快取，或者在 Cloudflare 控制檯建立，然後複製對應配置到 `wrangler.toml` 檔案中

```bash
wrangler kv namespace create DEV --binding KV
```

## 修改 `wrangler.toml` 配置檔案

> [!NOTE] 注意
> 更多變數的配置請檢視 [worker變數說明](/zh-Hant/guide/worker-vars)

部署前編輯 `wrangler.toml`。在 `[[d1_databases]]` 中保留 `binding = "DB"`，填入新建 D1 的名稱和 ID。設定 `DOMAINS`，並用隨機值替換示例 `JWT_SECRET`，可用 `openssl rand -hex 32` 生成。如果啟用 `ADMIN_PASSWORDS` 或 `PASSWORDS`，請設定自己的密碼。 把 `DEFAULT_DOMAINS` 改成 `DOMAINS` 中的實際預設域名，或設為 `[]` 以使用 `DOMAINS` 全部域名。

```toml
name = "cloudflare_temp_email"
main = "src/worker.ts"
compatibility_date = "2024-09-23"
compatibility_flags = [ "nodejs_compat" ]

# 如果你想使用自定义域名，你需要添加 routes 配置
# 将 pattern 替换为你自己的域名，该域名需要已添加到你的 Cloudflare 账户中
# 配置后 Worker 将通过该自定义域名提供服务，而非默认的 *.workers.dev 域名
# routes = [
#  { pattern = "temp-email-api.xxxxx.xyz", custom_domain = true },
# ]

# 如果你想要部署带有前端资源的 worker, 你需要添加 assets 配置
# [assets]
# directory = "../frontend/dist/"
# binding = "ASSETS"
# run_worker_first = true

# 如果你想要使用定时任务清理邮件，取消下面的注释，并修改 cron 表达式
# [triggers]
# crons = [ "0 0 * * *" ]

# 通过 Cloudflare 发送邮件
# send_email = [
#    { name = "SEND_MAIL" },
# ]

[vars]
# 邮箱名称前缀，不需要后缀可配置为空字符串或者不配置
PREFIX = "tmp"
# 用于临时邮箱的所有域名, 支持多个域名
DOMAINS = ["xxx.xxx1" , "xxx.xxx2"]
# 用于签名 JWT 的密钥，JWT 用于登录鉴权
# 请使用随机字符串，例如通过 openssl rand -hex 32 生成
JWT_SECRET = "xxx"

# admin 控制台密码, 不配置则不允许访问控制台
# ADMIN_PASSWORDS = ["123", "456"]
# Admin API IP 白名单，同时限制管理员密码和 Admin 用户令牌访问
# ADMIN_API_IP_WHITELIST = ["203.0.113.10"]

# 是否允许用户创建邮件, 不配置则不允许
ENABLE_USER_CREATE_EMAIL = true
# 允许用户删除邮件, 不配置则不允许
ENABLE_USER_DELETE_EMAIL = true

# D1 数据库的名称和 ID 可以在 cloudflare 控制台查看
[[d1_databases]]
binding = "DB"
database_name = "xxx" # D1 数据库名称
database_id = "xxx" # D1 数据库 ID

# kv config 用于用户注册发送邮件验证码，如果不启用用户注册或不启用注册验证，可以不配置
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"

# 新建地址限流配置 /api/new_address
# [[unsafe.bindings]]
# name = "RATE_LIMITER"
# type = "ratelimit"
# namespace_id = "1001"
# # 10 requests per minute
# simple = { limit = 10, period = 60 }

# 绑定其他 worker 处理邮件，例如通过 auth-inbox ai 能力解析验证码或激活链接
# [[services]]
# binding = "AUTH_INBOX"
# service = "auth-inbox"
```

> [!NOTE]
> 如果不想把密碼寫在 `wrangler.toml` 中，`ADMIN_PASSWORDS` 和 `PASSWORDS` 也可以配置為 secret。secret 的值總是字串，所以需要輸入 JSON 陣列，例如 `["my-password"]`。直接輸入 `my-password` 會解析失敗：`PASSWORDS` 配置錯誤時返回 `500 / Invalid PASSWORDS configuration`，不會關閉密碼保護；`ADMIN_PASSWORDS` JSON 解析失敗時無法使用管理員密碼登入。
>
> ```bash
> pnpm wrangler secret put ADMIN_PASSWORDS
> ```

## 部署帶有前端頁面的 worker(可選)

> [!NOTE]
> 如果不需要 [帶有前端頁面的 worker]，可以跳過此步驟
> 參考之後部署前端文件，可以進行前後端分離部署

確認已構建前端資源到 `frontend/dist` 目錄

```bash
cd ../frontend
pnpm install --no-frozen-lockfile
pnpm build:pages
cd ../worker
```

`worker` 目錄下的 `wrangler.toml` 檔案中新增下面的配置

```toml
[assets]
directory = "../frontend/dist/"
binding = "ASSETS"
run_worker_first = true
```

## Telegram Bot 配置

> [!NOTE]
> 如果不需要 Telegram Bot, 可跳過此步驟

請先建立一個 Telegram Bot，然後獲取 `token`，然後執行下面的命令，將 `token` 新增到 secrets 中

```bash
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## 部署

第一次部署會提示建立專案, `production` 分支請填寫 `production`

```bash
pnpm run deploy
cd ..
```

部署成功之後再路由中可以看到 `worker` 的 `url`，控制檯也會輸出 `worker` 的 `url`

![worker](/readme_assets/worker.png)

> [!NOTE]
> 開啟 `worker` 的 `url`，如果顯示 `OK` 說明部署成功
>
> 開啟 `/health_check`，如果顯示 `OK` 說明部署成功
