# メールアドレスを作成する API {#create-new-email-address-api}

::: warning 注：JWTとUser JWTの違い
このページでは、**User JWT**とは異なる**Address JWT**について説明しています。

- **JWTアドレスの設定**: `/api/new_address` または `/admin/new_address` を通じてメールボックスを作成する際に返されます。
  - `Authorization: Bearer <jwt>`ヘッダーを使用する
  - `/api/*`エンドポイントにアクセスする（メールの閲覧、メールの削除など）

- **ユーザーJWT**: `/user_api/login` または `/user_api/register` を通じて取得される
  - `x-user-token: <jwt>`ヘッダーを使用する
  - `/user_api/*`エンドポイント（ユーザーアカウント管理）へのアクセス

**これらの2つのJWTタイプを混同しないでください!**
:::

## 管理APIを通じてメールアドレスを作成する {#create-email-address-via-admin-api}

これは、`requests`ライブラリを使用してメールを送信する`python`の例です。

```python
import requests

res = requests.post(
    # Replace xxxx.xxxx with your worker domain
    "https://xxxx.xxxx/admin/new_address",
    json={
        # Enable prefix (True/False)
        "enablePrefix": True,
        "name": "<email_name>",
        "domain": "<email_domain>",
        # Optional: ISO 8601 string or epoch ms; omit or null for never expiring
        # "expiresAt": "2030-12-31T23:59:59Z",  # Replace with a future date when using expiry.
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        # "x-custom-auth": "<your_website_password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)

# Returns {"jwt": "<Jwt>", "address": "<email_address>", "address_id": 123}
print(res.json())
```

### ランダムな名前とカスタムプレフィックス

- `name` の代わりに1～30の整数を `randomNameLength` に指定します。指定した文字数の小文字の英字で名前を生成し、アドレスが重複する場合は Worker が再試行します。
- `enablePrefix` を `true` にして `customPrefix` を指定すると、このリクエストだけサイトのプレフィックスを上書きできます。1～34文字の英字、数字、ハイフン、アンダースコアを使用できます。前後の空白を除去して小文字に変換し、名前に直接連結します。

### オプション：有効期限 (`expiresAt`) {#optional-expiration-time-expiresat}

この機能は`ENABLE_ADDRESS_EXPIRY`によって制御されます（デフォルトは`false`）：
- **Enablingの前に移行する**:既存のデプロイメントは、`v0.0.11`データベースのマイグレーション(`Admin -> Quick Setup -> Database -> Migrate Database`、`POST /admin/db_migration`、または`db/2026-11-18-address-expires-at.sql`) を行ってから `ENABLE_ADDRESS_EXPIRY = true` に設定します。 バージョン記録がない既存データベースでは、実際のスキーマを確認し、足りない旧バージョンの SQL パッチを適用してから `POST /admin/db_migration` を実行します。 有効期限を使う前に、Worker のリリースに必要なデータベース移行を完了します。`db/2026-11-18-address-expires-at.sql` は `v0.0.10` 向けの有効期限パッチで、スキーマバージョンは記録しません。
- **無効化された動作**: `ENABLE_ADDRESS_EXPIRY`が`false`（デフォルト）の場合、有効期限UIのコントロールは隠れ、有効期限チェックとクリーンアップは一時停止されます（以前に保存された`expires_at`値は削除されません）。また、`expiresAt` に null 以外の値を渡すと、静かにメールボックスが作成されるのではなく、エラー（`403`）が返されます。

`ENABLE_ADDRESS_EXPIRY = true`が`/api/new_address`と`/admin/new_address`の両方がオプションの`expiresAt`フィールドを受け入れるとき:
- `null`（デフォルト）を省略または渡すことで、アドレスが永遠に有効状態を維持します。
- `expiresAt`：将来の時刻を Unix エポックからのミリ秒、またはタイムゾーンを明示した ISO 8601 の拡張形式（例：`"2030-12-31T23:59:59Z"`）で指定します。データベース形式の `YYYY-MM-DD HH:mm:ss` も UTC として受け付けます。有効期限は `2100-01-01T00:00:00Z` より前にしてください。Web UI は送信時に選択した期間をこの値に換算します。
- 有効期限が切れると、共有メールボックスの認証/ログインや単一アドレスのユーザー操作によるアクセスが即座に拒否されます。受信メールは、アドレスが削除されるまで `blockReceiveUnknowAddressEmail` に従って処理されます。
- 期限切れのアドレスとそのメールの実際の削除は、`wrangler.toml`で`[triggers]` `crons`が有効になっている場合、予定されたcron（`expiredAddress`）の間に限定的なバッチで行われます（デフォルトでは`wrangler.toml.template`で非表示です）。したがって、正確な削除時期はcronのスケジュールとバックログの進捗状況に依存します。

### サブドメインメールボックスアドレスを作成する {#create-a-subdomain-mailbox-address}

基準ドメインが既に`DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES`に設定されている場合、
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` が有効になっています（管理パネルでも切り替えることができます）。
create-address APIはサブドメインを直接受け付けます：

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
        'x-admin-auth': "<your_website_admin_password>",
        "Content-Type": "application/json"
    }
)
```

- `example.com`が許可されたベースドメインである場合、`team.example.com`および`dev.team.example.com`は正常にマッチできます。
- `badexample.com`のようなルックアラークンディメインは、`example.com`として扱われることは**ありません**。
- これは`RANDOM_SUBDOMAIN_DOMAINS`とは異なります。ここでは呼び出し側がサブドメインを**明示的に指定**します。システムがランダムに生成するのではありません。
- 管理パネルでは、**環境変数をフォロー / 強制有効 / 強制無効**に設定できます。**環境変数をフォロー**を選択すると、管理側のオーバーライドが解除され、環境のフォールバック動作に戻ります。

環境変数 `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` を明示的に `false` にすると、管理画面で有効にしてもこの機能は無効になります。

## バッチでランダムなユーザー名・メールアドレスを作成する API 例 {#batch-create-random-username-email-addresses-api-example}

### 管理APIを通じて一括でメールアドレスを作成する {#batch-create-email-addresses-via-admin-api}

これは、`requests`ライブラリを使用してメールを送信する`python`の例です。

```python
import os
import requests
import random
import string
from concurrent.futures import ThreadPoolExecutor, as_completed


def generate_random_name():
    # Generate 5 lowercase letters
    letters1 = ''.join(random.choices(string.ascii_lowercase, k=5))
    # Generate 1-3 digits
    numbers = ''.join(random.choices(string.digits, k=random.randint(1, 3)))
    # Generate 1-3 lowercase letters
    letters2 = ''.join(random.choices(string.ascii_lowercase, k=random.randint(1, 3)))
    # Combine into final name
    return letters1 + numbers + letters2


def fetch_email_data(name):
    try:
        res = requests.post(
            "https://<worker_domain>/admin/new_address",
            json={
                "enablePrefix": True,
                "name": name,
                "domain": "<email_domain>",
            },
            headers={
                'x-admin-auth': "<your_website_admin_password>",
                # "x-custom-auth": "<your_website_password>", # If private site password is enabled
                "Content-Type": "application/json"
            }
        )

        if res.status_code == 200:
            response_data = res.json()
            email = response_data.get("address", "no address")
            jwt = response_data.get("jwt", "no jwt")
            return f"{email}----{jwt}\n"
        else:
            print(f"Request failed, status code: {res.status_code}")
            return None
    except requests.RequestException as e:
        print(f"Request error: {e}")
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
