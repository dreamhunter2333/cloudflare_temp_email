# 新建邮箱地址 API

::: warning 注意：地址 JWT vs 用户 JWT
本页面介绍的是**地址 JWT**，与**用户 JWT** 是两种不同的认证方式：

- **地址 JWT**：通过 `/api/new_address` 或 `/admin/new_address` 创建邮箱时返回
  - 使用 `Authorization: Bearer <jwt>` header
  - 用于访问 `/api/*` 接口（查看邮件、删除邮件等）

- **用户 JWT**：通过 `/user_api/login` 或 `/user_api/register` 获得
  - 使用 `x-user-token: <jwt>` header
  - 用于访问 `/user_api/*` 接口（用户账户管理）

**请勿混淆两种 JWT 的使用方式！**
:::

## 通过 admin API 新建邮箱地址

这是一个 `python` 的例子，使用 `requests` 库发送邮件。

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

### 随机字母和自定义前缀

- 生成随机名称时，省略 `name`，传入 1–30 的整数 `randomNameLength`。随机部分由指定位数的小写英文字母组成，遇到同名地址时 Worker 会重试。
- 将 `enablePrefix` 设为 `true` 并传入 `customPrefix`，即可为本次请求替换站点前缀。前缀允许 1–34 位英文字母、数字、短横线或下划线，去除首尾空白并转为小写后直接拼接到名称前。

### 可选过期时间（`expiresAt`）

该功能受环境变量 `ENABLE_ADDRESS_EXPIRY` 控制（默认 `false` 关闭）：
- **先迁移再开启**：现有部署必须先完成 `v0.0.11` 数据库迁移（`Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema`、`POST /admin/db_migration` 或执行 `db/2026-11-18-address-expires-at.sql`），再将 `ENABLE_ADDRESS_EXPIRY` 设为 `true`。已有数据库若没有版本记录，先核对实际表结构，补齐缺失的旧版 SQL 迁移，再运行 `POST /admin/db_migration`。 开启邮箱过期前，先完成当前 Worker 版本要求的数据库迁移。`db/2026-11-18-address-expires-at.sql` 仅是从 `v0.0.10` 添加过期字段的单独补丁，不会写入数据库版本。
- **关闭时**：隐藏过期时间控件，暂停过期校验和清理，保留已存的 `expires_at`。关闭时，传入非 `null` 的 `expiresAt` 会触发此校验并返回 `403`。

开启 `ENABLE_ADDRESS_EXPIRY = true` 后，`/api/new_address` 和 `/admin/new_address` 均支持可选参数 `expiresAt`：
- 不传或传 `null`（默认）表示该邮箱永不过期。
- `expiresAt`：传入未来的 Unix 毫秒时间戳，或带明确时区的 ISO 8601 扩展格式（例如 `"2030-12-31T23:59:59Z"`）。也接受数据库格式 `YYYY-MM-DD HH:mm:ss`，按 UTC 解释。过期时间必须早于 `2100-01-01T00:00:00Z`。网页会在提交时将所选时长换算为该字段。
- 到期后，共享邮箱鉴权/登录及单地址用户操作将立即拒绝访问；在清理删除该地址前，收件流程仍沿用 `blockReceiveUnknowAddressEmail` 策略，清理之后再按原有未知地址规则处理。
- 过期邮箱及关联数据的实际删除在 `wrangler.toml` 启用 `[triggers]` `crons`（`wrangler.toml.template` 默认注释了该项）后由 `expiredAddress` 定时分批执行，因此实际删除时间取决于 cron 周期与批处理清理进度。

### 创建子域名邮箱地址

如果你已经把基础域名配置进 `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES`，并且开启了
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH`（管理后台也可单独开关），那么创建地址 API 可以直接接收子域名：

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

- 如果允许域名里有 `example.com`，则 `team.example.com`、`dev.team.example.com` 都可以匹配成功
- `badexample.com` 这种**不是点分后缀**的域名不会被误判为 `example.com`
- 这与 `RANDOM_SUBDOMAIN_DOMAINS` 不同：这里是**由调用方显式指定子域名**，不是系统自动生成随机子域名
- 管理后台可以把该能力设置为“跟随环境变量 / 强制开启 / 强制关闭”；其中“跟随环境变量”会清空后台覆盖，恢复到未设置后按 env 回退

环境变量 `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` 显式为 `false` 时，即使后台强制启用，该功能也不生效。

## 批量创建随机用户名邮箱地址 API 示例

### 通过 admin API 批量新建邮箱地址

这是一个 `python` 的例子，使用 `requests` 库发送邮件。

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
