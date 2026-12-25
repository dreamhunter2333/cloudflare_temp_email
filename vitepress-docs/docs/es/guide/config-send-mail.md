
# Configurar el envío de correo {#configure-email-sending}

Recibir correos no requiere un canal de envío. Para enviar correos desde este proyecto, configure al menos uno de los métodos siguientes. Los métodos pueden coexistir; el sistema selecciona un canal para cada solicitud utilizando la prioridad en la sección siguiente.

| Método | Ideal para | Configuración requerida | Características |
|--------|----------|------------------------|-----------------|
| Vinculación de Cloudflare `send_email` | Despliegues que ya utilizan el Servicio de Correo de Cloudflare y desean menos dependencias de terceros | Vinculación `SEND_MAIL` y un dominio remitente registrado en el servicio de correo; un `SEND_MAIL_DOMAINS` no vacío restringe los dominios remitentes únicamente para el canal de fallback. | Integración con Direct Worker; el envío a destinatarios arbitrarios requiere Workers Paid |
| Reenviar API | Aceptar rápidamente un servicio de envío gestionado | `RESEND_TOKEN` o un `RESEND_TOKEN_<DOMAIN>` específico del dominio, además de un dominio de envío verificado en Resend | Configuración sencilla; las cuotas y restricciones dependen del plan Resend |
| SMTP | Servicios SMTP existentes o infraestructura de envío autogestionada | `SMTP_CONFIG` | Muy personalizable; usted mantiene el servicio, las credenciales y la conectividad |

::: tip Recomendado
Usa la vinculación `send_email` de Cloudflare como canal de envío por defecto. En Workers Paid, asigne `SEND_MAIL` y asigne el dominio del remitente al Servicio de Correos; así, los dominios de remitente permitidos pueden enviar directamente a cualquier dirección externa. Con solo el enrutamiento de correos electrónicos, solo puedes enviar de forma gratuita a direcciones de destino verificadas en la cuenta.

Workers Paid incluye 3,000 mensajes/mes, seguido por $0.35 por cada 1,000 mensajes.
:::

## Prioridad del canal de envío {#send-channel-priority}

Cada solicitud `/api/send_mail` coincide con los canales en orden; **el primer hit envía**:

| Pedido | Condición | Canal | Deduce el saldo |
|-------|-----------|---------|----------------|
| 1 | `SEND_MAIL` vincula **Y** el destinatario en `verifiedAddressList` | Vinculación con Cloudflare (modo compatible) | No si se entrega directamente |
| 2 | `RESEND_TOKEN` o `RESEND_TOKEN_<DOMAIN>` establecidos | Reenviar API | Sí |
| 3 | `SMTP_CONFIG` tiene una entrada para el dominio actual | worker-mailer SMTP | Sí |
| 4 | `SEND_MAIL` vinculado y dominio del remitente permitido por `SEND_MAIL_DOMAINS`, o la lista está desactivada/vacía (ninguno de los anteriores) | **Vinculación con Cloudflare (recomendada como principal)** | Sí |
| — | Ninguno de los anteriores | Lanza excepción | — |

> [!NOTE]
> Configura el secreto del Worker `SEND_MAIL_FALLBACK_PROVIDERS` con una lista JSON ordenada, por ejemplo `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]`. Cada entrada usa su propio token de Resend o la configuración SMTP por dominio con el formato de `SMTP_CONFIG`. Si el envío falla, se prueba la siguiente opción hasta que una tenga éxito. Si la respuesta tarda demasiado tras aceptar el mensaje, puede haber entregas duplicadas. Los envíos de respaldo exitosos siguen las reglas de saldo habituales.
>
> Añade `"domains":["example.com"]` a una entrada de respaldo de Resend para exigir una coincidencia exacta del dominio del remitente, sin distinguir mayúsculas y minúsculas ni tener en cuenta los espacios iniciales y finales. Si omites `domains`, se admiten todos los dominios. Con `[]` se omite esa entrada.
>
> En la configuración de usuarios del panel de administración, conserva el remitente principal y añade las direcciones en orden en **Remitentes de verificación de respaldo**. Usa un dominio de envío configurado para cada dirección. Todos los intentos usan el mismo código de verificación. Quien tenga acceso a la carpeta de enviados del remitente podrá leer el código. Los correos de verificación del sistema cuentan para el límite global sin descontar saldo de la dirección remitente.

## Usar el enlace de binding `send_email` de Cloudflare (Recomendado) {#using-the-cloudflare-send-email-binding-recommended}

Solo disponible al desplegar mediante CLI. Agregue a `wrangler.toml`:

```toml
# Send emails via the Cloudflare send_email binding
send_email = [
   { name = "SEND_MAIL" },
]
```

> [!warning] Importante
> El nombre de enlace debe ser `SEND_MAIL` — diferente del ejemplo oficial de Cloudflare `SEND_EMAIL`.

Después de los pasos siguientes, puede enviar directamente a cualquier dirección externa:

1. Añadir el dominio del remitente al Servicio de Correos en el Panel de Control de Cloudflare (enviar a destinatarios arbitrarios requiere Workers Paid).
2. Agregue el enlace `send_email` mostrado anteriormente a `wrangler.toml`.
3. Desplegar el Worker

Por defecto, no se requiere ninguna variable de entorno adicional. Para restringir el canal de fallback, establezca `SEND_MAIL_DOMAINS` en un array JSON válido, como `["example.com"]`. Un array no vacío permite solo los dominios de remitente listados; dejarlo sin definir o vacío permite todos los dominios. Un valor JSON inválido se parsea como una lista vacía y, por lo tanto, permite también todos los dominios; no utilice un valor simple como `example.com`.

## Enviar correos electrónicos con Resend {#send-emails-using-resend}

Regístrese en `https://resend.com/domains` y agregue registros DNS según las instrucciones.

> [!WARNING] Estado del proxy de registros DNS en Cloudflare
> Reenviar los registros CNAME de verificación de dominio **debe establecerse en DNS-only** (nube gris).
> El panel de control de DNS de Cloudflare. Los registros proxy (nube naranja) evitarán que Resend...
> Finalizar la verificación, y un único intento fallido puede tomar varias horas antes de
> El Retry está disponible. Véase [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515).

Si tu proveedor DNS añade automáticamente el nombre de la zona, usa el nombre relativo. Para crear `a.b.example.com` en la zona `b.example.com`, introduce `a`. Tras agregar un registro MX, comprueba el nombre publicado:

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

Cree un `api key` en la página `API KEYS`.

Luego ejecute el siguiente comando para agregar `RESEND_TOKEN` a los secretos:

> [!NOTE]
> Si te resulta problemático, también puedes ponerlo directamente en texto plano debajo de `[vars]` en `wrangler.toml`, pero esto no se recomienda.

Si se desplegó a través de la interfaz UI, puede añadirlo bajo `Variables and Secrets` en la interfaz UI Cloudflare.

```bash
# Switch to worker directory
cd worker
wrangler secret put RESEND_TOKEN
```

Si tiene varios dominios con diferentes `api keys`, puede agregar múltiples secretos en `wrangler.toml`, llamado `RESEND_TOKEN_` + `<UPPERCASE DOMAIN WITH . REPLACED BY _>`, por ejemplo:

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## Enviar correos electrónicos usando SMTP {#send-emails-using-smtp}

El formato de `SMTP_CONFIG` es el siguiente. **La clave debe ser su propio dominio de envío**, y el valor es la configuración SMTP.

Para detalles sobre el formato de configuración SMTP, consulte [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md).

> [!warning] Importante
> La clave JSON (por ejemplo, `your-domain.com` en el ejemplo a continuación) debe ser reemplazada por **tu propio dominio** — el dominio configurado en tu variable `DOMAINS`.
> Esta es una de las errores de configuración más comunes. No copie el dominio de ejemplo directamente.

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

**Referencia de campo:**

| Campo | Descripción |
|-------|-------------|
| clave (por ejemplo, `your-domain.com`) | El dominio de envío debe coincidir con el dominio configurado en `DOMAINS`. |
| `host` | Dirección del servidor SMTP, por ejemplo `smtp.mailgun.org`, `smtp.gmail.com`, o su servidor SMTP autohostado |
| `port` | Puerto SMTP, generalmente `465` (SSL) o `587` (STARTTLS) |
| `secure` | ¿Usar SSL/TLS? Establecer `true` para el puerto 465, `false` para el puerto 587. |
| `authType` | Método de autenticación, generalmente `["plain", "login"]` |
| `credentials.username` | Nombre de usuario para inicio de sesión en el servidor SMTP |
| `credentials.password` | Contraseña de inicio de sesión del servidor SMTP |

Si tiene **múltiples dominios** que utilizan servicios SMTP diferentes, agregue múltiples claves en el mismo JSON:

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

Luego ejecute el siguiente comando para agregar `SMTP_CONFIG` a los secretos:

> [!NOTE]
> Si te resulta problemático, también puedes ponerlo directamente en texto plano debajo de `[vars]` en `wrangler.toml`, pero esto no se recomienda.

Si se desplegó a través de la interfaz UI, puede añadirlo bajo `Variables and Secrets` en la interfaz UI Cloudflare.

```bash
# Switch to worker directory
cd worker
wrangler secret put SMTP_CONFIG
```

## Cuentas de usuario, Buzones de correo, Direcciones de correo electrónico y Permisos de envío {#user-accounts-mailboxes-email-addresses-and-send-permission}

Estos conceptos están relacionados, pero identifican objetos diferentes:

| Concepto | Descripción |
|---------|-------------|
| Cuenta de usuario | Inicia sesión en el centro de usuarios y puede vincular y gestionar múltiples buzones de correo. La dirección de correo de la cuenta no es automáticamente una dirección de envío o recepción. |
| Buzón de correo | El objeto de cara al usuario que contiene una bandeja de entrada, correos enviados, capacidad de envío y configuraciones de buzón. |
| Dirección de correo electrónico | El valor concreto que identifica una buzón de correo, como `name@example.com`. El buzón actual se autentica mediante su JWT de dirección. |
| Envíe permiso y saldo | Los registros de permisos y saldo en `address_sender` se gestionan de forma independiente **por dirección de correo electrónico**; los roles de usuario configurados por `NO_LIMIT_SEND_ROLE` pueden evitar los controles de saldo de direcciones. |

Varios direcciones de correo electrónico vinculadas al mismo cuenta de usuario, por lo tanto, no comparten permisos de envío ni saldo. Para solicitar permiso para una dirección:

1. Cambiar a la bandeja de correo que necesita enviar correos
2. Abre la página **Enviar correo**.
3. Haga clic en **Solicitar acceso**

La solicitud afecta únicamente la dirección seleccionada en ese momento. Después de cambiar a otra dirección, verifique el saldo de esa dirección y solicite permiso por separado si es necesario. Una dirección de correo también puede contener permiso para enviar sin estar vinculada a una cuenta de usuario.

## Mecanismo de envío de saldo {#send-balance-mechanism}

Un correo electrónico necesita su propio saldo de envío para enviar correos. El mecanismo de saldo funciona de la siguiente manera:

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

Con esta configuración, un buzón vinculado recibe 5 créditos una sola vez si no tiene registro de permiso de envío. Las solicitudes pendientes también impiden la asignación. Las asignaciones automáticas figuran como revisadas y las solicitudes manuales como pendientes. Al eliminar el buzón se conserva el registro anterior como revocado, se desactiva el envío y se borra el saldo. Al recrearlo se puede solicitar otra revisión con saldo cero. Solo un administrador puede restablecer la asignación inicial eliminando el registro.

1. **Auto-inicialización del límite por defecto**: Cuando `DEFAULT_SEND_BALANCE > 0`, el sistema inicializa automáticamente el límite por defecto cuando el usuario abre la página de envío o llama a la API send-mail por primera vez.
2. **Solicitud de Manual**: Si `DEFAULT_SEND_BALANCE = 0`, cambie a la dirección de correo electrónico objetivo en la interfaz y haga clic en **Solicitar Acceso** para crear un registro pendiente de acceso de envío para la dirección actual.
3. **Envío ilimitado**: Los métodos siguientes pueden evitar los controles de saldo:
   - Agregue la dirección a la "Lista de direcciones de envío sin límite" en la consola de administración
   - Configure la variable de entorno `NO_LIMIT_SEND_ROLE` para especificar los roles que pueden enviar sin limitaciones.

> [!NOTE]
> El código añade créditos al buzón de destino. Si no existe un registro y el buzón cumple los requisitos, recibe primero los créditos iniciales. Si la eliminación revocó un registro existente, al recrear el buzón solo se activan los créditos canjeados. Solo un administrador puede levantar una suspensión administrativa.
>
> El envío directo por el canal compatible cuenta para los límites sin consumir saldo. Para los remitentes sujetos al control de saldo, los envíos exitosos por los niveles 2 a 4 o un canal de respaldo consumen saldo.
>
> Los límites de envío se aplican a **todos** los canales de envío, incluyendo los rutas de envío administrativos.
>
> Las ventanas diaria y mensual se calculan en **UTC**.
>
> La implementación actual de límite es una **protección suave**. Es adecuada para el control rutinario de cuotas, pero no debe considerarse una barrera de coste de parada estricta en caso de errores en la base de datos o alta concurrencia.

## Envíe correos electrónicos a direcciones de reenvío autenticadas en Cloudflare {#send-emails-to-authenticated-forwarding-addresses-on-cloudflare}

Caso de uso típico: dominios no añadidos o usuarios de tasa gratuita de Workers.

En este modo de compatibilidad, el correo se envía a través de `SEND_MAIL` unión sólo cuando el destinatario está en el administrador `Verified Address List`.
