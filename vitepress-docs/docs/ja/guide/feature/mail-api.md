# メールAPI {#mail-api}

## メールボックスパスワード JWT検証と更新 {#mailbox-password-jwt-validation-and-renewal}

メールボックスAPIは、`type: "address_password_login"`、`address`、`address_id`、`iat`、`exp`を含む従来のメールボックス認証情報とパスワードセッションを受け付けます。 バックエンドは署名とメールボックスのIDを検証し、パスワードセッションは期限切れでないこと、現在時刻以降に発行されていないこと、および30日を超えない有効期間であることが求められます。

- メールボックスAPIは、データベースの移行なしで`Authorization: Bearer <jwt>`を保持します。
- `GET /api/settings`は、`address`、`new_address_token`、および boolean型の`enableMailProcessing`を返します。この値は、メールボックスがサイトのAIサービスを利用できるかどうかを示します。 7日未満の有効期限のパスワードセッションJWTには、新しい30日間のトークンが与えられます。それ以外の場合は`new_address_token`は`null`です。 レガシー認証情報は更新されず、有効期限が切れたセッションは再ログインが必要です。
- `GET /api/send_balance` の戻り値は `address`、`send_balance`です。任意項目 (`send_access_status`, `can_claim_send_balance`).
- クライアントは、`new_address_token`が非nullの場合のみ、現在のトークンを交換する必要があります。 `null`の場合、現在のトークンの使用を続けます。

ウェブクライアントは、設定の成功したレスポンスから有効なJWTのみを更新します。 ローカルキャッシュは、歴史的なトークンを置き換えたり重複を排除したりすることなく、トークン文字列と既存の追加・バインド機能を保持します。 有効期限が切れたキャッシュセッションに切り替えるには、再ログインが必要です。 JWTデコードは、メールボックス、ログイン方法、トークンの有効期限の表示用にのみ使用され、認可処理はバックエンドで行われます。

`ENABLE_ADDRESS_PASSWORD=true` と `ADDRESS_PASSWORD_LOGIN_ONLY=true` の両方を設定すると、パスワードでのログイン、メールボックスの作成、および権限のあるユーザー・管理者・Telegram からのアクセスで、有効期間 30 日のパスワードセッション JWT が発行されます。メールボックス API で使用でき、残りの有効期間が 7 日未満になると `/api/settings` で更新できます。`ENABLE_ADDRESS_PASSWORD=false` の場合、パスワードでのログインは 403 を返します。メールボックスのパスワードが有効で `ADDRESS_PASSWORD_LOGIN_ONLY=false` の場合は、パスワードでログインすると従来の認証情報が発行されます。パスワード専用モードが無効な場合、作成時とその他の認可済みの入口でも従来の認証情報を発行します。発行済みの有効なセッションは引き続き使用・更新できます。従来の認証情報、認証情報によるログインリンク、API への直接アクセスも引き続き利用できます。API クライアントが現在のトークンを置き換えるのは、`new_address_token` が null 以外の場合だけです。パスワードを変更しても、発行済みの JWT は取り消されません。毎回期限前に更新するセッションに固定の終了日はありません。

UIはセッショントークンによるアクセスを保ち、トークンの有効期限を表示します。 そのトークンを使用する自動ログインリンクとQRコードは同時に有効期限が切れる。 パスワードのみモードでは、旧式の認証情報、接続詳細、旧式のメールボックス切り替えオプションが隠れます。 管理テーブルは、手動削除用の旧式キャッシュエントリを保持し、その切り替え操作を隠します。 セレクターは依然として現在の既知のメールボックスを表示します。 スイッチを無効にすると、旧式のキャッシュ切り替えが復元されます。

Telegramは、独立した永続的な内部バインドトークンを保持します。Telegram認証後に読み取られる保存された歴史的バインドについては、署名とメールボックスのIDがまだチェックされているため、有効期限は無視されます。新しいバインドには通常のメールボックス認証が必要です。

## Mail APIを利用したメールの閲覧 {#viewing-emails-via-mail-api}

これは、`requests`ライブラリを使用してメールを閲覧する`python`の例です。

```python
import requests

limit = 10
offset = 0
res = requests.get(
    f"https://<your-worker-address>/api/mails?limit={limit}&offset={offset}",
    headers={
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)
```

**注**: `/api/mails`は設計上、生のRFC822データを返すものです（例: `source`/`raw`）。`subject`、`text`、`html`などの解析済みフィールドを保証するものではありません。 読みやすいメッセージ内容が必要な場合は、クライアントサイドで生のソースを解析します（例えば `mail-parser-wasm` や `postal-mime` を使用）。

ポーリングには `GET /api/mails?limit=20&offset=0&pagination=simple` を使用できます。応答には `results` と、次のページの有無を示す真偽値 `hasMore` が含まれます。総数を集計せず、最大 `limit` 件のメールを返します。`pagination` を省略すると、従来どおり `count` を返します。

既定では受信トレイの一覧を返します。迷惑メールの一覧は `GET /api/mails?limit=20&offset=0&folder=junk` で取得します。`/api/parsed_mails`、`/user_api/mails`、`/admin/mails`、`/admin/mails_unknow` でも `folder=junk` を指定できます。閲覧・削除権限は変わりません。移行後、`is_junk` は迷惑メールで `1`、受信トレイで `0` になります。

[Web 受信トレイのページ送り設定](./mailbox#appearance-and-reading-layout)

## メールを要約または翻訳する {#summarize-or-translate-an-email}

以下のリクエストのいずれかを使用してメールボックスJWTを送信してください。 `GET /api/settings`で`enableMailProcessing`の有効性を確認し、ソースモードについては`enableMailProcessingReadFromServer`を確認してください。 デフォルトでは、JSON形式の `{ "subject": "...", "text": "..." }` が送信され、Workerは元のメールを読んだり解析したりすることなく、メールの所有権を確認します。

- `POST /api/mails/:mail_id/summarize`は `{ "text": "..." }`を返します。
- `POST /api/mails/:mail_id/translate`は `{ "subject": "...", "text": "..." }`を返します。`targetLanguage`（`zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`）を指定することができます。指定しない場合は`x-lang`が適用されます。

クライアントモードでのHTML翻訳の場合は、`text`の代わりに`html`を送信してください。 サーバー読み取りが有効になっている場合、要約には`{}`、翻訳には`{ "format": "html" }`を送信します（単にテキスト部分のみを翻訳する場合は`"text"`を使用してください）。 ワーカーは保存されたメールを読み取り、クライアントが提供する件名や本文は無視します。 返される`html`または`text`フィールドを読む：保存されたメールにHTML部分がない場合、HTMLリクエストは`text`に切り替わる。 ブラウザは、レイアウトやリンクを元のものと比較することなく、通常の電子メールセキュリティフィルターを適用します。 元の状態に戻すには、**原文を表示**を選択してください。

結果はキャッシュ化されたり保存されたりしません。[サイトのAIサービス設定](./ai-extract#mail-processing)を参照してください。

要約と翻訳は8,192トークン制限内で行う。ブラウザのリクエストとWorkerの外部モデルへのリクエストにはそれぞれ120秒のタイムアウトが設けられている。入力制限は変わらない。

## 管理者メールAPI {#admin-mail-api}

`address`フィルターをサポートする

```python
import requests

url = "https://<your-worker-address>/admin/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**注**: `/admin/mails`は `/api/mails`と同じ設計を採用しており、保存された生のMIMEデータを返します。読みやすい件名や本文が必要な場合は、クライアントサイドで生の内容を解析してください。

**注意**: バックエンドAPIからキーワードフィルタリング機能は削除されました。メールを内容によってフィルタリングする必要がある場合は、UI内のフロントエンドフィルタ入力を使用してください。これにより、現在表示されているページがフィルタリングされます。

## メール既読状況API {#mail-read-status-api}

`ENABLE_MAIL_READ_STATUS`を有効にし、まずデータベースをアップグレードしてください。 歴史的なメールは`is_unread = NULL`であり、読んだものとして扱われる。新しいメールは`is_unread = 1`である。 ウェブメールリストから未読メールを開くと、それを既読にマークされ、詳細ビューで状態を手動で切り替えることができます。 ページを更新しても既読と表示されない：

- `PATCH /api/mails/:id/read`: 現在のアドレスに属するメールを設定します。未読の場合は `{ "isUnread": true }`、読んだ場合は `{ "isUnread": false }`を使用してください。

## Admin Get Mail API {#admin-get-mail-api}

メールIDのみで、メールボックスJWTなしでメールを取得する。`x-admin-auth`を使用して認証する。
応答は `/admin/mails` で返されるエントリと一致します：gzip圧縮された生データは `raw` に解圧され、`raw_blob` は除外されます。

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers)

print(response.json())
```

## 管理者用メール削除API {#admin-delete-mail-api}

メールIDで1通のメールを削除する。

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Admin Delete Address API {#admin-delete-address-api}

アドレスIDによってメールアドレスを削除する（関連するメール、送信者権限、ユーザー結合も削除される）。

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/delete_address/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Admin Clear Inbox API {#admin-clear-inbox-api}

指定したアドレス ID の受信トレイを空にします。迷惑メールは残ります。

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_inbox/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## 管理者による送信箱の消去 API {#admin-clear-sent-items-api}

アドレスIDごとに送信されたメールを全て削除する。

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_sent_items/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## ユーザーメールAPI {#user-mail-api}

::: warning 注：ユーザーJWT vs アドレスJWT
これらのエンドポイントは、`x-user-token`ヘッダーを使用して**User JWT**（登録後 `/user_api/login`を通じて取得）を使用します。アドレスを割り当てるには、同じリクエスト内でAddress JWTも必要です。

**アドレスJWTと混同しないでください**:
- Address JWTでは、`Authorization: Bearer <jwt>`を使用して `/api/*`エンドポイントにアクセスします。
- ユーザーJWTは、`x-user-token: <jwt>`を使用して `/user_api/*`エンドポイントにアクセスします。
:::

### メールアドレスをユーザーアカウントに紐付けする {#bind-an-email-address-to-a-user-account}

バインドは、既存のメールボックスを現在ログイン中のユーザーアカウントと関連付けます。これにより、ユーザーセンターで管理することができます。Telegramバインドについては、[Telegram Bot](./telegram.md#per-user-mail-push)を参照してください。

`POST /user_api/bind_address` には認証情報の両方が必要です：

| ヘッダー | 値 |
| --- | --- |
| `x-user-token` | `POST /user_api/login`によって返される`jwt`フィールドから得られる現在のアカウントのユーザーJWT |
| `Authorization` | `Bearer <Address-JWT>`、[メールボックスを作成する](./new-address-api.md)時に返される`jwt`を使用するか、メールボックスログイン後に得られるAddress JWTを使用する |

リクエストボディは不要です。ユーザーとメールボックスのIDはこれら2つのJWTから取得されます。`user_id`、`address_id`、およびメールアドレスはリクエストボディから提供することはできません。サイトがアクセスパスワードを要求する場合は`x-custom-auth`を含めてください。

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/bind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"success": True}
```

成功した場合、`{"success": true}`が返されます。同じアドレスを同じユーザーに再び割り当てることも成功します。既に別のユーザーやアドレス制限に達したユーザーに割り当てられているアドレスでは、400エラーが発生します。

### バウンドアドレスリスト {#bound-address-list}

`GET /user_api/bind_address`はサーバーサイドのページネーションを使用し、以下のクエリパラメータを受け付けます：

ページネーションパラメータがないリクエストでは、デフォルトの最初のページが返されます。一度のリクエストですべての結合されたアドレスを取得することはサポートされていません。

| パラメータ | デフォルト | 説明 |
| --- | --- | --- |
| `limit` | `20` | ページサイズ、1から100まで |
| `offset` | `0` | ページングオフセット |
| `query` | 空 | 現在のユーザーの登録されたアドレスに対するオプションのメールアドレスキーワードフィルター。最大100文字で、`%`や`_`を含めない（有効でないクエリは400エラーを返す） |

`results`配列には現在のページのみが含まれています。フィルタリングされた合計数は`offset=0`の場合にのみ取得されます。その後のページでは`count: 0`が返されるため、クライアントは最初のページの合計数を保持するべきです。

```python
import requests

url = "https://<your-worker-address>/user_api/bind_address"
headers = {
    "x-user-token": "<your-user-JWT-token>",
}
querystring = {
    "limit": "20",
    "offset": "0",
}
response = requests.get(url, headers=headers, params=querystring)
print(response.json())
```

### バウンドメールボックスのAddress JWTを取得する {#get-an-address-jwt-for-a-bound-mailbox}

`GET /user_api/bind_address_jwt/:address_id`はUser JWTを使用し、現在のユーザーに紐付けられたメールボックスの認証情報のみを返します。 上記のアドレスリストの`results[].id`から`address_id`を取得する。 `/api/*` のメールボックスエンドポイントでは、返される `jwt` を `Authorization: Bearer <jwt>` として使用してください。

```python
import requests

address_id = 1
response = requests.get(
    f"https://<your-worker-address>/user_api/bind_address_jwt/{address_id}",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"jwt": "..."}
```

### メールアドレスを解除する {#unbind-an-email-address}

`POST /user_api/unbind_address`は、`{"address_id": 1}`のボディを持つUser JWTを使用し、成功時には`{"success": true}`を返します。 メールボックスやそのメッセージ、発行されたAddress JWTを削除することなく、現在のユーザーのメールボックスへの関連性のみを解除します。 アカウントを解除する前にメールボックスの認証情報を保存してアクセス権を保持するか、後で再び結び付けることができます。

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/unbind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
    json={"address_id": 1},
)
print(response.json())  # {"success": True}
```

### ユーザーメールリスト {#user-mail-list}

`address`フィルターをサポートする

```python
import requests

url = "https://<your-worker-address>/user_api/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**注**: `/user_api/mails`はストレージから生のRFC822コンテンツも返します。クライアントで解析し、`subject`、`text`、`html`を抽出してください。

**注意**: バックエンドAPIからキーワードフィルタリング機能は削除されました。メールを内容によってフィルタリングする必要がある場合は、UI内のフロントエンドフィルタ入力を使用してください。これにより、現在表示されているページがフィルタリングされます。

## メールボックスアドレスとパスワードでトークンを取得する {#get-a-token-with-a-mailbox-address-and-password}

`ENABLE_ADDRESS_PASSWORD=true`を設定すると、`POST /api/address_login`をWorkerに送信します。このリクエストには既存のJWTは不要です。

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<lowercase hexadecimal SHA-256 hash of the mailbox password>"
}
```

`email`として完全なメールアドレスを使用してください。 UTF-8パスワードをSHA-256で一度ハッシュし、64文字の小文字の16進数結果を`password`として送信します。パスワードのテキスト形式やハッシュのハッシュ値ではありません。 グローバルTurnstileが有効になっている場合は、JSONボディ内に`cf_token`も送信してください。 プライベートサイトのパスワードが設定されている場合は、`x-custom-auth`ヘッダーを含めます。

成功した応答には `{ "jwt": "...", "address": "mailbox@example.com" }` が含まれます。 `GET /api/settings`などの後続のメールボックスAPIリクエストにおいて、`Authorization: Bearer <jwt>`ヘッダーに返された`jwt`を送信してください。 パスワードのように、パスワードハッシュとJWTを保護してください。

`ADDRESS_PASSWORD_LOGIN_ONLY=true`を指定すると、トークンは発行から30日間有効となり、非使用状態の30日間では有効ではありません。それ以外の場合、パスワードログインでは固定の30日間の有効期限のない古い認証情報が返されます。
