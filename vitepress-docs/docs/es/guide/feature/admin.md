# Consola de administración {#admin-console}

> [!NOTE]
> Necesita configurar `ADMIN_PASSWORDS` o `ADMIN_USER_ROLE` para acceder a la consola de administrador
> Configuración de rol de administrador: si el rol del usuario es ADMIN_USER_ROLE, pueden acceder a la consola de administrador.

Después de desplegar la aplicación frontend, haga clic en el logotipo en la esquina superior izquierda 5 veces o visite la ruta `/admin` para entrar en la Consola Administrativa.

Necesita configurar `ADMIN_PASSWORDS` en el backend o asegurarse de que el rol del usuario actual sea `ADMIN_USER_ROLE`; de lo contrario, el acceso a la consola será denegado.

## Exportación de enlace para creación y inicio de sesión en el buzón de lotes {#batch-mailbox-creation-and-login-link-export}

En **Consola de administración → Gestión de buzones → Crear dirección de correo**, cambie el modo de creación de la opción predeterminada **Creación individual** a **Creación por lotes**. Seleccione el dominio, el prefijo y el subdominio aleatorio/personalizable opcional, luego ingrese un número de lotes entre **1 y 100** (por defecto 10) y haga clic en **Crear lote**. Cada buzón recibe un nombre aleatorio generado por el navegador. El modo único muestra el campo de nombre; el modo por lotes muestra el campo de cantidad. Ambos modos comparten la configuración del dominio.

La creación se realiza de forma secuencial y muestra el progreso completado/solicitado. Si la solicitud falla, la creación se detiene sin intentar volver a intentarla y conserva los éxitos confirmados. Una solicitud interrumpida podría haber creado una bandeja de correo con un resultado desconocido; verifique la lista de bandejas de correo antes de iniciar otro lote. Dejar la vista detiene las solicitudes futuras.

Haga clic en **Exportar CSV** para abrir el diálogo de exportación, elija un formato y luego haga clic en **Descargar CSV** para descargar un archivo CSV en UTF-8 que contiene únicamente `address` y `login_url`. Cada enlace abre la bandeja de correo creada en esta interfaz. Las filas exitosas se acumulan a lo largo de los lotes y permanecen cuando se cambia el modo de creación, hasta que se haga clic en **Borrar resultados** o se salga de la vista; se mantienen únicamente en la memoria. El cambio de modo, las configuraciones compartidas, la exportación y la limpieza no están disponibles durante la creación.

- **CSV seguro para hojas de cálculo** (`mailbox-login-links.csv`): para Excel o Google Sheets. Una celda que comienza con `=`, `+`, `-`, `@`, tabulador o retorno de línea (por ejemplo, una dirección de tal `PREFIX`) se escribe con un `'` al inicio, para que las hojas de cálculo la mantengan como texto. Los programas que leen este archivo ven el `'` como parte del valor.
- **CSV sin pérdidas** (`mailbox-login-links-raw.csv`): para scripts y programas. Solo citas estándar en CSV, por lo que el analizador de CSV devuelve las direcciones y enlaces de inicio de sesión originales sin cambios. No lo abra en una hoja de cálculo si la dirección comienza con uno de los caracteres anteriores.

Cualquiera que tenga un enlace de inicio de sesión puede acceder a esa bandeja de correo. Trate el CSV como credenciales de la bandeja de correo y compártalo de forma privada. Las implementaciones privadas todavía requieren sus credenciales de acceso al sitio existentes; estas no se incluyen en la exportación.

## Contraseños de administrador vs Cuentas de usuario {#admin-passwords-vs-user-accounts}

`ADMIN_PASSWORDS` es la contraseña para la Consola Administrativa. No es una cuenta de usuario del sitio.
y no corresponde a ninguna bandeja de correo. Ingresar con una contraseña de administrador otorga acceso a
La consola, pero ese inicio de sesión en sí no puede recibir correos.

Las cuentas de usuario del sitio se almacenan en la tabla `users` y utilizan el flujo de inicio de sesión de usuario. ¿Puede un usuario...
Recibir correos depende de si han creado o vinculado una bandeja de correo. Crear un usuario normal
El correo electrónico de la cuenta `admin@example.com` no otorga automáticamente permisos de administrador.

Si desea un cuenta de usuario para acceder a la consola de administrador, configure `ADMIN_USER_ROLE` y asigne el
La misma función para ese usuario en la gestión de usuarios.

![admin](/feature/admin.png)

## Estadísticas {#statistics}

La página de Estadísticas muestra los totales a nivel del sitio para el correo recibido, los buzones, los usuarios y el correo enviado, además de los buzones y usuarios activos durante los últimos 7 y 30 días. La actividad se basa en la última hora de actualización de cada registro.

Utilice el selector de fechas para ver tendencias relacionadas con los correos recibidos y enviados, la creación de buzones y los registros de usuarios. Los gráficos cuentan los registros mantenidos según la fecha UTC, y los rangos personalizados pueden abarcar hasta 30 días.

## Ordenación de la lista de buzones {#mailbox-list-sorting}

**Admin Console → Mailbox Management → Mailboxes** admite ordenación por columnas. Haga clic en el encabezado de una columna para activar el orden ascendente/descendente para:

- ID
- Dirección de correo electrónico
- Creado el:
- Actualizado en
- Cuenta de correos
- Enviar Contador

Al buscar direcciones de correo electrónico, la paginación se reinicia automáticamente en la página 1.

## Bloqueo de remitentes entrantes {#received-email-sender-blocklist}

Abre **Gestión de buzones → Configuración global de buzones** y busca **Palabras bloqueadas para recibir correo**.

Introduce una dirección de remitente completa o parcial, por ejemplo `@example.com`. El Worker busca el texto en el remitente del sobre SMTP y en todas las direcciones de la cabecera `From`. Distingue mayúsculas y minúsculas e ignora los nombres visibles. Por defecto, rechaza las coincidencias antes de analizar o guardar el cuerpo del mensaje.

Las palabras bloqueadas para los nombres de buzón se aplican por separado al crear direcciones.

Para guardar una lista de remitentes con al menos una entrada en la consola de administración, hace falta un binding `KV`. Sin él, la API devuelve HTTP 400. Si el despliegue no usa KV, configura la variable de entorno [`BLACK_LIST`](../worker-vars#email-reception-related-variables) del Worker con palabras separadas por comas. Se aplican las mismas reglas de coincidencia.

Actualiza todos los Workers que comparten esta base de datos D1 y todas las interfaces conectadas. Para conservar los mensajes que coincidan con cualquiera de las dos listas, actualiza D1 a `v0.0.15` en la consola de administración, en **Configuración rápida → Base de datos → Migrar base de datos**. Tras la migración, `GET /admin/account_settings` devuelve `junkFolderAvailable: true`.

Las bases anteriores a `v0.0.4` sin la columna `metadata` siguen recibiendo correo en la bandeja de entrada. Hasta la migración, el reenvío conserva el original porque el Worker no puede identificarlo con certeza para eliminarlo.

Si una base de datos existente no tiene `db_version`, sigue la [guía de actualización de D1](../ui/d1#update-database-schema). Comprueba el esquema, aplica los parches pendientes en orden de publicación y después ejecuta `POST /admin/db_migration`. No inicialices una base de datos actualizada solo en parte.

Si aplicaste `db/2026-12-24-mail-junk.sql` manualmente en `v0.0.14`, también debes hacer clic en **Migrar base de datos** para registrar la nueva versión. El archivo SQL solo actualiza el esquema.

En **Configuración global de buzones**, activa **Mover el correo bloqueado a Correo no deseado** (`emailRuleSettings.moveBlockedToJunk`) y haz clic en **Guardar** en la parte superior de la página.

Si se permiten direcciones desconocidas, solo los administradores pueden leer el spam anterior al registro.

Para borrar las palabras clave de los remitentes, consulta la configuración con `GET /admin/account_settings`. Conserva los demás valores, integra `{"fromBlockList": [], "clearFromBlockList": true}` en la configuración completa y envíala con `POST /admin/account_settings`. Un arreglo vacío por sí solo conserva las palabras clave.

Omite `emailRuleSettings.moveBlockedToJunk` si no ha cambiado. Solo se conserva el valor actual de esta opción. Coordina las demás modificaciones con los otros administradores para evitar sobrescribir sus cambios con valores anteriores. Si `verifiedAddressList` contiene valores y se eliminó el enlace `SEND_MAIL`, restáuralo antes de guardar para evitar el error HTTP 400.

Se mantienen las comprobaciones configuradas de destinatarios desconocidos y autenticación del remitente. Los mensajes de **Correo no deseado** no activan reenvíos, respuestas automáticas, extracción con IA ni notificaciones. Puedes verlos en el buzón completo, el centro de usuarios o la consola de administración. La limpieza programada incluye la bandeja de entrada y el correo no deseado.

::: warning Volver a una versión sin la carpeta Correo no deseado
Los Workers antiguos pueden mostrar el correo no deseado en la bandeja de entrada, enviarlo durante una prueba de webhook o eliminarlo al vaciar la bandeja de entrada de una dirección. Las interfaces antiguas pueden abrir la vista previa y cargar imágenes remotas automáticamente.

Desactiva la opción, haz clic en **Guardar** y espera a que terminen las entregas en curso. Mantén las versiones nuevas activas mientras haces una copia de seguridad de todo el correo no deseado y lo retiras de D1, incluidos los fragmentos de `raw_mail_chunks`. Vuelve a la versión anterior solo después de comprobar que no quedan datos de esos mensajes.
:::

## Si su sitio web es para acceso privado únicamente, puede desactivar esta verificación {#if-your-website-is-for-private-access-only-you-can-disable-this-check}

`DISABLE_ADMIN_PASSWORD_CHECK = true`

Antes de habilitar esta opción, restringe todas las rutas de administración con controles de acceso independientes. Se omite la comprobación de la contraseña de administración, por lo que cualquiera que pueda acceder a esas rutas, incluso con solo la contraseña del sitio, puede realizar operaciones administrativas.

## Lista negra / lista blanca de IPs {#ip-blacklist-whitelist}

Configurar control de acceso en el Consola de Administración → **Configuración de Lista Negra de IPs**. Aplica a: creación de direcciones, envío de correos, API de envío de correos externos, registro de usuarios y endpoints de verificación de códigos.

### Lista blanca de IPs (Modo estricto) {#ip-whitelist-strict-mode}

Cuando esté activado, **solo** las IPs en la lista blanca pueden acceder a los endpoints protegidos; todos los demás recibirán 403.

- Entradas simples: coincidencia exacta (sin subcadena), por ejemplo `1.2.3.4`
- Entradas de regex: utilizar patrones anclados, por ejemplo `^192\.168\.1\.\d+$`
- Las IPs en la lista blanca omiten los checks de la lista negra
- Si la lista blanca está activada pero está vacía, el servidor ignora el cambio (modo fall-open para evitar bloqueo).

### Lista negra de IPs {#ip-blacklist}

Cuando esté activado, las IPs coincidentes reciben 403. Soporta coincidencia de texto con subcadena o regex.

### Lista negra de organizaciones ASN {#asn-organization-blacklist}

Bloque por nombre del ISP/proveedor, sin distinción de mayúsculas. Soporta coincidencia de texto o regex.

### Lista negra de huellas de navegador {#browser-fingerprint-blacklist}

Bloquea solicitudes por el encabezado `x-fingerprint` mediante una subcadena que distingue mayúsculas y minúsculas o una expresión regular.

### Límite diario de solicitudes {#daily-request-limit}

El contador diario por IP requiere un binding `KV`. Se reinicia a medianoche UTC y devuelve 429 cuando el contador alcanza el límite configurado (1–1.000.000). Las solicitudes concurrentes pueden superar ese límite.
