# Guía de administración {#admin-walkthrough}

Abre la Consola Administrativa en `/admin` utilizando una contraseña de administrador o una cuenta con el rol de administrador. [Acceso y permisos de administrador](./admin)

## Buzones de correo, usuarios y roles {#mailboxes-users-and-roles}

- En **Gestión de buzones**, realice búsquedas o ordena direcciones, examine sus conteos de correos, cree direcciones en lotes y gestione los buzones existentes.
- Utilice la sección **Correos** para inspeccionar los correos recibidos, los de dirección desconocida y los enviados.
- Utilice las configuraciones de acceso del remitente para otorgar o limitar el envío.

[Gestión de buzones y exportación por lotes](./admin) · [Configuración de envíos](../config-send-mail)

[![Lista de buzones de administración con operaciones por dirección](/screenshots/addresses-es.webp)](/screenshots/addresses-es.webp)

- En **User**, inspecciona las direcciones vinculadas de una cuenta, asigna su rol o gestiona el acceso.
- Los límites por rol controlan cuántos direcciones puede asociar un usuario.
- Los ajustes API del Worker también pueden restringir dominios y prefijos según el rol.

[Administración de usuarios](./admin-user-management) · [Variables API del Worker](../worker-vars)

[![Lista de cuentas en el consola de administración](/screenshots/users-es.webp)](/screenshots/users-es.webp)

[![Límites de dirección para dos roles de ejemplo](/screenshots/roles-es.webp)](/screenshots/roles-es.webp)

Utilice los ajustes **OAuth2** en **Usuario** para registrar un proveedor y configurar su llamada de callback.

[Guía OAuth2](./user-oauth2)

[![Configuración del proveedor OAuth2](/screenshots/oauth-es.webp)](/screenshots/oauth-es.webp)

## Controles de abuso y IA {#abuse-controls-and-ai}

- La administración del buzón incluye restricciones de IP y ASN, bloqueo de huellas dactilares, límites de solicitudes y acceso para los remitentes.
- Los operadores también pueden configurar contraseñas del sitio, Turnstile, reglas de spam y reenvío.

[Controles de acceso administrativo](./admin) · [Configuración de los Workers](../worker-vars) · [Bloqueo de remitentes entrantes](./admin#received-email-sender-blocklist)

[![Configuración de IP y límite de solicitudes](/screenshots/access-es.webp)](/screenshots/access-es.webp)

- La lista de selección de extracción de IA determina qué buzones pueden procesar códigos y enlaces recibidos.
- La extracción admite reglas locales o un modelo de IA configurado.
- Los resúmenes y traducciones a petición tienen ajustes separados.

[Configuración de IA](./ai-extract)

[![Lista de permisos para direcciones de extracción de IA](/screenshots/ai-es.webp)](/screenshots/ai-es.webp)

## Códigos de canje {#redemption-codes}

- Elija un tipo de beneficio, genere códigos en lotes, luego busque, desactive o exporte los códigos según sea necesario.
- Los usuarios pueden buscar un código antes de reclamarlo.

[Guía de código de canje](./redeem-code)

[![Tipos de códigos de canje y acciones de lote](/screenshots/redeem-es.webp)](/screenshots/redeem-es.webp)

## Base de datos, estadísticas y limpieza {#database-statistics-and-cleanup}

- **Configuración rápida → Base de datos** muestra las versiones de esquema en ejecución y esperadas.
- Utilice esta página para inicializar o migrar la base de datos cuando sea necesario.
- Seleccione el plan D1 para comparar el uso con su capacidad.
- Funciones opcionales como la expiración de direcciones o correos brutos fragmentados pueden requerir una migración de esquema.

[Configuración D1](../ui/d1) · [Indicadores de funciones del Worker](../worker-vars)

[![Versiones del esquema y capacidad de almacenamiento D1](/screenshots/database-es.webp)](/screenshots/database-es.webp)

- **Estadísticas** muestra el correo, la dirección y los totales de cuenta, además de las tendencias diarias.
- Seleccione un rango de tiempo para analizar los cambios en el correo entrante, el correo saliente, las inscripciones y las nuevas direcciones.

[Detalles de estadísticas](./admin#statistics)

[![Estadísticas de administración con tendencias diarias de datos de muestra](/screenshots/statistics-es.webp)](/screenshots/statistics-es.webp)

- En **Mantenimiento**, seleccione una categoría de limpieza y umbral de edad.
- Revisa antes de ejecutar la limpieza o activar la tarea programada.
- La limpieza programada requiere un disparador de cron del Worker.
- Las políticas cubren correo antiguo, buzones inactivos o sin envoltura, y direcciones caducadas.

[Configuración de Cron](../worker-vars)

[![Controles de mantenimiento para limpiezas programadas o manuales](/screenshots/cleanup-es.webp)](/screenshots/cleanup-es.webp)
