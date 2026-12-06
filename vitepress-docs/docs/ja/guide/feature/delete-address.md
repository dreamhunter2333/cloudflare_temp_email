# アドレス削除 API {#delete-address-api}

## Admin Delete Address API {#admin-delete-address-api}

アドレスIDごとにアドレスを削除します。このエンドポイントでは管理者アクセスが必要であり、関連データ（メール、送信者設定、バインディングなど）も削除されます。

```bash
DELETE /admin/delete_address/:id
```

ヘッダー：

- `x-admin-auth: <admin_password>`

例の応答：

```json
{ "success": true }
```

## ユーザー削除住所API {#user-delete-address-api}

JWTのアドレスによってメールボックスを削除します。このリクエストにはアドレストークン権限が必要であり、関連データ（受信メール、送信されたメッセージ、自動返信データ、送信者関連情報、ユーザー関連情報、Telegram関連記録）も削除されます。

```bash
DELETE /api/delete_address
```

ヘッダー：

- `Authorization: Bearer <address_jwt>`

注記：

- `ENABLE_USER_DELETE_EMAIL`を有効にする必要があります。
- アドレス認証情報は `/api/new_address` または `/admin/new_address` から取得できます。

例の応答：

```json
{ "success": true }
```
