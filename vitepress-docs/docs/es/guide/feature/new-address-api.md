# API para crear direcciones de correo {#create-new-email-address-api}

::: warning Nota: Comparación entre JWT y JWT de usuario
Esta página describe **Address JWT**, que es diferente de **User JWT**:

- **Dirección JWT**: Devuelta al crear una bandeja de correo mediante `/api/new_address` o `/admin/new_address`
  - Usa el encabezado `Authorization: Bearer <jwt>`
  - Acceder a los endpoints `/api/*` (ver correos, eliminar correos, etc.)

- **JWT de usuario**: Obturado a través de `/user_api/login` o `/user_api/register`
  - Usa el encabezado `x-user-token: <jwt>`
  - Acceder a los extremos `/user_api/*` (gestión de cuentas de usuario)

**No confunda estos dos tipos de JWT!**
:::

## Crear dirección de correo electrónico mediante la API de administración {#create-email-address-via-admin-api}

Este es un ejemplo en `python` que utiliza la biblioteca `requests` para enviar correos electrónicos.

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

### Nombres aleatorios y prefijos personalizados

- Envía `randomNameLength` como un entero de 1 a 30 en lugar de `name`. La parte generada contiene esa cantidad exacta de letras minúsculas. El Worker reintenta si la dirección ya existe.
- Pon `enablePrefix` en `true` y envía `customPrefix` para sustituir el prefijo del sitio en esta solicitud. Admite de 1 a 34 letras ASCII, dígitos, guiones o guiones bajos. Se recortan los espacios exteriores, se convierte a minúsculas y se une directamente al nombre.

### Tiempo de expiración opcional (`expiresAt`) {#optional-expiration-time-expiresat}

Esta función está controlada por `ENABLE_ADDRESS_EXPIRY` (por defecto `false`):
- **Migrar antes de habilitar**: Las implementaciones existentes deben ejecutar la migración de base de datos `v0.0.11` (`Admin -> Quick Setup -> Database -> Migrate Database`, `POST /admin/db_migration`, o `db/2026-11-18-address-expires-at.sql`) **antes** de establecer `ENABLE_ADDRESS_EXPIRY = true`. Si una base existente carece de registro de versión, comprueba su esquema y aplica los parches SQL anteriores que falten antes de ejecutar `POST /admin/db_migration`. Completa la migración de la versión actual del Worker antes de habilitar la caducidad. `db/2026-11-18-address-expires-at.sql` es solo el parche de caducidad para `v0.0.10` y no registra la versión del esquema.
- **Con la función desactivada**: con `ENABLE_ADDRESS_EXPIRY` en `false` (valor predeterminado), se ocultan los controles de caducidad y se suspenden la comprobación y la limpieza sin borrar los valores `expires_at` guardados. En este caso, la comprobación devuelve `403` si se pasa un `expiresAt` distinto de `null`.

Cuando `ENABLE_ADDRESS_EXPIRY = true`, tanto `/api/new_address` como `/admin/new_address` aceptan el campo opcional `expiresAt`:
- Omita o pasa `null` (por defecto) para que la dirección nunca expira.
- `expiresAt`: Indica un instante futuro en milisegundos desde la época Unix o una marca ISO 8601 con fecha y hora en formato extendido y zona horaria explícita (por ejemplo, `"2030-12-31T23:59:59Z"`). También se admite el formato de base de datos `YYYY-MM-DD HH:mm:ss`, interpretado como UTC. La fecha debe ser anterior a `2100-01-01T00:00:00Z`. Al enviar el formulario, la interfaz convierte la duración elegida a este campo.
- Una vez expirado, la autenticación/login del buzón compartido y las acciones de usuario de dirección única rechazan el acceso de inmediato. Los correos entrantes siguen siguiendo a `blockReceiveUnknowAddressEmail` hasta que la limpieza elimine la dirección.
- La eliminación real de direcciones caducadas y sus correos se realiza en lotes limitados durante el cron programado (`expiredAddress`) cuando `[triggers]` `crons` está habilitado en `wrangler.toml` (comentado por defecto en `wrangler.toml.template`), por lo que el momento exacto de la eliminación depende de su horario cron y del progreso del backlog.

### Crear una dirección de buzón de subdominio {#create-a-subdomain-mailbox-address}

Si su dominio base ya está configurado en `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES`, y
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` está activado (también puede activarse/desactivarse en el panel de administración),
Las API de create-address pueden aceptar subdominios directamente:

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

- Si `example.com` es un dominio base permitido, `team.example.com` y `dev.team.example.com` pueden coincidir con éxito.
- Dominios similares como `badexample.com` **no** serán tratados como `example.com`
- Esto es diferente de `RANDOM_SUBDOMAIN_DOMAINS`: aquí el llamante **especifica explícitamente** el subdominio, en lugar de que el sistema genere uno aleatorio.
- En el panel de administración, esto puede establecerse en **Seguir Variable de Entorno / Habilitar Forzado / Deshabilitar Forzado**. Elegir **Seguir Variable de Entorno** elimina la sobrerregla de administración y vuelve al comportamiento de fallback del entorno.

Si defines explícitamente `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` como `false`, el ajuste de administración no puede activar la función.

## Ejemplo de API para crear nombres de usuario y direcciones de correo aleatorios en lotes {#batch-create-random-username-email-addresses-api-example}

### Crear direcciones de correo por lotes a través de la API de administración {#batch-create-email-addresses-via-admin-api}

Este es un ejemplo en `python` que utiliza la biblioteca `requests` para enviar correos electrónicos.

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
