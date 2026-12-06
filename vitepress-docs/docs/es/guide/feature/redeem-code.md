# Códigos de canje {#redemption-codes}

Establezca `ENABLE_REDEEM_CODE = true` para habilitar la página independiente `/redeem` para la validación de códigos y el asignación de beneficios. El pago, los pedidos, el inventario y la emisión de tarjetas quedan fuera de este proyecto. Los códigos generados en Admin pueden exportarse a una plataforma de ventas externa. Cuando está deshabilitado, la entrada de página, el menú de administrador y las API relacionadas no están disponibles.

Opcionalmente, establezca `REDEEM_CODE_URL` en la página externa donde los usuarios obtienen los códigos. La página de canje oculta este enlace cuando la variable no está configurada.

## Canjear un código {#redeem-a-code}

- Abre la página de canje del sitio, ingresa el código y busca la información correspondiente.
- Revisa los beneficios y el destino antes de confirmar.
- Un código puede otorgar un rol, enviar créditos a una bandeja de correo o una bandeja de correo personalizada.

[![Formulario de canje que muestra los tres tipos de beneficios disponibles](/screenshots/redeem-user-es.webp)](/screenshots/redeem-user-es.webp)

## Base de datos {#database}

Ejecute la migración de la base de datos desde la página de la base de datos de administración después de la actualización. Los archivos de migración y `db/schema.sql` son la fuente de verdad para la estructura de las tablas.

Cuando el Administrador crea códigos, el Worker utiliza `crypto.randomUUID()` para generar códigos UUID v4 sin prefijo fijo. `code` almacena el código de canje en texto plano que distingue entre mayúsculas y minúsculas, para que las exportaciones del Administrador contengan códigos útiles. `redeem_type` selecciona el gestor de negocios, y `value` es una cadena de texto plana que es procesada por ese gestor. El sistema mantiene `redeemed`, `result` y el fecha y hora del canje. `result` almacena el resultado del canje en JSON, cifrado con AES-256-GCM utilizando una clave derivada de `JWT_SECRET`. Cada código requiere una fecha futura de caducidad `expires_at`; el canje y la consulta de resultados se detienen después de que expira. Cambiar `JWT_SECRET` anula tanto las credenciales de dirección existentes como los resultados de redención almacenados.

La plataforma externa solo vende y distribuye códigos exportados desde Admin. Este proyecto no gestiona pagos, pedidos o inventario.

## Beneficios soportados {#supported-benefits}

### Beneficios del rol {#role-benefits}

```text
redeem_type = role
value = vip
```

El rol debe existir en `USER_ROLES` y no puede ser igual a `ADMIN_USER_ROLE`. La redención aplica todos los privilegios de prefijo, dominio, número de direcciones y envío configurados para ese rol. Configure un rol con `prefix: ""` para direcciones sin prefijo permanente.

El canje evita sobrescribir un rol existente que difiere tanto del rol por defecto como del rol objetivo, dejando el código sin usar. Esta verificación también se aplica a las canjes simultáneos de diferentes roles. Cuando los usuarios autenticados canjean por sí mismos, la página actualiza su configuración de rol y su token de acceso.

### Créditos de envío {#sending-credits}

```text
redeem_type = send_balance
value = 100
```

Esto se suma a `address_sender.balance` para la dirección objetivo ingresada en la página de canje. Los buzones sin registro del remitente reciben primero `DEFAULT_SEND_BALANCE`, y luego los créditos canjeados; los registros existentes no reciben los créditos por defecto nuevamente. Los créditos pertenecen a una dirección de correo electrónico. La redención no vuelve a habilitar una dirección deshabilitada por un administrador.

### Buzón personalizado {#custom-mailbox}

```text
redeem_type = address_prefix_once
value = vip
```

`value` acepta letras minúsculas y dígitos, o puede estar vacío, y debe dejar al menos un carácter bajo `MAX_ADDRESS_LEN` para la entrada del usuario. El sistema antepone el valor al nombre ingresado, y luego crea la dirección con el prefijo del sistema deshabilitado; la expresión regular y la lista de bloqueo del nombre de dirección configurado siguen aplicándose. Por lo tanto, un valor vacío crea una dirección sin prefijo. El primer canje crea una dirección y escribe la respuesta completa en `result` en formato cifrado. La página solo muestra la dirección y las credenciales; no cambia automáticamente a o conecta la bandeja de correo. Los intentos posteriores de canje antes de la expiración devuelven el mismo resultado completo. Si la limpieza de direcciones temporales elimina su fila, el resultado ya no está disponible y el sistema no vuelve a crear la dirección.

## Administrador {#admin}

La página del código de canje de Admin filtra por un tipo a la vez y muestra columnas de negocio específicas para cada tipo. La generación por lotes y la exportación utilizan tanto el tipo seleccionado actualmente. Los códigos de un lote comparten su valor de beneficio, estado activo y fecha de expiración, con un límite de 500 códigos UUID v4 por lote. Después de la generación, la página descarga un archivo CSV que contiene únicamente ese lote.

La exportación a CSV también está limitada a un solo tipo por operación y contiene códigos en texto plano utilizables. El diálogo de exportación requiere un límite de filas, limitado a 10,000.

La exportación CSV normal puede contener el JWT o la contraseña de un buzón canjeado. Comparte con terceros solo el CSV que se descarga al generar un lote nuevo.

## API {#api}

| Endpoint | Propósito |
| --- | --- |
| `POST /redeem_api/query` | Pregunte por el tipo, valor y estado del código |
| `POST /redeem_api/result` | Recuperar el resultado de un código canjeado que aún no ha expirado |
| `POST /redeem_api/redeem` | Crear una dirección, actualizar un rol o añadir créditos de envío |

Los endpoints de canje para usuarios evitan la autenticación de dirección, usuario y Administrador; el propio código es la credencial para canjear. La contraseña configurada para acceso al sitio sigue teniendo prioridad. Los endpoints también aplican límites de solicitudes por IP y controles de acceso. Las escrituras de rol y crédito se consumen una sola vez, de forma atómica. La primera solicitud exitosa de dirección especial guarda el resultado completo, que sigue siendo recuperable hasta la expiración.

El límite de solicitudes por IP se aplica si existe el binding `RATE_LIMITER` y Cloudflare proporciona la IP del cliente.

Consulta el resultado con `POST /redeem_api/result` mientras el código esté activo y vigente. Cada respuesta incluye `type` y los campos indicados abajo.

- `role`: `user_email`, `role`.
- `send_balance`: `address`, `amount`.
- `address_prefix_once`: `address`, `jwt`, `password` (si se configuró). El buzón debe seguir existiendo. Si se eliminó, el endpoint de consulta devuelve HTTP 400.

Repetir `POST /redeem_api/redeem` devuelve la respuesta completa guardada solo si el código creó un buzón personalizado que aún existe. Los códigos de roles o créditos ya usados devuelven HTTP 400 al intentar canjearlos otra vez.

## Añadir tipos de beneficios {#adding-benefit-types}

Para agregar un beneficio, registre un nuevo gestor de `redeem_type` con validación estricta de `value`, una vista previa segura y su lógica de negocio. La tabla `redeem_codes` no necesita cambiar.
