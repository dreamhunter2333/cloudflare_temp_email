# API de correo electrónico {#mail-api}

## Verificación y renovación de contraseña de buzón y JWT {#mailbox-password-jwt-validation-and-renewal}

Las API de Mailbox aceptan credenciales de buzón tradicionales y sesiones de contraseña que contienen `type: "address_password_login"`, `address`, `address_id`, `iat` y `exp`. El backend verifica las firmas y la identidad de la bandeja de correo, y exige que las sesiones con contraseña no sean caducadas, se emitan a más tardar en la hora actual, y sean válidas por no más de 30 días.

- Las API de Mailbox conservan `Authorization: Bearer <jwt>` sin necesidad de migración de base de datos.
- `GET /api/settings` devuelve `address`, `new_address_token` y el valor booleano `enableMailProcessing`, que indica si la bandeja de correo puede utilizar el servicio de IA del sitio. Un JWT válido de sesión de contraseña con menos de siete días restantes recibe un nuevo token de 30 días; de lo contrario, `new_address_token` es `null`. Las credenciales heredadas no se renuevan, y las sesiones caducadas deben iniciarse de nuevo.
- `GET /api/send_balance` devuelve `address`, `send_balance`. Campos opcionales (`send_access_status`, `can_claim_send_balance`).
- Los clientes deben reemplazar su token actual únicamente cuando `new_address_token` no sea nulo; cuando sea `null`, deben seguir utilizando el token actual.

El cliente web actualiza únicamente el JWT activo a partir de una respuesta exitosa de configuración. La caché local conserva las cadenas de tokens y su comportamiento de agregar y vincular existente, sin reemplazar ni duplicar los tokens históricos. Cambiar a una sesión en caché caducada requiere iniciar sesión nuevamente. La decodificación de JWT se utiliza únicamente para mostrar el buzón, el método de inicio de sesión y la fecha de expiración del token; la autorización sigue ocurriendo en el backend.

Con `ENABLE_ADDRESS_PASSWORD=true` y `ADDRESS_PASSWORD_LOGIN_ONLY=true`, el inicio de sesión con contraseña, la creación del buzón y los accesos autorizados de usuarios, administradores y Telegram emiten JWT de sesión de contraseña válidos durante 30 días. Estos tokens permiten acceder a la API del buzón y se pueden renovar mediante `/api/settings` cuando les queden menos de siete días de vigencia. Con `ENABLE_ADDRESS_PASSWORD=false`, el inicio de sesión con contraseña devuelve 403. Si las contraseñas del buzón están habilitadas y `ADDRESS_PASSWORD_LOGIN_ONLY=false`, el inicio de sesión con contraseña emite credenciales anteriores. La creación de buzones y los demás puntos de acceso autorizados también emiten credenciales anteriores cuando el modo exclusivo con contraseña está inactivo. Las sesiones válidas ya emitidas se pueden usar y renovar. Se mantiene la compatibilidad con las credenciales anteriores, sus enlaces de acceso y el acceso directo a la API. Los clientes de la API solo deben reemplazar el token actual cuando `new_address_token` no sea nulo. Cambiar la contraseña del buzón no revoca los JWT emitidos. Una sesión que se renueva siempre antes de vencer carece de fecha de finalización fija.

La interfaz de usuario mantiene el acceso con token de sesión y muestra la fecha de expiración del token. Los enlaces de inicio de sesión automático y los códigos QR que utilizan ese token expiran al mismo tiempo. El modo exclusivo para contraseñas oculta el contenido de credenciales antiguas, los detalles de conexión y las opciones de cambio de buzón antiguo. La tabla de gestión conserva las entradas de caché heredadas para su eliminación manual y oculta su acción de cambio. El selector sigue mostrando la casilla de correo actual conocida. Deshabilitar el interruptor restaura el cambio de caché tradicional.

Telegram mantiene sus propios tokens internos permanentes separados. La expiración se ignora solo para las vinculaciones históricas almacenadas leídas después de la autenticación de Telegram, mientras que la firma y la identidad de la bandeja de correo siguen siendo verificadas. Las nuevas vinculaciones requieren una autenticación normal de la bandeja de correo.

## Visualizar correos electrónicos a través de la API de correo {#viewing-emails-via-mail-api}

Este es un ejemplo en `python` que utiliza la biblioteca `requests` para ver correos electrónicos.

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

**Nota**: `/api/mails` devuelve datos RFC822 sin procesar por diseño (por ejemplo `source`/`raw`), y no garantiza que los campos como `subject`, `text` o `html` estén procesados. Analice la fuente bruta en el lado del cliente (por ejemplo, con `mail-parser-wasm` o `postal-mime`) si necesita contenido de mensaje legible.

Para consultar periódicamente la bandeja, usa `GET /api/mails?limit=20&offset=0&pagination=simple`. La respuesta incluye `results` y un booleano `hasMore` que indica si hay otra página. Este modo omite el recuento total y devuelve hasta `limit` mensajes. Omite `pagination` para conservar el campo `count`.

Las listas muestran la bandeja de entrada por defecto. Usa `GET /api/mails?limit=20&offset=0&folder=junk` para consultar el correo no deseado. El parámetro `folder=junk` también funciona en `/api/parsed_mails`, `/user_api/mails`, `/admin/mails` y `/admin/mails_unknow`. Se mantienen los permisos de acceso y eliminación. Tras la migración, `is_junk` vale `1` para el correo no deseado y `0` para la bandeja de entrada.

[Paginación de la bandeja web](./mailbox#appearance-and-reading-layout)

## Resumir o traducir un correo electrónico {#summarize-or-translate-an-email}

Envíe el JWT del buzón mediante la solicitud a continuación. Verifique `enableMailProcessing` en `GET /api/settings` para conocer su disponibilidad y `enableMailProcessingReadFromServer` para el modo de origen. Por defecto, se envía JSON `{ "subject": "...", "text": "..." }`; el Worker verifica la propiedad del correo sin leer ni analizar el contenido original.

- `POST /api/mails/:mail_id/summarize` devuelve `{ "text": "..." }`.
- `POST /api/mails/:mail_id/translate` devuelve `{ "subject": "...", "text": "..." }`. Opcionalmente, pasa `targetLanguage` (`zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`); de lo contrario, sigue `x-lang`.

Para la traducción HTML en modo cliente, envíe `html` en lugar de `text`. Cuando está activada la lectura del servidor, envíe `{}` para resúmenes o `{ "format": "html" }` para la traducción (use `"text"` para traducir solo la parte de texto plano). El Worker lee el correo electrónico almacenado e ignora el asunto y el cuerpo proporcionados por el cliente. Lea el campo `html` o `text` devuelto: una solicitud HTML se redirige a `text` si el correo guardado no tiene parte HTML. El navegador aplica sus filtros de seguridad de correo electrónico habituales sin comparar el diseño o los enlaces con el original. Seleccione **Ver original** para volver al estado anterior.

Los resultados no se almacenan en caché ni se persisten. Consulte [configuración del servicio de IA del sitio](./ai-extract#mail-processing).

Los resúmenes y las traducciones comparten un límite de salida de 8,192 tokens. Las solicitudes del navegador y las solicitudes del Worker a modelos externos tienen un tiempo de espera de 120 segundos. El límite de entrada no ha cambiado.

## API de correo de administrador {#admin-mail-api}

Soporta el filtro `address`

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

**Nota**: `/admin/mails` sigue el mismo diseño que `/api/mails`: devuelve datos MIME brutos almacenados. Si necesita el asunto y el cuerpo legibles, procese el contenido bruto en el lado del cliente.

**Nota**: El filtrado de palabras clave ha sido eliminado del API de backend. Si necesita filtrar correos electrónicos por contenido, utilice el campo de filtrado en la interfaz de usuario, que filtra la página que se muestra actualmente.

## API de estado de lectura de correos {#mail-read-status-api}

Activar `ENABLE_MAIL_READ_STATUS` y actualizar primero la base de datos. Los correos históricos tienen `is_unread = NULL` y se tratan como leídos; los correos nuevos tienen `is_unread = 1`. Abrir los correos no leídos de la lista de correo web los marca como leídos, y su vista de detalles puede cambiar el estado manualmente. Actualizar la página no la marca como leída:

- `PATCH /api/mails/:id/read`: establece un correo perteneciente a la dirección actual; utiliza `{ "isUnread": true }` para los no leídos o `{ "isUnread": false }` para los leídos

## API Admin Get Mail {#admin-get-mail-api}

Recuperar un correo individual por ID de correo sin JWT de buzón. Autenticarse con `x-admin-auth`.
La respuesta coincide con una entrada devuelta por `/admin/mails`: el contenido bruto comprimido con gzip se descompone en `raw`, y `raw_blob` se excluye.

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

## Admin: Eliminar correo API {#admin-delete-mail-api}

Eliminar un correo individual por ID de correo.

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

## API de eliminación de direcciones de administrador {#admin-delete-address-api}

Eliminar una dirección de correo por ID (también elimina los correos asociados, permisos del remitente y enlaces de usuario).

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

## API para limpiar la bandeja de entrada de administrador {#admin-clear-inbox-api}

Vacía la bandeja de entrada de la dirección indicada por su ID. Se conserva el correo no deseado.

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

## API para limpiar los elementos enviados de Admin {#admin-clear-sent-items-api}

Borrar todos los correos enviados por dirección, por ID de dirección.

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

## API de correo de usuario {#user-mail-api}

::: warning Nota: JWT del usuario vs JWT de dirección
Estos endpoints utilizan un **User JWT** (obtenido a través de `/user_api/login` después del registro), con el encabezado `x-user-token`. Para vincular una dirección, también se necesita un Address JWT en la misma solicitud.

**No confundir con Address JWT**:
- En Address JWT se utiliza `Authorization: Bearer <jwt>` para acceder a los endpoints `/api/*`.
- El usuario JWT utiliza `x-user-token: <jwt>` para acceder a los endpoints `/user_api/*`.
:::

### Vincular una dirección de correo electrónico a una cuenta de usuario {#bind-an-email-address-to-a-user-account}

La asociación de binding relaciona una casilla de correo existente con la cuenta de usuario en el que se está iniciando sesión, para que pueda gestionarse en el centro de usuarios. Para las asociaciones de Telegram, consulte [Telegram Bot](./telegram.md#per-user-mail-push).

`POST /user_api/bind_address` requiere ambas credenciales:

| Encabezado | Valor |
| --- | --- |
| `x-user-token` | JWT del usuario de la cuenta actual, del campo `jwt` devuelto por `POST /user_api/login` |
| `Authorization` | `Bearer <Address-JWT>`, utilizando el `jwt` devuelto cuando [crear un buzón de correo](./new-address-api.md) o la dirección JWT obtenida después de la entrada de correo |

No se requiere el cuerpo de la solicitud. Las identidades de usuario y de la bandeja de correo provienen de estos dos JWTs; `user_id`, `address_id` y las direcciones de correo electrónico no pueden proporcionarse a través del cuerpo de la solicitud. Incluya `x-custom-auth` si el sitio requiere una contraseña de acceso.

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

El éxito devuelve `{"success": true}`; volver a asignar la misma dirección al mismo usuario también tiene éxito. Una dirección ya asignada a otro usuario o a un usuario que ha alcanzado su límite de direcciones resulta en 400.

### Lista de direcciones vinculadas {#bound-address-list}

`GET /user_api/bind_address` utiliza paginación en el lado del servidor y acepta estos parámetros de consulta:

Las solicitudes sin parámetros de paginación devuelven la primera página predeterminada. No se admite la obtención de todas las direcciones vinculadas en una sola solicitud.

| Parámetro | Predeterminado | Descripción |
| --- | --- | --- |
| `limit` | `20` | Tamaño de página, de 1 a 100 |
| `offset` | `0` | Desplazamiento de paginación |
| `query` | Vacío | Palabra clave de filtro de dirección de correo electrónico opcional para las direcciones vinculadas del usuario actual; máximo 100 caracteres, sin `%` ni `_` (las consultas inválidas devuelven 400). |

El array `results` contiene únicamente la página actual. El total filtrado se consulta solo cuando `offset=0`; las páginas posteriores devuelven `count: 0`, por lo que los clientes deben conservar el total de la primera página.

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

### Obtener un JWT de dirección para una bandeja de correo vinculada {#get-an-address-jwt-for-a-bound-mailbox}

`GET /user_api/bind_address_jwt/:address_id` utiliza el JWT del usuario y solo devuelve credenciales para buzones vinculados al usuario actual. Obtén `address_id` de `results[].id` en la lista de direcciones vinculada anteriormente. Usa el `jwt` devuelto como `Authorization: Bearer <jwt>` para los extremos de buzón `/api/*`.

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

### Desvincular una dirección de correo electrónico {#unbind-an-email-address}

`POST /user_api/unbind_address` utiliza el JWT de usuario con un cuerpo `{"address_id": 1}` y devuelve `{"success": true}` en caso de éxito. Elimina únicamente la asociación del usuario actual con la bandeja de correo, sin eliminar la bandeja de correo o sus mensajes, ni revocar los JWT de dirección emitidos. Guarde las credenciales del buzón antes de desconectarse para mantener el acceso, o vuelva a conectarlo más tarde.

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

### Lista de correo de usuarios {#user-mail-list}

Soporta el filtro `address`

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

**Nota**: `/user_api/mails` también devuelve el contenido bruto de RFC822 del almacenamiento; parseelo en su cliente para extraer `subject`, `text` y `html`.

**Nota**: El filtrado de palabras clave ha sido eliminado del API de backend. Si necesita filtrar correos electrónicos por contenido, utilice el campo de filtrado en la interfaz de usuario, que filtra la página que se muestra actualmente.

## Obtén un Token con una dirección de buzón y una contraseña {#get-a-token-with-a-mailbox-address-and-password}

Con `ENABLE_ADDRESS_PASSWORD=true`, envíe `POST /api/address_login` al Worker. No es necesario tener un JWT existente para esta solicitud.

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<lowercase hexadecimal SHA-256 hash of the mailbox password>"
}
```

Usa la dirección completa de la bandeja de correo como `email`. Hacer el hash de la contraseña en UTF-8 una vez con SHA-256 y enviar el resultado hexadecimal de 64 caracteres en minúsculas como `password`, no la contraseña en texto plano ni un hash del hash. Si está activado Turnstile global, también envíe `cf_token` en el cuerpo JSON. Si se configura una contraseña para un sitio privado, incluye el encabezado `x-custom-auth`.

Una respuesta exitosa contiene `{ "jwt": "...", "address": "mailbox@example.com" }`. Envíe el `jwt` devuelto en el encabezado `Authorization: Bearer <jwt>` en las solicitudes posteriores de la API de buzón, como `GET /api/settings`. Protege el hash de contraseña y el JWT como si fuera una contraseña.

Con `ADDRESS_PASSWORD_LOGIN_ONLY=true`, el token es válido durante 30 días desde su emisión, y no 30 días de inactividad. De lo contrario, el inicio de sesión con contraseña devuelve una credencial antigua sin un vencimiento fijo de 30 días.
