# 查看邮件 API

## 邮箱密码登录 JWT 的鉴权与续期

邮箱 API 支持两种 JWT：原有邮箱凭据，以及带 `type: "address_password_login"`、`address`、`address_id`、`iat` 和 `exp` 的密码登录会话。后端继续校验签名和邮箱身份，并要求密码登录会话未过期、签发时间不晚于当前时间、有效期不超过 30 天。

- 邮箱 API 继续使用 `Authorization: Bearer <jwt>`，无需数据库迁移。
- `GET /api/settings` 返回 `address`、`new_address_token` 和布尔值 `enableMailProcessing`，表示当前邮箱能否使用站点提供的 AI 服务。有效密码登录 JWT 剩余不足 7 天时返回新的 30 天 token，否则 `new_address_token` 为 `null`；原有凭据不会续期，已过期 JWT 必须重新登录。
- `GET /api/send_balance` 返回 `address`、`send_balance`。可选字段 (`send_access_status`, `can_claim_send_balance`).
- 仅当 `new_address_token` 非 `null` 时，客户端才应保存它并替换当前 token；为 `null` 时继续使用当前 token。

网页通过一次成功的 settings 请求仅更新当前使用的 JWT。本地缓存继续保存 token 字符串，沿用原来的追加和绑定逻辑，不替换或去重历史 token；切换到已过期的缓存会话后，需要重新登录。JWT 解码仅用于显示邮箱、登录方式和 Token 到期时间，权限由后端校验。

同时启用 `ENABLE_ADDRESS_PASSWORD=true` 和 `ADDRESS_PASSWORD_LOGIN_ONLY=true` 后，密码登录、创建邮箱以及用户、管理员和 Telegram 授权入口签发 30 天密码登录 JWT，可直接用于邮箱 API，并通过 settings 在剩余不足 7 天时续期。关闭 `ENABLE_ADDRESS_PASSWORD` 后，密码登录接口返回 403。邮箱密码功能开启且 `ADDRESS_PASSWORD_LOGIN_ONLY` 关闭时，密码登录继续签发原有凭据。两项配置未同时启用时，创建及其他授权入口继续签发原有凭据。已签发的有效密码会话仍可使用和续期。旧凭据、凭据登录链接与直接 API 访问继续兼容。API 客户端仅在 `new_address_token` 非 `null` 时替换当前 token。修改邮箱密码不会撤销已签发的 JWT，持续在到期前续期的会话没有固定的结束时间。

网页保留会话 Token 查看入口，显示 Token 的实际到期时间。该 Token 生成的自动登录链接和二维码也在同一时间失效。密码模式隐藏旧凭据内容、连接信息和本地旧凭据切换选项。管理列表保留旧缓存条目供手动删除，并隐藏其切换操作。当前已知邮箱仍显示在选择器中。关闭开关后可恢复旧缓存切换。

Telegram 继续使用独立的永久内部绑定 token。仅对验证 Telegram 身份后读取的历史绑定忽略过期时间，并继续验证签名及邮箱身份。新绑定仍须通过正常邮箱鉴权。

## 通过 邮件 API 查看邮件

这是一个 `python` 的例子，使用 `requests` 库查看邮件。

```python
import requests

limit = 10
offset = 0
res = requests.get(
    f"https://<你的worker地址>/api/mails?limit={limit}&offset={offset}",
    headers={
        "Authorization": f"Bearer {你的JWT密码}",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
        "Content-Type": "application/json"
    }
)
```

**注意**：`/api/mails` 按设计返回的是原始 RFC822 数据（如 `source`/`raw`），不保证直接包含 `subject`、`text`、`html` 等已解析字段。若要直接读取正文，请在客户端侧解析 `raw`（例如 `mail-parser-wasm`、`postal-mime`）。

轮询收件箱时可请求 `GET /api/mails?limit=20&offset=0&pagination=simple`。响应包含 `results` 和布尔值 `hasMore`，表示是否还有下一页。此模式跳过总数统计，最多返回 `limit` 封邮件。省略 `pagination` 时沿用原有的 `count` 字段。

列表默认返回收件箱邮件。使用 `GET /api/mails?limit=20&offset=0&folder=junk` 查看垃圾箱。`/api/parsed_mails`、`/user_api/mails`、`/admin/mails` 和 `/admin/mails_unknow` 也支持 `folder=junk` 参数。访问和删除权限不变。迁移后，`is_junk` 为 `1` 表示垃圾箱，为 `0` 表示收件箱。

[网页收件箱的分页设置](./mailbox#appearance-and-reading-layout)

## 邮件摘要或翻译

使用邮箱 JWT 调用下列接口。通过 `GET /api/settings` 的 `enableMailProcessing` 确认可用性，`enableMailProcessingReadFromServer` 表示取信模式。默认传 JSON `{ "subject": "...", "text": "..." }`；Worker 校验邮件归属，不读取或解析原信。

- `POST /api/mails/:mail_id/summarize`：返回 `{ "text": "..." }`。
- `POST /api/mails/:mail_id/translate`：返回 `{ "subject": "...", "text": "..." }`。可传 `targetLanguage`（`zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`），不传则跟随 `x-lang`。

客户端提供正文时，可以传 `html` 代替 `text` 来翻译 HTML。启用后端读取时，摘要传 `{}`，翻译传 `{ "format": "html" }`（只翻译纯文本部分则用 `"text"`）；Worker 读取已存储的原信，忽略客户端提供的标题和正文。客户端按实际响应读取 `html` 或 `text` 字段；请求 HTML 但原信没有 HTML 部分时，会回退返回 `text`。浏览器沿用邮件的安全过滤，不比对译文与原文的排版或链接。点击「查看原文」即可切回。

结果不缓存、不入库。参见[站点 AI 服务配置](./ai-extract#mail-processing)。

摘要和翻译共用 8,192 tokens 输出上限，浏览器和 Worker 的外部模型请求超时均为 120 秒。输入上限不变。

## admin 邮件 API

支持 `address` 过滤

```python
import requests

url = "https://<你的worker地址>/admin/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address 为可选参数
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-admin-auth": "<你的Admin密码>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**注意**：`/admin/mails` 与 `/api/mails` 一致，返回的是邮件数据库中的 raw MIME 内容；如需正文/主题等可读字段，请在客户端自行解析 `raw`。

**注意**：后端 API 已移除关键词过滤功能。如需按内容过滤邮件，请使用前端界面的过滤输入框，该功能可过滤当前显示的页面。

## 邮件已读状态 API

启用 `ENABLE_MAIL_READ_STATUS` 并升级数据库后可使用。历史邮件的 `is_unread` 为 `NULL`，视为已读；新邮件为 `1`。用户在网页邮件列表中点击未读邮件后会将其设为已读，也可以在邮件详情中手动切换状态；刷新页面不会自动标记：

- `PATCH /api/mails/:id/read`：设置当前地址下单封邮件的状态，请求体为 `{ "isUnread": true }`（未读）或 `{ "isUnread": false }`（已读）

## admin 获取单封邮件 API

无需邮箱 JWT，通过邮件 ID 获取单封邮件，并使用 `x-admin-auth` 认证。
返回结构与 `/admin/mails` 中的单条记录一致：gzip 压缩的原始邮件会解压到 `raw`，响应不包含 `raw_blob`。

```python
import requests

mail_id = 1
url = f"https://<你的worker地址>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<你的Admin密码>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
    }

response = requests.get(url, headers=headers)

print(response.json())
```

## admin 删除邮件 API

通过邮件 ID 删除单封邮件。

```python
import requests

mail_id = 1
url = f"https://<你的worker地址>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<你的Admin密码>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## admin 删除邮箱地址 API

通过邮箱地址 ID 删除邮箱地址（同时删除该地址关联的邮件、发件权限和用户绑定）。

```python
import requests

address_id = 1
url = f"https://<你的worker地址>/admin/delete_address/{address_id}"

headers = {
        "x-admin-auth": "<你的Admin密码>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## admin 清空收件箱 API

按地址 ID 清空收件箱，保留垃圾箱中的邮件。

```python
import requests

address_id = 1
url = f"https://<你的worker地址>/admin/clear_inbox/{address_id}"

headers = {
        "x-admin-auth": "<你的Admin密码>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## admin 清空发件箱 API

通过邮箱地址 ID 清空该地址的所有发件。

```python
import requests

address_id = 1
url = f"https://<你的worker地址>/admin/clear_sent_items/{address_id}"

headers = {
        "x-admin-auth": "<你的Admin密码>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## user 邮件 API

::: warning 注意：用户 JWT vs 地址 JWT
这些接口使用**用户 JWT**（注册后通过 `/user_api/login` 获得），使用 `x-user-token` header。绑定邮箱时还需要同时提供地址 JWT。

**请勿与地址 JWT 混淆**：
- 地址 JWT 使用 `Authorization: Bearer <jwt>` 访问 `/api/*` 接口
- 用户 JWT 使用 `x-user-token: <jwt>` 访问 `/user_api/*` 接口
:::

### 绑定邮箱到用户账号

这里的“绑定”是把已有邮箱关联到当前登录的用户账号，之后可在用户中心管理；Telegram 绑定请参考 [Telegram Bot](./telegram.md#每用户邮件推送)。

`POST /user_api/bind_address` 必须同时携带两个凭据：

| 请求头 | 内容 |
| --- | --- |
| `x-user-token` | 当前用户账号的 JWT，通过 `POST /user_api/login` 的响应字段 `jwt` 获取 |
| `Authorization` | `Bearer <地址JWT>`，使用[创建邮箱](./new-address-api.md)返回的 `jwt` 或邮箱登录后的地址 JWT |

无需请求体；用户和邮箱身份分别从这两个 JWT 读取，不接受通过请求体指定 `user_id`、`address_id` 或邮箱地址。若站点设置了访问密码，还需携带 `x-custom-auth`。

```python
import requests

response = requests.post(
    "https://<你的worker地址>/user_api/bind_address",
    headers={
        "x-user-token": "<你的用户JWT Token>",
        "Authorization": "Bearer <你的地址JWT>",
        # "x-custom-auth": "<你的网站密码>",
    },
)
print(response.json())  # {"success": True}
```

成功返回 `{"success": true}`；重复绑定到同一用户也返回成功。邮箱已绑定其他用户或已达到该用户可绑定邮箱数量上限时返回 400。

### 用户绑定地址列表

`GET /user_api/bind_address` 使用服务端分页，支持以下查询参数：

未携带分页参数时返回默认第一页，不支持一次获取全部绑定地址。

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `limit` | `20` | 每页数量，范围为 1–100 |
| `offset` | `0` | 分页偏移量 |
| `query` | 空 | 可选，按邮箱地址关键字筛选当前用户已绑定的地址；最长 100 个字符，不可包含 `%` 或 `_`，非法查询返回 400 |

响应中的 `results` 仅包含当前页。仅 `offset=0` 时查询筛选后的总数，后续页面的 `count` 为 `0`，客户端应保留第一页返回的总数。

```python
import requests

url = "https://<你的worker地址>/user_api/bind_address"
headers = {
    "x-user-token": "<你的用户JWT Token>",
}
querystring = {
    "limit": "20",
    "offset": "0",
}
response = requests.get(url, headers=headers, params=querystring)
print(response.json())
```

### 获取已绑定邮箱的地址 JWT

`GET /user_api/bind_address_jwt/:address_id` 使用用户 JWT，只有当前用户绑定的邮箱才可获取。`address_id` 取自上方绑定地址列表的 `results[].id`。返回的 `jwt` 可用于 `Authorization: Bearer <jwt>` 调用 `/api/*` 邮箱接口。

```python
import requests

address_id = 1
response = requests.get(
    f"https://<你的worker地址>/user_api/bind_address_jwt/{address_id}",
    headers={
        "x-user-token": "<你的用户JWT Token>",
        # "x-custom-auth": "<你的网站密码>",
    },
)
print(response.json())  # {"jwt": "..."}
```

### 解绑邮箱

`POST /user_api/unbind_address` 使用用户 JWT，请求体为 `{"address_id": 1}`，成功返回 `{"success": true}`。此操作只移除当前用户与邮箱的关联，不删除邮箱或邮件，也不撤销已签发的地址 JWT。解绑前请保存邮箱凭据，以便之后继续访问或重新绑定。

```python
import requests

response = requests.post(
    "https://<你的worker地址>/user_api/unbind_address",
    headers={
        "x-user-token": "<你的用户JWT Token>",
        # "x-custom-auth": "<你的网站密码>",
    },
    json={"address_id": 1},
)
print(response.json())  # {"success": True}
```

### 用户邮件列表

支持 `address` 过滤

```python
import requests

url = "https://<你的worker地址>/user_api/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address 为可选参数
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-user-token": "<你的用户JWT Token>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**注意**：`/user_api/mails` 同样返回原始 RFC822 内容；请在客户端解析后提取 `subject`、`text`、`html`。

**注意**：后端 API 已移除关键词过滤功能。如需按内容过滤邮件，请使用前端界面的过滤输入框，该功能可过滤当前显示的页面。

## 用邮箱和密码获取 Token

启用 `ENABLE_ADDRESS_PASSWORD=true` 后，向 Worker 发送 `POST /api/address_login`。登录请求不需要已有 JWT。

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<邮箱密码的 SHA-256 小写十六进制值>"
}
```

`email` 是完整邮箱地址。将邮箱密码按 UTF-8 编码后计算一次 SHA-256，向 `password` 传入 64 位小写十六进制字符串，不要传明文或对哈希再次计算哈希。若启用了全局 Turnstile，在 JSON 中加上 `cf_token`；若启用了私有站点密码，另加 `x-custom-auth` 请求头。

成功时返回 `{ "jwt": "...", "address": "mailbox@example.com" }`。后续调用邮箱 API（如 `GET /api/settings`）时，将返回的 `jwt` 放在 `Authorization: Bearer <jwt>` 请求头中。请像保管密码一样保护哈希和 JWT。

启用 `ADDRESS_PASSWORD_LOGIN_ONLY=true` 时，Token 从签发起有效 30 天，不是 30 天未使用才过期；未启用时，密码登录签发的原有凭据没有固定的 30 天期限。
