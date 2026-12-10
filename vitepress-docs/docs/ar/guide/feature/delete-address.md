# يحذف العنوان API {#delete-address-api}

## العنوان: API {#admin-delete-address-api}

تحذف كلمة عن طريق العنوان هويّة. وتقتضي هذه النقطة النهائية إدراج نصائح وتحذف البيانات ذات الصلة (البريدات، والأماكن المرسلة، والملزمات، وما إلى ذلك).

```bash
DELETE /admin/delete_address/:id
```

العنوان:

- `x-admin-auth: <admin_password>`

رد مثال:

```json
{ "success": true }
```

## مستعمل عنوان &quot; API {#user-delete-address-api}

يحذف صندوق البريد عن طريق العنوان JWT- يحتاج الطلب إلى الحصول على إذن رمزي، ويحذف البيانات ذات الصلة (البريد المستلم، والأصناف المرسلة، وبيانات الرد الآلي، وملزمات المرسلين، وملزمات المستعملين، والسجلات الملزمة برقية).

```bash
DELETE /api/delete_address
```

المرؤوسون:

- `Authorization: Bearer <address_jwt>`

الحواشي:

- `ENABLE_USER_DELETE_EMAIL` must be enabled.
- ويمكن الحصول على العنوان من `/api/new_address` أو `/admin/new_address`.

رد مثال:

```json
{ "success": true }
```
