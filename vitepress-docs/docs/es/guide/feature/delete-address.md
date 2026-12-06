# API para eliminar direcciones {#delete-address-api}

## API de eliminación de direcciones de administrador {#admin-delete-address-api}

Eliminar una dirección por ID de dirección. Este punto de acceso requiere autenticación de administrador y elimina los datos relacionados (correos, configuración del remitente, enlaces, etc.).

```bash
DELETE /admin/delete_address/:id
```

Encabezado:

- `x-admin-auth: <admin_password>`

Respuesta de ejemplo:

```json
{ "success": true }
```

## API de eliminación de dirección por usuario {#user-delete-address-api}

Eliminar la bandeja de correo por dirección JWT. La solicitud requiere permiso del token de dirección y elimina los datos relacionados (correos recibidos, elementos enviados, datos de respuesta automática, enlaces de enlace del remitente, enlaces de enlace del usuario y registros de enlace de Telegram).

```bash
DELETE /api/delete_address
```

Encabezados:

- `Authorization: Bearer <address_jwt>`

Notas:

- `ENABLE_USER_DELETE_EMAIL` debe estar activado.
- La credencial de dirección puede obtenerse desde `/api/new_address` o `/admin/new_address`.

Respuesta de ejemplo:

```json
{ "success": true }
```
