# 刪除郵箱地址 API

## 管理員刪除地址 API

使用地址 ID 刪除郵箱地址。該介面需要管理員鑑權，並會同時清理關聯資料（收件、發件來源授權、使用者繫結等）。

```bash
DELETE /admin/delete_address/:id
```

請求頭：

- `x-admin-auth: <admin_password>`

返回示例：

```json
{ "success": true }
```

## 普通地址刪除 API

使用地址 JWT 刪除當前郵箱。該介面會清理關聯資料（收件、發件、自動回覆、sender 繫結、使用者繫結、Telegram 繫結等）。

```bash
DELETE /api/delete_address
```

請求頭：

- `Authorization: Bearer <address_jwt>`

說明：

- 需開啟 `ENABLE_USER_DELETE_EMAIL = true`
- 地址憑證來自 `/api/new_address` 或 `/admin/new_address`

返回示例：

```json
{ "success": true }
```
