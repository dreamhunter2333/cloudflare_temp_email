# 新建郵箱地址 API

::: warning 注意：地址 JWT vs 使用者 JWT
本頁面介紹的是**地址 JWT**，與**使用者 JWT** 是兩種不同的認證方式：

- **地址 JWT**：透過 `/api/new_address` 或 `/admin/new_address` 建立郵箱時返回
  - 使用 `Authorization: Bearer <jwt>` header
  - 用於訪問 `/api/*` 介面（檢視郵件、刪除郵件等）

- **使用者 JWT**：透過 `/user_api/login` 或 `/user_api/register` 獲得
  - 使用 `x-user-token: <jwt>` header
  - 用於訪問 `/user_api/*` 介面（使用者賬戶管理）

**請勿混淆兩種 JWT 的使用方式！**
:::

## 透過 admin API 新建郵箱地址

這是一個 `python` 的例子，使用 `requests` 庫傳送郵件。

```python
import requests

res = requests.post(
    # 替换 xxxx.xxxx 为你的 worker 域名
    "https://xxxx.xxxx/admin/new_address",
    json={
        # 是否启用前缀 (True/False)
        "enablePrefix": True,
        "name": "<邮箱名称>",
        "domain": "<邮箱域名>",
        # 可选：ISO 8601 时间字符串或毫秒时间戳；不传或传 null 表示永不过期
        # "expiresAt": "2030-12-31T23:59:59Z",  # Replace with a future date when using expiry.
    },
    headers={
        'x-admin-auth': "<你的网站admin密码>",
        # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
        "Content-Type": "application/json"
    }
)

# 返回值 {"jwt": "<Jwt>", "address": "<邮箱地址>", "address_id": 123}
print(res.json())
```

### 隨機名稱與自訂前綴

- 省略 `name`，改傳 1–30 的整數 `randomNameLength`。產生的名稱部分會包含指定數量的小寫英文字母。若地址已存在，Worker 會重試。
- 將 `enablePrefix` 設為 `true` 並傳入 `customPrefix`，即可為本次請求覆寫網站前綴。可使用 1–34 個英文字母、數字、連字號或底線。前綴會去除首尾空白、轉為小寫，並直接接到名稱前面。

### 可選過期時間（`expiresAt`）

該功能受環境變數 `ENABLE_ADDRESS_EXPIRY` 控制（預設 `false` 關閉）：
- **先遷移再開啟**：現有部署必須先完成 `v0.0.11` 資料庫遷移（`Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema`、`POST /admin/db_migration` 或執行 `db/2026-11-18-address-expires-at.sql`），再將 `ENABLE_ADDRESS_EXPIRY` 設為 `true`。已有資料庫若沒有版本記錄，先核對實際表結構，補齊缺失的舊版 SQL 遷移，再執行 `POST /admin/db_migration`。 開啟郵箱過期前，先完成當前 Worker 版本要求的資料庫遷移。`db/2026-11-18-address-expires-at.sql` 僅是從 `v0.0.10` 新增過期欄位的單獨補丁，不會寫入資料庫版本。
- **關閉時**：隱藏到期時間控制項，暫停到期檢查與清理，保留已儲存的 `expires_at`。關閉時，傳入非 `null` 的 `expiresAt` 會觸發此檢查並回傳 `403`。

開啟 `ENABLE_ADDRESS_EXPIRY = true` 後，`/api/new_address` 和 `/admin/new_address` 均支援可選引數 `expiresAt`：
- 不傳或傳 `null`（預設）表示該郵箱永不過期。
- `expiresAt`：傳入未來的 Unix 毫秒時間戳，或帶明確時區的 ISO 8601 擴充格式（例如 `"2030-12-31T23:59:59Z"`）。也接受資料庫格式 `YYYY-MM-DD HH:mm:ss`，按 UTC 解釋。到期時間必須早於 `2100-01-01T00:00:00Z`。網頁會在提交時將所選時長換算為這個欄位。
- 到期後，共享郵箱鑑權/登入及單地址使用者操作將立即拒絕訪問；在清理刪除該地址前，收件流程仍沿用 `blockReceiveUnknowAddressEmail` 策略，清理之後再按原有未知地址規則處理。
- 過期郵箱及關聯資料的實際刪除在 `wrangler.toml` 啟用 `[triggers]` `crons`（`wrangler.toml.template` 預設註釋了該項）後由 `expiredAddress` 定時分批執行，因此實際刪除時間取決於 cron 週期與批處理清理進度。

### 建立子域名郵箱地址

如果你已經把基礎域名配置進 `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES`，並且開啟了
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH`（管理後臺也可單獨開關），那麼建立地址 API 可以直接接收子域名：

```python
import requests

res = requests.post(
    "https://xxxx.xxxx/admin/new_address",
    json={
        "enablePrefix": True,
        "name": "project001",
        "domain": "team.example.com",
    },
    headers={
        'x-admin-auth': "<你的网站admin密码>",
        "Content-Type": "application/json"
    }
)
```

- 如果允許域名裡有 `example.com`，則 `team.example.com`、`dev.team.example.com` 都可以匹配成功
- `badexample.com` 這種**不是點分字尾**的域名不會被誤判為 `example.com`
- 這與 `RANDOM_SUBDOMAIN_DOMAINS` 不同：這裡是**由呼叫方顯式指定子域名**，不是系統自動生成隨機子域名
- 管理後臺可以把該能力設定為“跟隨環境變數 / 強制開啟 / 強制關閉”；其中“跟隨環境變數”會清空後臺覆蓋，恢復到未設定後按 env 回退

環境變數 `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` 顯式為 `false` 時，即使後臺強制啟用，該功能也不生效。

## 批次建立隨機使用者名稱郵箱地址 API 示例

### 透過 admin API 批次新建郵箱地址

這是一個 `python` 的例子，使用 `requests` 庫傳送郵件。

```python
import os
import requests
import random
import string
from concurrent.futures import ThreadPoolExecutor, as_completed


def generate_random_name():
    # 生成5位英文字符
    letters1 = ''.join(random.choices(string.ascii_lowercase, k=5))
    # 生成1-3个数字
    numbers = ''.join(random.choices(string.digits, k=random.randint(1, 3)))
    # 生成1-3个英文字符
    letters2 = ''.join(random.choices(string.ascii_lowercase, k=random.randint(1, 3)))
    # 组合成最终名称
    return letters1 + numbers + letters2


def fetch_email_data(name):
    try:
        res = requests.post(
            "https://<worker 域名>/admin/new_address",
            json={
                "enablePrefix": True,
                "name": name,
                "domain": "<邮箱域名>",
            },
            headers={
                'x-admin-auth': "<你的网站admin密码>",
                # "x-custom-auth": "<你的网站密码>", # 如果启用了私有站点密码
                "Content-Type": "application/json"
            }
        )

        if res.status_code == 200:
            response_data = res.json()
            email = response_data.get("address", "无地址")
            jwt = response_data.get("jwt", "无jwt")
            return f"{email}----{jwt}\n"
        else:
            print(f"请求失败，状态码: {res.status_code}")
            return None
    except requests.RequestException as e:
        print(f"请求出现错误: {e}")
        return None


def generate_and_save_emails(num_emails, output_file):
    def open_private(path, flags):
        return os.open(path, flags, 0o600)

    with ThreadPoolExecutor(max_workers=30) as executor, open(output_file, 'x', encoding='utf-8', opener=open_private) as file:
        futures = [executor.submit(fetch_email_data, generate_random_name()) for _ in range(num_emails)]

        for future in as_completed(futures):
            result = future.result()
            if result:
                file.write(result)


# Choose a new filename for each run. Existing files are left intact.
generate_and_save_emails(10, 'email.txt')

```
