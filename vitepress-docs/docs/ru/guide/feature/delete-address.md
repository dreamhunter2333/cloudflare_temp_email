# Удалить адрес API {#delete-address-api}

## Admin Удалить адрес API {#admin-delete-address-api}

Удалить адрес по идентификатору адреса. Эта конечная точка требует администратора и удаляет связанные данные (почты, настройки отправителя, привязки и т. Д.).

```bash
DELETE /admin/delete_address/:id
```

Заголовок:

- `x-admin-auth: <admin_password>`
- `x-custom-auth: <site_password>` — обязателен, если для сайта настроен пароль

Пример ответа:

```json
{ "success": true }
```

## Удалить адрес API {#user-delete-address-api}

Удалите почтовый ящик по адресу JWT. Запрос требует разрешения адресного токена и удаляет связанные с ним данные (полученные письма, отправленные предметы, данные автоматического ответа, привязки отправителя, привязки пользователя, записи телеграммы).

```bash
DELETE /api/delete_address
```

Заголовки:

- `Authorization: Bearer <address_jwt>`
- `x-custom-auth: <site_password>` — обязателен, если для сайта настроен пароль

Примечания:

- `ENABLE_USER_DELETE_EMAIL` должен быть включен.
- Удостоверение адреса может быть получено от `/api/new_address` или `/admin/new_address`.

Пример ответа:

```json
{ "success": true }
```
