# 檢視郵件 API

## 郵箱密碼登入 JWT 的鑑權與續期

郵箱 API 支援兩種 JWT：原有郵箱憑據，以及帶 `type: "address_password_login"`、`address`、`address_id`、`iat` 和 `exp` 的密碼登入會話。後端繼續校驗簽名和郵箱身份，並要求密碼登入會話未過期、簽發時間不晚於當前時間、有效期不超過 30 天。

- 郵箱 API 繼續使用 `Authorization: Bearer <jwt>`，無需資料庫遷移。
- `GET /api/settings` 返回 `address`、`new_address_token` 和布林值 `enableMailProcessing`，表示當前郵箱能否使用站點提供的 AI 服務。有效密碼登入 JWT 剩餘不足 7 天時返回新的 30 天 token，否則 `new_address_token` 為 `null`；原有憑據不會續期，已過期 JWT 必須重新登入。
- `GET /api/send_balance` 傳回 `address`、`send_balance`。選填欄位 (`send_access_status`, `can_claim_send_balance`).
- 僅當 `new_address_token` 非 `null` 時，客戶端才應儲存它並替換當前 token；為 `null` 時繼續使用當前 token。

網頁透過一次成功的 settings 請求僅更新當前使用的 JWT。本地快取繼續儲存 token 字串，沿用原來的追加和繫結邏輯，不替換或去重歷史 token；切換到已過期的快取會話後，需要重新登入。JWT 解碼僅用於顯示郵箱、登入方式和 Token 到期時間，許可權由後端校驗。

同時啟用 `ENABLE_ADDRESS_PASSWORD=true` 和 `ADDRESS_PASSWORD_LOGIN_ONLY=true` 後，密碼登入、建立郵箱以及使用者、管理員和 Telegram 授權入口簽發 30 天密碼登入 JWT，可直接用於郵箱 API，並透過 settings 在剩餘不足 7 天時續期。關閉 `ENABLE_ADDRESS_PASSWORD` 後，密碼登入介面返回 403。郵箱密碼功能開啟且 `ADDRESS_PASSWORD_LOGIN_ONLY` 關閉時，密碼登入繼續簽發原有憑據。兩項配置未同時啟用時，建立及其他授權入口繼續簽發原有憑據。已簽發的有效密碼會話仍可使用和續期。舊憑據、憑據登入連結與直接 API 訪問繼續相容。API 客戶端僅在 `new_address_token` 非 `null` 時替換當前 token。修改郵箱密碼不會撤銷已簽發的 JWT，持續在到期前續期的會話沒有固定的結束時間。

網頁保留會話 Token 檢視入口，顯示 Token 的實際到期時間。該 Token 生成的自動登入連結和二維碼也在同一時間失效。密碼模式隱藏舊憑據內容、連線資訊和本地舊憑據切換選項。管理列表保留舊快取條目供手動刪除，並隱藏其切換操作。當前已知郵箱仍顯示在選擇器中。關閉開關後可恢復舊快取切換。

Telegram 繼續使用獨立的永久內部繫結 token。僅對驗證 Telegram 身份後讀取的歷史繫結忽略過期時間，並繼續驗證簽名及郵箱身份。新繫結仍須透過正常郵箱鑑權。

## 透過 郵件 API 檢視郵件

這是一個 `python` 的例子，使用 `requests` 庫檢視郵件。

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

**注意**：`/api/mails` 按設計返回的是原始 RFC822 資料（如 `source`/`raw`），不保證直接包含 `subject`、`text`、`html` 等已解析欄位。若要直接讀取正文，請在客戶端側解析 `raw`（例如 `mail-parser-wasm`、`postal-mime`）。

定期查詢收件匣時，可使用 `GET /api/mails?limit=20&offset=0&pagination=simple` 略過總數統計。`results` 最多包含 `limit` 封郵件，`hasMore` 表示是否還有下一頁。省略 `pagination` 時，回應會沿用原有的 `count` 欄位。

清單預設傳回收件匣中的郵件。使用 `GET /api/mails?limit=20&offset=0&folder=junk` 查看垃圾郵件。`/api/parsed_mails`、`/user_api/mails`、`/admin/mails` 和 `/admin/mails_unknow` 也支援 `folder=junk` 參數。存取和刪除權限不變。遷移後，`is_junk` 為 `1` 表示垃圾郵件，為 `0` 表示收件匣。

[網頁收件匣的分頁設定](./mailbox#appearance-and-reading-layout)

## 郵件摘要或翻譯

使用郵箱 JWT 呼叫下列介面。透過 `GET /api/settings` 的 `enableMailProcessing` 確認可用性，`enableMailProcessingReadFromServer` 表示取信模式。預設傳 JSON `{ "subject": "...", "text": "..." }`；Worker 校驗郵件歸屬，不讀取或解析原信。

- `POST /api/mails/:mail_id/summarize`：返回 `{ "text": "..." }`。
- `POST /api/mails/:mail_id/translate`：返回 `{ "subject": "...", "text": "..." }`。可傳 `targetLanguage`（`zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`），不傳則跟隨 `x-lang`。

客戶端提供正文時，可以傳 `html` 代替 `text` 來翻譯 HTML。啟用後端讀取時，摘要傳 `{}`，翻譯傳 `{ "format": "html" }`（只翻譯純文字部分則用 `"text"`）；Worker 讀取已儲存的原信，忽略客戶端提供的標題和正文。客戶端按實際響應讀取 `html` 或 `text` 欄位；請求 HTML 但原信沒有 HTML 部分時，會回退返回 `text`。瀏覽器沿用郵件的安全過濾，不比對譯文與原文的排版或連結。點選「檢視原文」即可切回。

結果不快取、不入庫。參見[站點 AI 服務配置](./ai-extract#mail-processing)。

摘要和翻譯共用 8,192 tokens 輸出上限，瀏覽器和 Worker 的外部模型請求超時均為 120 秒。輸入上限不變。

## admin 郵件 API

支援 `address` 過濾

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

**注意**：`/admin/mails` 與 `/api/mails` 一致，返回的是郵件資料庫中的 raw MIME 內容；如需正文/主題等可讀欄位，請在客戶端自行解析 `raw`。

**注意**：後端 API 已移除關鍵詞過濾功能。如需按內容過濾郵件，請使用前端介面的過濾輸入框，該功能可過濾當前顯示的頁面。

## 郵件已讀狀態 API

啟用 `ENABLE_MAIL_READ_STATUS` 並升級資料庫後可使用。歷史郵件的 `is_unread` 為 `NULL`，視為已讀；新郵件為 `1`。使用者在網頁郵件列表中點選未讀郵件後會將其設為已讀，也可以在郵件詳情中手動切換狀態；重新整理頁面不會自動標記：

- `PATCH /api/mails/:id/read`：設定當前地址下單封郵件的狀態，請求體為 `{ "isUnread": true }`（未讀）或 `{ "isUnread": false }`（已讀）

## admin 獲取單封郵件 API

無需郵箱 JWT，透過郵件 ID 獲取單封郵件，並使用 `x-admin-auth` 認證。
返回結構與 `/admin/mails` 中的單條記錄一致：gzip 壓縮的原始郵件會解壓到 `raw`，響應不包含 `raw_blob`。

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

## admin 刪除郵件 API

透過郵件 ID 刪除單封郵件。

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

## admin 刪除郵箱地址 API

透過郵箱地址 ID 刪除郵箱地址（同時刪除該地址關聯的郵件、發件許可權和使用者繫結）。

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

依地址 ID 清空收件匣，保留「垃圾郵件」中的郵件。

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

## admin 清空發件箱 API

透過郵箱地址 ID 清空該地址的所有發件。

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

## user 郵件 API

::: warning 注意：使用者 JWT vs 地址 JWT
這些介面使用**使用者 JWT**（註冊後透過 `/user_api/login` 獲得），使用 `x-user-token` header。繫結郵箱時還需要同時提供地址 JWT。

**請勿與地址 JWT 混淆**：
- 地址 JWT 使用 `Authorization: Bearer <jwt>` 訪問 `/api/*` 介面
- 使用者 JWT 使用 `x-user-token: <jwt>` 訪問 `/user_api/*` 介面
:::

### 繫結郵箱到使用者賬號

這裡的“繫結”是把已有郵箱關聯到當前登入的使用者賬號，之後可在使用者中心管理；Telegram 繫結請參考 [Telegram Bot](./telegram.md#每使用者郵件推送)。

`POST /user_api/bind_address` 必須同時攜帶兩個憑據：

| 請求頭 | 內容 |
| --- | --- |
| `x-user-token` | 當前使用者賬號的 JWT，透過 `POST /user_api/login` 的響應欄位 `jwt` 獲取 |
| `Authorization` | `Bearer <地址JWT>`，使用[建立郵箱](./new-address-api.md)返回的 `jwt` 或郵箱登入後的地址 JWT |

無需請求體；使用者和郵箱身份分別從這兩個 JWT 讀取，不接受透過請求體指定 `user_id`、`address_id` 或郵箱地址。若站點設定了訪問密碼，還需攜帶 `x-custom-auth`。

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

成功返回 `{"success": true}`；重複繫結到同一使用者也返回成功。郵箱已繫結其他使用者或已達到該使用者可繫結郵箱數量上限時返回 400。

### 使用者繫結地址列表

`GET /user_api/bind_address` 使用服務端分頁，支援以下查詢引數：

未攜帶分頁引數時返回預設第一頁，不支援一次獲取全部繫結地址。

| 引數 | 預設值 | 說明 |
| --- | --- | --- |
| `limit` | `20` | 每頁數量，範圍為 1–100 |
| `offset` | `0` | 分頁偏移量 |
| `query` | 空 | 可選，按郵箱地址關鍵字篩選當前使用者已繫結的地址；最長 100 個字元，不可包含 `%` 或 `_`，非法查詢返回 400 |

響應中的 `results` 僅包含當前頁。僅 `offset=0` 時查詢篩選後的總數，後續頁面的 `count` 為 `0`，客戶端應保留第一頁返回的總數。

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

### 獲取已繫結郵箱的地址 JWT

`GET /user_api/bind_address_jwt/:address_id` 使用使用者 JWT，只有當前使用者繫結的郵箱才可獲取。`address_id` 取自上方繫結地址列表的 `results[].id`。返回的 `jwt` 可用於 `Authorization: Bearer <jwt>` 呼叫 `/api/*` 郵箱介面。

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

### 解綁郵箱

`POST /user_api/unbind_address` 使用使用者 JWT，請求體為 `{"address_id": 1}`，成功返回 `{"success": true}`。此操作只移除當前使用者與郵箱的關聯，不刪除郵箱或郵件，也不撤銷已簽發的地址 JWT。解綁前請儲存郵箱憑據，以便之後繼續訪問或重新繫結。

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

### 使用者郵件列表

支援 `address` 過濾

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

**注意**：`/user_api/mails` 同樣返回原始 RFC822 內容；請在客戶端解析後提取 `subject`、`text`、`html`。

**注意**：後端 API 已移除關鍵詞過濾功能。如需按內容過濾郵件，請使用前端介面的過濾輸入框，該功能可過濾當前顯示的頁面。

## 用郵箱和密碼獲取 Token

啟用 `ENABLE_ADDRESS_PASSWORD=true` 後，向 Worker 傳送 `POST /api/address_login`。登入請求不需要已有 JWT。

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<邮箱密码的 SHA-256 小写十六进制值>"
}
```

`email` 是完整郵箱地址。將郵箱密碼按 UTF-8 編碼後計算一次 SHA-256，向 `password` 傳入 64 位小寫十六進位制字串，不要傳明文或對雜湊再次計算雜湊。若啟用了全域性 Turnstile，在 JSON 中加上 `cf_token`；若啟用了私有站點密碼，另加 `x-custom-auth` 請求頭。

成功時返回 `{ "jwt": "...", "address": "mailbox@example.com" }`。後續呼叫郵箱 API（如 `GET /api/settings`）時，將返回的 `jwt` 放在 `Authorization: Bearer <jwt>` 請求頭中。請像保管密碼一樣保護雜湊和 JWT。

啟用 `ADDRESS_PASSWORD_LOGIN_ONLY=true` 時，Token 從簽發起有效 30 天，不是 30 天未使用才過期；未啟用時，密碼登入簽發的原有憑據沒有固定的 30 天期限。
