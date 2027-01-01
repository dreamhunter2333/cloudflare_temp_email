<!-- markdownlint-disable-file MD004 MD024 MD033 MD034 MD036 -->
# Historial de cambios

<p align="center">
  <a href="../../CHANGELOG.md">English</a> |
  <a href="../../CHANGELOG.ZH-CN.md">简体中文</a> |
  <a href="CHANGELOG.JA.md">日本語</a> |
  <a href="CHANGELOG.ES.md">Español</a> |
  <a href="CHANGELOG.PT-BR.md">Português (Brasil)</a> |
  <a href="CHANGELOG.DE.md">Deutsch</a> |
  <a href="CHANGELOG.AR.md">العربية</a> |
  <a href="CHANGELOG.ZH-HANT.md">繁體中文</a> |
  <a href="CHANGELOG.FR.md">Français</a> |
  <a href="CHANGELOG.RU.md">Русский</a> |
  <a href="CHANGELOG.IT.md">Italiano</a>
</p>

## v1.16.0(main)

### Novedades

- feat: |UI| Unificación del buzón y el centro de usuario en una sola página: se elimina el menú izquierdo del encabezado, se mueven Administración y el botón/menú de usuario a la derecha (oculto si el sistema de usuarios está desactivado), se rediseña la barra de direcciones con vista agregada de todos los buzones y se añaden pestañas modernas compatibles con todas las ubicaciones.
- feat: |UI| Completa la migración y rediseño moderno de todas las vistas del Panel de Administración (Usuarios, Configuración, OAuth2, Roles, Configuración global, Códigos de canje, Worker Config, Telegram, Webhook, Extracción IA, Lista negra IP, Base de datos, Mantenimiento, Creación/Lote, Redactar, Estadísticas y Menú móvil) con componentes propios sin etiquetas Naive UI.
- feat: |Interfaz| Abre Apariencia desde la barra superior o el menú móvil. El botón de tema alterna entre los modos automático, claro y oscuro. En el escritorio, el botón muestra el modo seleccionado.
- feat: |Interfaz| Se modernizó el diseño del panel de administración con una barra lateral agrupada en escritorio y un menú móvil, renovando Estadísticas, Buzones, Creación/Creación masiva, Correos/Enviados/Redactar y Control de acceso de remitentes con tarjetas, diálogos y barras de búsqueda adaptadas al tema.
- feat: |UI| Modernización de las páginas del Centro de usuario (Gestión de direcciones, Bandeja/Enviados/Redactar del usuario, Configuración y diálogos de Passkey, Vincular dirección y retorno OAuth2) con tarjetas, diálogos y barras de búsqueda adaptadas al tema.
- feat: |UI| Modernización de las páginas del buzón principal (Redactar correo, Configuración del buzón, Web Push, Respuesta automática, Adjuntos S3, Direcciones locales y Modo simple) con tarjetas, diálogos y controles adaptados al tema.
- feat: |UI| Modernización de los componentes principales de correo (Bandeja de entrada, Enviados, resumen, visor y selector de direcciones) con barras de herramientas, paneles divididos y diálogos adaptados al tema.
- feat: |UI| Renueva las vistas de entrada (Inicio de sesión, Barra de direcciones, Canje y Acerca de) con tarjetas adaptadas al tema, mejor espaciado y modales responsivos.
- feat: |UI| Renueva la barra superior, el pie de página y la estructura principal con cabecera fija, cambio rápido de tema y cajón de pantalla completa en móvil con selector de tema de tres estados.
- feat: |UI| Añade los modos de tema Automático, Claro y Oscuro junto con 5 temas predefinidos claros y oscuros en la configuración de Apariencia.
- feat: |Correo| Permitir que cada canal de respaldo de Resend se limite a determinados dominios del remitente.
- feat: |Correo| Permite limitar el saldo inicial a buzones vinculados y ver el estado de revisión. Al eliminar el buzón se conserva la solicitud y se desactiva el envío.
- feat: |Correo| Guarda y reutiliza plantillas de correo personalizadas en este navegador para cada buzón (#790).
- feat: |Web Push| Recibe avisos de correo nuevo incluso con la página cerrada.
- feat: |Email| Añade un control opcional con IA para bloquear envíos abusivos. Los correos de verificación del sistema cuentan para el límite global sin descontar saldo de la dirección remitente.
- feat: |Email| Añade un canal de respaldo opcional con Resend o SMTP y una lista desplegable de selección múltiple para los remitentes de verificación de respaldo. Envía los correos de verificación en el idioma del usuario.
- feat: |i18n| Añadir vietnamita (`vi`) a la interfaz, los mensajes del Worker, Telegram y los resúmenes y traducciones de correos con IA.
- feat: |Frontend| Añadir el frontend miuix_frontend.
- feat: |Administración| Configura el número de letras aleatorias y un prefijo personalizado al crear uno o varios buzones.
- feat: |Webhook| Mejorar la plantilla de Bark para usar POST `/push` con `device_key` en el cuerpo JSON en lugar de la URL; el contenido del correo ya no se incluye por defecto y las configuraciones de Webhook guardadas no cambian.
- feat: |i18n| Añadir chino tradicional, francés, ruso e italiano a la interfaz, Worker, Telegram y la documentación.
- feat: |i18n| Localizar los errores de Worker y la selección de idioma de Telegram, y añadir la documentación en árabe
- feat: |Frontend| Añadir un idioma de interfaz en árabe (`ar`) con diseño de derecha a izquierda, fuentes compatibles con el árabe y una traducción completa; el árabe también está disponible como idioma de destino para la traducción de correos.

### Correcciones de errores

- fix: |Frontend| Ocultar los anuncios laterales por debajo de 1200 px y mostrar los avisos en tabletas con hasta seis líneas y desplazamiento.
- fix: |Frontend| Ocultar los anuncios laterales del panel de administración en ventanas de menos de 1440 px de ancho para dar más espacio a las tablas.
- fix: |Frontend| Los resultados y la paginación de los permisos de envío respetan la última búsqueda enviada. El menú de acciones se abre al primer toque en móviles.
- fix: |Frontend| Alinear el icono y el botón de cierre del anuncio con la primera línea de texto.
- fix: |Frontend| Mantiene visibles los estados de los permisos de envío y pone el total a cero si no hay resultados.
- fix: |Frontend| Mostrar los permisos de envío revocados con una insignia gris en el panel de administración.
- fix: |Frontend| El título y el botón para contraer la barra lateral permanecen visibles al desplazarse por el menú de administración en escritorio.
- fix: |Frontend| En la cabecera de escritorio, ocultar primero las etiquetas de estado e idioma y, por último, las de navegación principal.
- fix: |Frontend| El mensaje seleccionado ya no tapa la barra de navegación al desplazarse.
- fix: |Frontend| Adaptar los controles de selección única al ancho disponible y evitar que el filtro de correo salte de línea antes de tiempo y la barra lateral se desplace al cambiar de menú en el panel de administración.
- fix: |Frontend| Permitir ver completo el botón Aplicar del selector de fechas de las estadísticas de administración en pantallas de poca altura.
- fix: |Frontend| Evitar que se recorten las primeras opciones de idioma en el menú móvil.
- fix: |Frontend| Abrir los mensajes recibidos y enviados justo debajo de la barra superior del sitio en dispositivos móviles.
- fix: |Frontend| Evitar que se recorte la insignia de la consola de administración en pantallas estrechas.
- fix: |Frontend| Traducir los nombres de los temas, sustituir la pestaña «Acerca de» duplicada por la página de soporte y redirigir `/admin` a `/admin-portal` para evitar conflictos con la API.
- fix: |Frontend| Evitar que se corten los números de página al cambiar el tamaño de la ventana e invertir las flechas de paginación en diseños de derecha a izquierda.
- fix: |Frontend| Permitir desplazar la página sobre los gráficos de estadísticas del panel de administración y mantener el zoom con Ctrl + rueda.
- fix: |Frontend| Fijar las flechas de paginación en una sola fila, aprovechar todo el ancho bajo el icono de avisos y quitar el botón flotante para volver arriba.
- fix: |Correo| Se ignoran los elementos vacíos y los espacios alrededor de las comas en `BLACK_LIST`. Una coma al final ya no bloquea todo el correo entrante.
- fix: |Frontend| Mostrar los datos y las acciones de las llaves de acceso sin desplazamiento horizontal en pantallas estrechas.
- fix: |Frontend| Mostrar los títulos largos de los diálogos en varias líneas sin recortarlos en pantallas estrechas.
- fix: |Frontend| Mostrar las carpetas vacías y la pestaña completa de ajustes del buzón incluso en pantallas de 320 px. Quitar los buzones eliminados de la lista local.
- fix: |Frontend| Mostrar el nombre del buzón y el dominio en la misma línea si hay espacio, centrar Turnstile y mover el botón de actualización a la esquina superior derecha.
- fix: |Frontend| Volver al formulario de inicio de sesión cuando ya no se pueda crear un buzón y conservar la selección del teclado al pasar el cursor sobre opciones deshabilitadas.
- fix: |Frontend| Conservar la URL de destino al reintentar la carga diferida de una página.
- fix: |Frontend| Reintentar la carga de la hoja de estilos principal hasta tres veces sin recargar la página.
- fix: |Frontend| Mostrar completos los nombres de los modos y temas predefinidos en la página de apariencia en pantallas estrechas.
- fix: |Frontend| Alinear el texto del anuncio en la página «Acerca de» según el sentido de lectura.
- fix: |API| Devolver HTTP 400 si el cuerpo de la solicitud contiene JSON no válido.
- fix: |i18n| Mostrar primero el chino simplificado y después el inglés en los menús de idiomas sin cambiar la detección del idioma del navegador.
- fix: |Telegram| Al bloquear o desbloquear el bot, se confirma el cambio de estado sin enviar mensajes al usuario para evitar errores y reintentos del webhook.
- fix: |Reenvío de correos| Si falla un destino de `FORWARD_ADDRESS_LIST` (por ejemplo, porque no está verificado), se sigue reenviando a las demás direcciones.
- fix: |Frontend| Evita que el aviso del sitio tape el menú de idiomas.
- fix: |Frontend| Los avisos del sitio con el icono de megáfono gris aparecen abajo si la ventana mide menos de 768 px de ancho y arriba a la derecha a partir de 768 px.
- fix: |Frontend| Los textos de enlaces y las URL largas que extrae la IA se ajustan a varias líneas al leer correos en el móvil.
- fix: |Frontend| Si un módulo de la interfaz no se carga tras el despliegue, se reintenta la carga a los 1, 3 y 8 segundos del primer fallo, hasta tres veces por minuto.
- fix: |Frontend| Cloudflare Pages devuelve HTTP 404 para los archivos que no existen en `/assets/`.
- fix: |Administración| Evita solicitudes duplicadas al cambiar de tipo o buscar códigos de canje a partir de la segunda página.
- fix: |Correo| Registrar el motivo por el que `/user_api/verify_code` rechaza una solicitud con HTTP 400.
- fix: |Correo| Registrar el motivo por el que `/api/new_address` rechaza una solicitud con HTTP 400.
- fix: |Correo| Si falla la carga de los créditos de envío, se pueden eliminar las plantillas locales y volver a intentarlo en ambas interfaces.
- fix: |Correo| Consultar los créditos de envío por separado para poder abrir la bandeja de entrada antes de migrar el estado de aprobación.
- fix: |Web Push| Un fallo al cancelar las notificaciones ya no impide cerrar la sesión del buzón. La miniaplicación de Telegram oculta los ajustes de Web Push y mantiene las suscripciones del navegador al desvincular un buzón.
- fix: |Frontend| Al abrir «Enviar correo», no se vuelven a usar las credenciales de cuenta caducadas y se mantiene la sesión del buzón.
- fix: |Frontend| Actualizar Turnstile si falla la creación del buzón y esperar un nuevo token antes de volver a intentarlo.
- fix: |Proxy IMAP| Enviar en STARTTLS la cadena de certificados completa de `imap_tls_cert` y no solo el certificado final, para que los clientes ya no fallen con «unable to get local issuer certificate» al usar un PEM fullchain.
- fix: |Autenticación| Aplicar el límite de solicitudes por IP configurado al inicio de sesión con contraseña de buzones y cuentas de usuario y comparar las contraseñas en tiempo constante. La comparación en tiempo constante también se aplica a las contraseñas de administración y de acceso al sitio.
- fix: |Frontend| Eliminar los espacios y saltos de línea al principio y al final de la credencial antes de iniciar sesión en el buzón.
- fix: |Buzón| Los buzones de la lista de permitidos pueden usar un modelo personalizado en lugar del modelo predeterminado del sitio.
- fix: |Buzón| Basta con activar `ENABLE_CUSTOM_MAIL_PROCESSING` para usar el proxy con modelos personalizados, sin cambiar las rutas del Worker.
- fix: |Webhook| Bloquear SSRF mediante URL de webhook configuradas por el usuario: al activar, probar y entregar solo se aceptan URL http/https públicas sin credenciales incrustadas, ya no se siguen redirecciones (sustituya las URL que redirigen por el destino final), un webhook antiguo desactivado aún puede apagarse y una entrega fallida ya no suprime las demás.
- fix: |Frontend| Mantener visible el menú de idioma de la interfaz en árabe tanto en ordenadores como en móviles.
- fix: |Configuración| Se usa el valor predeterminado para ajustes numéricos no válidos o no finitos (como una cadena vacía, `12abc` o `Infinity`), y se conserva el valor entero anterior de cadenas numéricas como `1e3`.
- fix: |Telegram| Seguir enviando notificaciones de correo por Telegram a los demás destinatarios cuando falla el envío a un chat.
- fix: |Webhook| Usar el cuerpo HTML como respaldo cuando el correo no tiene parte de texto, para que `${parsedText}` no quede vacío en correos solo HTML; conservar las URL de los enlaces al convertir HTML a texto.

### Mejoras

- perf: |Buzón| La bandeja principal y el modo simple omiten el recuento por defecto. Activa «Mostrar el total de páginas» en Apariencia para usar el recuento en la paginación.
- docs: |Docs| Añadir una introducción y una guía de despliegue de la interfaz de tres paneles de Miuix.
- docs: |Docs| Añadir una instrucción copiable para desplegar con un agente de IA al README y a la guía de inicio rápido.

## v1.15.0

### Novedades

- feat: |Buzón| Activa los resúmenes y las traducciones con modelos personalizados mediante `ENABLE_CUSTOM_MAIL_PROCESSING` (desactivado por defecto). La conexión es directa desde el navegador por defecto y puede pasar por un proxy del servidor para modelos con un endpoint HTTPS público.
- feat: |Buzón| Se puede leer opcionalmente los correos almacenados para resúmenes y traducciones (desactivado por defecto); ambos modos comparten un límite de entrada de modelo configurable que se establece en 24,000 caracteres.
- feat: |Buzón| Añadir resúmenes a petición y traducción in situ, incluyendo correos electrónicos en HTML. Los lectores pueden volver al formato original mientras se carga el resumen, y cambiar entre lectores de escritorio y móviles restaura el formato original. Activar el servicio de IA del sitio con `ENABLE_MAIL_PROCESSING` (desactivado por defecto). Soporta Workers AI, OpenAI Chat Completions, OpenAI Responses y Claude Messages, y utiliza la lista de permisos de direcciones de IA existente. El idioma de traducción puede seleccionarse en Configuración de Mailbox (#1243, #1244).
- feat: |Buzón| Agregar la bandera de característica `ENABLE_ADDRESS_EXPIRY` (por defecto `false`); cuando esté activada, soportará el parámetro opcional `expiresAt` al crear direcciones a través de la API (`/api/new_address`, `/admin/new_address`) y la interfaz web (por defecto nunca expira), impondrá la expiración en la autenticación de buzones compartidos y en las verificaciones de usuarios con una dirección única, y limpiará las direcciones expiradas en lotes cron limitados; actualizar el esquema de base de datos a `v0.0.11` (migrar la base de datos antes de activarla; la eliminación real depende del horario cron y del progreso de la limpieza; desactivar detiene la aplicación de la expiración y la limpieza sin borrar los plazos guardados; las implementaciones existentes deben ejecutar `Admin -> Quick Setup -> Database -> Migrate Database`, o `db/2026-11-18-address-expires-at.sql` si ya se encuentra en `v0.0.10`).
- feat: |Almacenamiento de correo| Agregar `ENABLE_RAW_MAIL_CHUNKS` (desactivado por defecto): cuando está activado, los correos nuevos cuyo contenido bruto (o datos gzip) supera 1,000,000 bytes se almacenan en bloques en una nueva tabla `raw_mail_chunks`, de modo que ya no falla el límite de 2MB de filas de D1; la fila del correo y todos los bloques se escriben en un único lote, se reensamblan en orden al leerse y se eliminan mediante una clave foránea en cascada cuando se eliminan correos, direcciones o correos caducados; los correos más pequeños y los correos nuevos, mientras el flag esté desactivado, mantienen el formato existente, y los correos en bloques permanecen legibles después de desactivar el flag; el esquema de base de datos `v0.0.12` es necesario solo para habilitar escrituras en bloques (`Admin -> Quick Setup -> Database -> Migrate Database`, o `db/2026-11-23-raw-mail-chunks.sql` si ya está en `v0.0.11`; hasta entonces, los correos grandes se almacenan como antes, incluso con el flag activado).

### Correcciones de errores

- fix: |Administración| Tras recargar, espera a verificar el rol de la cuenta antes de mostrar el diálogo de contraseña de administrador.
- fix: |Correo enviado| Sanea el HTML antes de mostrar las vistas previas del correo enviado en equipos de escritorio y móviles.
- fix: |Telegram| Añade autenticación opcional para el webhook de Telegram y conserva su URL actual. Conserva las respuestas a la API del bot incluidas en la respuesta del webhook.
- fix: |CI| Limitar a solo lectura el acceso del flujo de trabajo de PR-Agent al contenido del repositorio.
- fix: |Internacionalización del frontend| Escapar la arroba literal `@` como `{'@'}` en los mensajes de en, zh, de, es, ja y pt-BR, incluidos el marcador de posición `forward@example.com` y la ayuda sobre el formato del correo de OAuth2. Con ello se evita el error «Invalid linked format» de vue-i18n. La nueva prueba renderiza todos los mensajes de todos los idiomas.
- fix: |Envío de correo| `/admin/send_mail_by_binding` acepta archivos adjuntos con `encoding: "base64"` y los decodifica en bytes antes de pasarlos a `SEND_MAIL`, de modo que los destinatarios ya no reciben el texto en base64 como archivo; los archivos adjuntos sin marcar quedan sin cambios.
- fix: |Worker| Registre la causa subyacente cuando la creación de dirección devuelve un error genérico.
- fix: |Buzón| Aumentar el tiempo de espera compartido y el límite de salida del modelo para resúmenes y traducciones por correo.
- fix: |Buzón| Renderizar los mensajes de formato único en su formato original, evitar un fondo blanco para los correos de texto plano en modo oscuro, y mostrar el cambio de formato solo cuando ambos cuerpos estén presentes.
- fix: |Buzón| Traduce la columna de vencimiento del buzón en las listas de administradores y usuarios al español, portugués brasileño, japonés y alemán.
- fix: |Proxy SMTP| Envíe `basic_password` como `x-custom-auth` al enviar correos, de modo que el SMTP ya no fallará con 401 cuando el worker establezca `PASSWORDS`.
- fix: |Buzón| Con la `ADDRESS_REGEX` predeterminada, los nombres de direcciones ingresados manualmente (incluidas las llamadas a la API) se convierten a minúsculas antes de filtrarse, por lo que `Alice` genera `alice@...` en lugar de `lice@...`; las reglas personalizadas de `ADDRESS_REGEX` permanecen sin cambios.

### Mejoras

- docs: |Documentación| Corregir los comandos de despliegue, los requisitos de credenciales y bindings y los ejemplos de API en los seis idiomas.
- docs: |Documentación| Resumir la arquitectura en el README, enlazar los detalles en `docs/architecture/` y mostrar la bandeja de entrada en modo claro en cada idioma. Guardar las nuevas capturas de la documentación en WebP sin pérdida.
- docs: |Documentación| Conservar la introducción y situar las insignias del repositorio y el selector de idioma antes de ella, adelantar el historial de estrellas y poner los accesos al despliegue, la demo y la comunidad bajo el selector de idioma y enlazar directamente los tres métodos de despliegue en la guía de despliegue. Agrupar los botones gris azulado de los seis idiomas en dos SVG, uno para cada tema. Destacar la guía de despliegue con el naranja de Cloudflare. Identificar el idioma activo del README y añadir textos alternativos a los indicadores de estado del servicio. Mover la lista completa a documentos separados y las notas de DNS de Resend a la guía de envío.
- docs: |Documentación| Dar a la guía de despliegue y a la de funciones barras laterales propias que comparten artículos. Acortar los pasos de las guías ilustradas y separar las direcciones de las cuentas de usuario. Usar el mismo commit al preparar y publicar la versión de GitHub.
- docs: |Documentación| Mostrar los resúmenes de la versión en chino e inglés agrupados por tema. El agente redacta el aviso de Telegram y el script envía el texto final.
- docs: |Documentación| Revisar las traducciones al japonés, español, portugués de Brasil y alemán, corregir los enlaces por idioma y restaurar los ejemplos de despliegue.
- docs: |Documentación| Haga que el inglés sea el README y el changelog por defecto. Publique READMEs completos, historias de lanzamiento y guías de despliegue en seis idiomas, con capturas de pantalla de buzones localizadas y explicaciones ilustradas de las funciones.
- feat: |Análisis de correo| Exponer el formato de cuerpo original como `bodyFormat` en ambos paquetes WASM, excluyendo los anexos y preservando el resultado de cuerpo existente
- feat: |Buzón| Mostrar una etiqueta de estado `Expired (Pending Deletion)` en Admin `Mailbox Management -> Mailboxes` y listas de buzón de usuario para buzones caducados esperando la limpieza programada o manual
- refactor: |Análisis de correo| Extraer el análisis de correos de backend en un módulo compartido sin cambiar el comportamiento de análisis ni la selección de WASM
- refactor: |Vencimiento de dirección| Extraer los controles de vencimiento compartidos, eliminar las consultas duplicadas y los envoltorios de fallback, validar el formato y la zona horaria de `expiresAt` (una fecha futura válida antes del 2100 UTC), omitir `expires_at` de las respuestas de creación y añadir la columna de vencimiento únicamente durante la migración de versión.
- docs: |Configuración de la cuenta| Distinguir el bloqueo de nombres al crear buzones del bloqueo de remitentes entrantes y explicar que los mensajes coincidentes se rechazan y no llegan a la papelera (#983)
- docs: |Configuración de la cuenta| Corregir la ruta del menú para bloquear remitentes y documentar el requisito de KV al guardar y la alternativa `BLACK_LIST`.

## v1.14.0

### Novedades

- feat: |Reenvío de correos| Añade filtros de expresiones regulares para la dirección del destinatario a las reglas de reenvío. Reutiliza el envío interno y permite exigir que coincida cualquiera de las condiciones o que coincidan todas.
- feat: |Inicio de sesión en la bandeja de correo| Mantener el acceso con token de sesión con detalles de vencimiento, ocultar el contenido de credenciales heredadas y bloquear los cambios de caché heredados en modo de contraseña única, mientras se conserva la eliminación de caché
- feat: |Sesiones de buzón de correo| Extender la emisión de JWT renovables de 30 días a la creación de buzones y al acceso para usuarios autorizados, administradores y Telegram.
- feat: |Sesiones de buzón de correo| Actualice únicamente el JWT del buzón activo al renovar, manteniendo el caché de la cadena existente; los tokens históricos caducados requieren inicio de sesión; muestre las columnas o etiquetas del método de inicio de sesión solo cuando ambos tipos de token aparezcan en la lista.
- feat: |Administrador| Cambiar entre la creación individual y la creación en lotes, crear lotes de hasta 100 buzones de nombres aleatorios y exportar sus enlaces de inicio de sesión automático como archivo CSV seguro para hojas de cálculo o CSV sin pérdida.
- feat: |Estadísticas de administración| Añada un panel de control con información sobre correos, buzones, usuarios y totales de correos enviados, actividad de buzones y usuarios en 7 y 30 días, así como tendencias a nivel de sitio por fecha.
- feat: |Reenvío de correos| Reglas de reenvío de rutas internamente por dominio configurado, con procesamiento independiente de recepción, extracción y notificaciones, sin reenvío secundario y solo una respuesta automática; opcionalmente eliminar el original al final y mantener el reenvío global solo externo con su comportamiento existente
- feat: |Sistema de usuario| Agregar `DISABLE_USER_SYSTEM` para bloquear las APIs de usuario, desactivar los tokens de administrador de usuario y ocultar las interfaces de usuario.
- feat: |Sesiones de buzón de correo| Generar JWTs de 30 días en el inicio de sesión con contraseña cuando el modo de contraseña única esté activo, validar el acceso a la bandeja de correo y renovar a través de la configuración a continuación en 7 días
- feat: |Inicio de sesión en la bandeja de correo| Añadir un interruptor de página de inicio de sesión solo con contraseña que requiere contraseñas de buzón; preservar las credenciales existentes, enlaces de inicio de sesión, acceso a API y duraciones de JWT heredadas
- feat: |Credencial de buzón de correo| Mostrar un código QR del enlace de autenticación en el diálogo de credenciales para abrir el buzón en móvil, con un recordatorio de que cualquiera que tenga el código QR puede acceder al buzón (tema #1189).

### Correcciones de errores

- fix: |CI| Aumentar el tiempo de espera del trabajo de pruebas unitarias de 5 a 15 minutos para dar tiempo a la instalación de dependencias
- fix: |Autenticación del sitio| Deniega el acceso si `PASSWORDS` está mal configurado, no es un array o incluye elementos que no son cadenas. Mantiene el comportamiento de las configuraciones válidas y vacías.
- fix: |CI| Espera a que se guarde y prueba las respuestas en los tests de la interfaz Webhook para evitar afirmaciones inestables debido a solicitudes ausentes o obsoletas.
- fix: |Actualización automática| Soporta un `UPSTREAM_SYNC_TOKEN` opcional para sincronizar cambios en el flujo de trabajo; mantiene el token por defecto cuando no está establecido, y indica los permisos de escritura necesarios para la sincronización.
- fix: |Inbox| Mantener el mensaje actual y restablecer la página y el tamaño de página cuando falla la paginación
- fix: |Inbox| Mostrar solo el éxito de actualización del buzón simple después de un cargar exitoso
- fix: |Lector de correos| Sanitize las vistas de correo de Shadow DOM cuando se permiten imágenes remotas
- fix: |Revisión de salud| Devuelva `OK` desde `/health_check` cuando el Worker tenga una asociación `ASSETS` en lugar de la página frontend, para que los monitores de uptime puedan usarlo.
- fix: |Crear dirección| Convierte a minúsculas los nombres generados antes de filtrar sus caracteres, de modo que la regla predeterminada `[^a-z0-9]` ya no elimina la primera letra de cada parte del nombre ni deja nombres confusos o demasiado cortos.
- fix: |Lector de correos| Vistas previas de iframe en modo regular y en pantalla completa de Sandbox para bloquear scripts en los cuerpos de correos electrónicos
- fix: |Limpieza Programada| Detectar errores para cada tarea de limpieza de SQL integrada y personalizada, registrar fallos y continuar con las tareas siguientes
- fix: |Encabezado| Añadir espaciado horizontal al encabezado del teléfono
- fix: |Inbox| Mantener las selecciones de eliminación de lotes fallidas y mostrar el éxito solo cuando el lote se completa
- fix: |Procesamiento de correo| Utilice el ID de fila recién almacenado para actualizaciones de metadatos y enlaces de Telegram, evitando actualizaciones o enlaces incorrectos cuando el Message-ID se repite o falta.
- fix: |Lector de correos| Restablecer los valores predeterminados de la aplicación heredada en Shadow Mail y utilizar los colores del sistema predeterminados del navegador para un documento normal, manteniendo los colores del remitente.
- fix: |Telegram| Limpiar la asociación y el mapeo de push del receptor actual antes de eliminar el buzón administrativo, liberando un espacio y evitando envíos de push obsoletos al volver a crear; los fallos en la limpieza de KV preservan el buzón para intentar nuevamente, mientras que los fallos en la eliminación de la base de datos pueden dejarlo sin asociación.
- fix: |CI| Arreglar los caminos de publicación de WASM con npm para que los archivos tarball locales no se interpreten como repositorios de GitHub
- fix: |CI| Utilice las herramientas integradas de la imagen E2E para las pruebas de servicio, de modo que su construcción no necesite espejos de paquetes de Ubuntu.
- fix: |CI| Evita fallos intermitentes en la prueba de limpieza de correos recientes cuando cruza un segundo límite
- fix: |CI| Espere a que los ajustes de reenvío se actualicen después de guardar, para que las pruebas en el navegador no envíen ajustes obsoletos de forma intermitente.
- fix: |Analizador de correos| Actualizar las dependencias del analizador WASM y utilizar solo valores brutos para encabezados estructurados, preservando los encabezados de texto decodificados mientras se corrigen los filtros del webhook `header.From` y la pérdida del emisor después de la eliminación del archivo adjunto.
- fix: |Analizador de correos| Soporte para las semánticas del primer encabezado de postal-mime v4: manejar From vacío/sin valor en el análisis de fallback y regenerar los encabezados de tipo MIME/encodación cuando se eliminan archivos adjuntos para preservar los cuerpos de mensajes almacenados.
- fix: |Telegram| Almacene tokens de enlace interno permanentes separados, preserve los enlaces históricos caducados y emita credenciales de buzón al acceder, rechazando los tokens internos en las APIs de buzón.
- fix: |Worker| Procesar la limpieza de correos desconocidos, direcciones no vinculadas y direcciones vacías en lotes limitados para evitar los tiempos de espera D1 en grandes acumulaciones.
- fix: |Usuario| Vincular el botón de confirmación de transferencia de buzón con el estado de carga de la solicitud existente, corrigiendo la variable de carga no definida

### Mejoras

- perf: |CI| Reutilizar imágenes E2E, programar pruebas de navegador en paralelo, reducir las recargas de páginas, esperas fijas y acciones de navegador repetidas, y acelerar la instalación de la herramienta WASM
- docs: |Documentación| Añadir orientación para los puntos de entrada de inicio de sesión en la bandeja de correo, el Centro de Usuarios y la Consola de Administración; enumerar el estado requerido y el comportamiento por defecto de cada variable del Worker; explicar los roles personalizados; comparar los canales de envío; y actualizar los pasos de compatibilidad de Node.js según la fecha de compatibilidad.
- perf: |Base de datos| Actualizar el esquema a `v0.0.10` con un índice de cobertura para la limpieza de correos desconocidos y un índice compuesto basado en expresiones para la limpieza de dominios; comparar las versiones principales, secundarias y de parche numéricamente para evitar errores de versión de dos dígitos y degradaciones de marcadores de versión.
- docs: |Usuario| Documentación sobre APIs de vinculación de buzones, recuperación de credenciales de buzones vinculados y desvinculación, con requisitos de autenticación doble y ejemplos de solicitudes

- perf: |CI| Organice los conjuntos de pruebas y ejecute un grupo de interfaz de usuario dedicado a Webhook junto con la API, otras pruebas de navegador y SMTP/IMAP, con solo los servicios requeridos de cada grupo, pruebas unitarias/WASM separadas y una verificación global.

## v1.13.0

### Novedades

- feat: |Webhook| Añadir filtros de correo electrónico con nodos de condición/AND/OR/NOT, anidamiento, coincidencia de cadenas y regex nativas, edición visual/JSON y verificación de reglas; preservar todos los encabezados From originales, mientras se eliminan los archivos adjuntos cuando From está ausente o inválido (problema #1155)
- feat: |Usuario| Buscar buzones limitados por dirección de correo en la gestión de direcciones con paginación precisa (tema #1156)
- feat: |Extracción AI| Agregue `AI_EXTRACT_MODE` para elegir explícitamente solo las reglas locales (`local`) o preferir la IA de Workers (`ai`); por defecto son las reglas locales cuando no se establece, por lo que el contenido del correo nunca se envía a la IA. **Nota de actualización**: las implementaciones que dependían de la vinculación de Workers AI para habilitar la extracción de IA deben configurar explícitamente `AI_EXTRACT_MODE = "ai"`

### Correcciones de errores

- fix: |Correo| Verifique el remitente del sobre SMTP y cada dirección de correo From contra las listas negras de remitentes; analice las direcciones de forma independiente, de modo que los errores en el análisis del cuerpo o múltiples direcciones From no impidan el matching; mantenga los controles del sobre en caso de errores en el análisis de direcciones.
- fix: |Extracción AI| En el modo `ai`, la lista de direcciones permitidas ahora omite solo la llamada de Workers AI y sigue recurriendo a la extracción del código de verificación local.
- fix: |Telegram| Regresar a la conversión de HTML a texto cuando el cuerpo de texto plano está vacío, evitando los mensajes “parse failed” en las notificaciones de Telegram.

### Mejoras

- feat: |Extracción AI| Mejorar las reglas del código de verificación local: leer también el tema del correo; códigos de soporte antes de las palabras clave (por ejemplo. `116352（动态验证码）`, `ABC123 is your code`), `G-123456` prefijos, agrupados / espaciados / cero-split / códigos de ancho completo, y ruso, español, portugués, francés, alemán, italiano, turco y hebreo palabras clave; rechazar números más largos que 8 dígitos, decimales y cantidades, tiempos, dígitos en URL y direcciones de correo electrónico, seguimiento / orden / vale codes y letras-sólo palabras; sólo aceptar números sin palabras clave en posiciones más estrictas; longitud de entrada atada y eliminar riesgos de retroceso regex
- feat: |Frontend| Unificar los resúmenes de correos de escritorio y móvil con temas destacados, identidades completas del remitente y vistas previas al cuerpo del correo; utilizar botones de lector conscientes del tema y insignias de contador de archivos adjuntos, añadir acciones accesibles con teclado y un diálogo de detalles del correo.

## v1.12.0

### Novedades

- feat: |Webhook| Soporta IDs de correo electrónico aleatorios o especificados en el diálogo de prueba, con validación del cuerpo de solicitud, verificación de propiedad del buzón, idiomas de la interfaz existentes y errores en chino/inglés.
- feat: |Webhook| Soporte para URLs de archivos adjuntos firmados sin S3, URLs simples y listas de enlaces Markdown, con firmas sin distinción de mayúsculas/minúsculas vinculadas al correo insertado y a los nombres de archivo de descarga original; denegar la descarga de archivos adjuntos cuando el Webhook está deshabilitado (problema #1142)
- feat: |Worker| Agregar `DISABLE_ADDRESS_UPDATED_AT` para deshabilitar las actualizaciones en vivo de la actividad de direcciones individuales y a nivel de usuario, así como la limpieza manual/programada de direcciones inactivas, reduciendo las escrituras D1.
- feat: |Frontend| Añadir la variable de construcción `VITE_DEFAULT_LANG` y soportar la sobrerregulación de configuraciones frontend a través de la configuración en tiempo de ejecución en `index.html`
- feat: |Códigos de canje| Añadir rol, redención de sending-credit y custom-mailbox con gestión administrativa, protección de concurrencia y validación de formularios
- feat: |Correo| Añadir estado opcional de leído/no leído con clic para leer y cambio de estado manual
- feat: |Administrador| Agregar detalles sobre la capacidad de almacenamiento D1 a la página de la base de datos, con la selección persistente de los planes Gratuito y Workers Paid, y una comparación entre el tamaño actual de la base de datos y el límite de capacidad.
- feat: |Administrador| Añadir generación aleatoria de nombre de correo en un solo clic a la página de creación de direcciones (tema #1126)
- feat: |API de administración| Agregue `ADMIN_API_IP_WHITELIST` para restringir todos los endpoints de administración por IP de origen
- feat: |Usuario| Añadir composición de correos, filtrado de elementos enviados en estilo bandeja de entrada por dirección vinculada, y el diálogo de credenciales de dirección compartida al centro de usuarios, con soporte de las API JWT del usuario para configuración de direcciones, solicitudes de acceso a envíos, envíos y gestión de elementos enviados.

### Correcciones de errores

- fix: |Autenticación de buzón de correo| Corregir credenciales de buzón obsoletas que retienen acceso a la API, desconectar Telegram sin autorización, volver a conectar de forma ineficaz y almacenar credenciales en correos enviados externamente; distinguir errores de autenticación para solicitar correctamente inicio de sesión en la página y en Admin; mover los extremos de pruebas E2E fuera del código de producción.
- fix: |Frontend| Eliminar los atributos `data-onload` y `data-onerror` no soportados del script de AdSense
- fix: |Administrador| Evite mostrar brevemente el diálogo de contraseña de administrador antes de que se carguen los ajustes de acceso.
- fix: |Administrador| Arreglar las pestañas secundarias que ocasionalmente pierden su elemento activo, ocultan el contenido y dejan el indicador desplazado después de cambiar a pestañas principales
- fix: |Envío de correo| Utilice un orden consistente de campos de dirección/nombre y alinee el cursor del editor de contenido vacío con su marcador de posición.
- fix: |Usuario: Enviar correo| Aplicar envío ilimitado basado en roles a las API de direcciones de usuario

### Mejoras

- fix: |Frontend| Unificar la terminología de buzón principal, dirección de correo, cuenta de usuario y Consola de Administración, y completar las cadenas adicionales de idioma ausentes para el estado del correo y las imágenes remotas (tema #1129).
- feat: |Envío de correo| Mejora la jerarquía de información y el diseño responsive de los compositores usuarios y administradores, con una barra de herramientas de formato de contenido, estado de borrador, área de acción de envío en la parte inferior y vista previa de HTML aislada.

### Pruebas

- test: |E2E| Cubra el tamaño de respuesta de la base de datos D1, la aislamiento de claves de configuración y la persistencia de la selección de plan de página de base de datos entre recargas.
- fix: |E2E| Edición del borrador de portada, cambio de formato de contenido y vista previa de HTML en el compilador send-mail
- fix: |E2E| Gestión de la propiedad de la dirección de cubierta, decremento del saldo, entrega y operaciones con artículos enviados a través de la API JWT del usuario, además de visualización de credenciales en el centro de usuario, cambio de remitente y filtrado de artículos enviados por dirección.

## v1.11.0

### Novedades

- feat: |Frontend| Añadir selección de modos de subdominio Normal, Aleatorio y Personalizado dentro del ámbito random-subdomain (tema #1108)

### Correcciones de errores

- fix: |Frontend| Reetablece los ajustes del buzón y las acciones de eliminación como operaciones de dirección de correo electrónico, y aclara que la permisión de envío y el saldo se gestionan de forma independiente para la dirección de correo electrónico actual.

### Mejoras

- docs: |Envío de correo| Documente las diferencias entre cuentas de usuario, direcciones de correo y permisos de envío, incluyendo cómo solicitar permiso para la dirección seleccionada actualmente.

- fix: |Worker| Limita los toques de dirección-actividad a una escritura al día, de modo que las configuraciones del usuario y el acceso a la bandeja de correo no actualicen repetidamente las direcciones recientemente activas, reduciendo las escrituras D1 (problema #1103).

- feat: |Usuario| Añadir paginación en el lado del servidor para las direcciones vinculadas, con los totales consultados solo en la primera página; validar la propiedad de la lista de correos de usuarios mediante un JOIN y eliminar la propiedad con `EXISTS` en lugar de cargar todas las direcciones vinculadas para usuarios grandes (tema #1103)

- feat: |Worker| Procesar correos, correos enviados y limpiar direcciones basadas en creación/actividad en lotes de 3000 por defecto, configurable a través de `CLEANUP_BATCH_SIZE` hasta 5000, reduciendo las búsquedas y eliminaciones por ejecución (tema #1103)

### Pruebas

- fix: |E2E| Añadir cobertura de regresión para asegurar que los ajustes del usuario no reescriban los timestamps de la actividad de direcciones recientes
- fix: |E2E| Límites en el lote de limpieza de la cubierta, continuación en ejecuciones posteriores, preservación de datos recientes y limpieza de datos relacionados con direcciones

## v1.10.0

### Novedades

- feat: |Administrador| Añadir `GET /admin/mails/:id` para que los administradores puedan obtener un correo individual por ID entre los buzones, incluyendo soporte para almacenamiento comprimido con gzip (tema #1096).
- feat: |Frontend| Agregar un interruptor de “Vista de lista de buzones de ancho completo” en las configuraciones de Apariencia. Cuando está activado, el buzón muestra por defecto una lista de ancho completo con vistas previas de asuntos y cuerpo de correos; hacer clic en un correo lo expande a una vista dividida en dos paneles, y hacer clic en el mismo correo nuevamente vuelve a la vista de lista; en modo multi-seleccion, hacer clic en un correo actualiza tanto su estado marcado como la vista previa del lado derecho, mientras se desactiva el colapso del mismo correo, y el ancho dividido sigue la configuración “Ancho de lista izquierda en vista de buzón de dos columnas”. Se establece en off, manteniendo el comportamiento de dos paneles original.
- feat: |Frontend| Agregar "Líneas de Vista Previa del cuerpo" en las configuraciones de Apariencia para la vista de lista de buzones de ancho completo, permitiendo control en tiempo de ejecución sobre el restricto de la vista previa del cuerpo. Por defecto son 2 líneas, y 0 desactiva las vistas previa.
- feat: |Frontend| Agregar un interruptor “Cargar automáticamente imágenes externas en el cuerpo del correo” en las configuraciones de apariencia. Cuando está deshabilitado, el cuerpo del correo (incluyendo la vista en pantalla completa) se procesa con DOMPurify y una política de lista de permisos: solo se conservan las referencias que pueden *probarse* como locales (`cid:`, `data:image/`, `blob:` y rutas relativas de mismo origen), todo lo demás se bloquea. Los elementos que se cargan por sí mismos o que cambian la forma en que se resuelven las URLs relativas — `base`, `meta`, `script`, `link`, `iframe`, `object`, `embed`, `noscript` — se eliminan en este modo, mientras que `<style>` se mantiene, y las referencias a `url()`, `image-set()` y `@import` remotos se sustituyen. Un banner encima del cuerpo indica cuántos recursos se bloquearon y los carga para esa correo cuando se necesite; por defecto está en "on", manteniendo el comportamiento anterior (problema #1073).

### Correcciones de errores

- fix: |Frontend| Se preservan los enlaces de navegación externos en los elementos `<a>` y `<area>` cuando el cargamiento automático de imágenes remotas está deshabilitado, y se bloquean los recursos CSS remotos ocultos detrás de nombres de funciones o at-rule escapados.
- fix: |Frontend| Limpiar los anuncios HTML tanto en la página “Acerca de” como en las notificaciones de inicio de sesión mediante un helper DOMPurify compartido, evitando que las etiquetas ejecutables o atributos de eventos en `ANNOUNCEMENT` causen XSS.
- fix: |Worker| Alinear la verificación de correos no deseados con los estándares de autenticación: tratar SPF, DKIM y DMARC `none` más SPF/DKIM `neutral` como ausentes, e ignorar los resultados no registrados y las versiones de métodos no soportados; `JUNK_MAIL_FORCE_PASS_LIST` todavía requiere un `pass` explícito y soportado.
- fix: |Administrador| Al eliminar una dirección en el panel de administración, elimine sus correos, registros de remitente, sendbox y entradas de respuesta automática antes de eliminar la fila de la dirección; anteriormente se eliminaba primero la fila de la dirección, por lo que las subconsultas basadas en nombres no encontraban nada y los correos quedaban huérfanos en la base de datos.
- fix: |Extracción AI| Refuerza el prompt para mantener los dominios de enlace originales del correo electrónico, evitando que los modelos pequeños reescriban los dominios de enlace de verificación (problema #1072).
- fix: |Extracción AI| Convierte los cuerpos de correos únicamente en HTML en texto compacto y legible antes de enviarlos a Workers AI, evitando que los plantillas largas envíen códigos de verificación por encima de la ventana de truncamiento de 4000 caracteres.
- fix: |Frontend| Añadir relleno en la página de encabezado móvil para que el título y el botón del menú no estén demasiado cerca del borde de la pantalla
- fix: |Proxy IMAP| Arreglar el `STORE` de IMAP que en realidad no marca los correos como leídos: los mensajes ya no están codificados de forma rígida en `\Seen`, y los cambios en la bandera de `SimpleMailbox` ahora se almacenan en un archivo local SQLite (nueva configuración `imap_flag_db_path`) para que el estado de leído/no leído se mantenga después de una desconexión y reconexión del cliente (por ejemplo, con Thunderbird polling), en lugar de resetarse en cada nueva conexión (problema #1074).
- fix: |Proxy IMAP| Corregir el fallo por el que `SEARCH UNSEEN` devolvía todos los mensajes: `SimpleMailbox.search()` ahora evalúa `SEEN`/`UNSEEN`/`FLAGGED`/`DELETED`/`ANSWERED`/`DRAFT` y sus negaciones contra los flags persistidos, combinando múltiples claves con AND; las claves de búsqueda que no puede evaluar mantienen el comportamiento anterior de coincidir con todo.
- fix: |Proxy IMAP| Corregir los obtener de correos que nunca marcan como leídos: los obtener `BODY[...]`, `RFC822` y `RFC822.TEXT` ahora establecen `\Seen` según la RFC 3501, mientras que los obtener `BODY.PEEK[...]`, `RFC822.HEADER` y los obtener de solo metadatos (p. ej., `FLAGS`) no lo hacen.

### Pruebas

- test: |Worker| Añadir pruebas de regresión de junk_mail_policy (tema #1084): Los resultados `none`/`neutral` para SPF/DKIM/DMARC se tratan como si el método no existiera; los resultados explícitos `fail` siguen siendo rechazados, y `JUNK_MAIL_FORCE_PASS_LIST` solo acepta un resultado explícito `pass`.

### Mejoras

- docs: |README| Añada un README completo en japonés y enlaces de navegación en japonés a los READMEs en chino e inglés.
- feat: |Frontend| Reducir el valor mínimo de “Ancho de la lista izquierda en la vista de buzón de dos columnas” de 0.25 a 0, de modo que el panel de lista izquierda pueda colapsarse completamente para una vista de contenido casi en pantalla completa, con la adición del valor 0; aplica tanto a la división en dos paneles del buzón de entrada como del buzón de envíos, y aclara la etiqueta de la configuración de Apariencia para que quede claro que el valor controla el ancho de la lista de correos izquierda.

## v1.9.0

### Novedades

- feat: |Extracción AI| Cuando no se ha configurado ninguna asociación con Workers AI, se regresa al extractor de código de verificación de regex integrado (inglés / chino / japonés / coreano, con rechazo de fechas `YYYYMMDD`), de modo que las implementaciones autohostadas sin Workers AI aún muestran códigos en los envíos de Telegram y webhooks.
- feat: |Telegram| Mostrar los resultados de extracción de IA en las notificaciones de nuevo correo de Telegram y en las vistas de historial de `/mails`, incluyendo códigos de verificación, enlaces de autenticación, enlaces de servicio y enlaces de suscripción.
- feat: |Webhook| Soporte para marcadores de posición de extracción de IA en plantillas de webhook de correo, incluyendo `aiExtractType`, `aiExtractResult` y `aiExtractResultText`.
- feat: |Frontend| Agregar `DISABLE_SHOW_GITHUB_FOR_USER` para ocultar la entrada de Header GitHub/versión para usuarios normales, manteniéndola visible para usuarios administradores (issue #1041)
- feat: |Frontend| Actualice el diálogo de credenciales de dirección a “Credenciales de Dirección y Métodos de Conexión” y úselo tanto para usuarios normales como para direcciones creadas por administradores; soporte para mostrar acceso al Agente de IA mediante `ENABLE_AGENT_EMAIL_INFO` y configuraciones de cliente SMTP/IMAP mediante `SMTP_IMAP_PROXY_CONFIG`.
- docs: |Subdominio Aleatorio| Aclara en la sugerencia de frontend “Use Random Subdomain” y en los documentos `subdomain` / `worker-vars` (zh & en) que recibir correos en `name@<random>.abc.com` requiere un registro MX con wildcard `*` bajo el dominio base en DNS, ya que Cloudflare Email Routing no hereda la configuración completa a los subdominios (problema #1035).

### Correcciones de errores

- fix: |Administrador| Hacer el hash de las contraseñas en el frontend antes de las solicitudes de restablecimiento de administrador, y hacer que el backend acepte y almacene solo el hash en lugar del texto plano.
- fix: |Dirección| Deje de devolver los hash de contraseñas de direcciones almacenadas desde las API de la lista de direcciones administrativas y la lista de direcciones asociadas a usuarios, para evitar la exposición de campos sensibles
- fix: |Dirección| Normalizar el espacio en blanco y la mayúsculas para los dominios configurados, los dominios de destinatarios entrantes y los prefijos en `DOMAINS`, `DEFAULT_DOMAINS`, `USER_ROLES.domains`, subdominios aleatorios, reglas de reenvío, SMTP y `SEND_MAIL` de coincidencia de dominios; preservar las reglas de reenvío de tipo “catch-all” para dominios en blanco, y aclarar que los dominios `DEFAULT_DOMAINS` / de roles vacíos se asignan a `DOMAINS` como fallback, para evitar fallos en la creación, recepción, reenvío o envío causados por una configuración con mayúsculas y minúsculas mixtas o por los dominios de destinatarios entrantes (problema #926).
- fix: |Extracción AI| Cambie el modelo predeterminado de Workers AI para el reconocimiento de correos electrónicos a `@cf/meta/llama-3.1-8b-instruct-fast`, compatible con el modo JSON y no desusado, y documente las instrucciones de compatibilidad para la salida estructurada para `@cf/zai-org/glm-4.7-flash` (tema #1029).
- fix: |CI| Actualizar las imágenes GitHub Actions y e2e Docker a Node.js 24 para cumplir con los requisitos de ejecución de Wrangler 4.90.0.
- fix: |Frontend| Evita que Safari de iOS realice zoom automático de la página cuando se enfoca en los controles de formulario móvil con tamaños de fuente pequeños

### Mejoras

## v1.8.0

### Novedades

- feat: |Frontend| Añada soporte para frontend de seis idiomas (`zh` / `en` / `es` / `pt-BR` / `ja` / `de`), mantenga `zh` como el local predeterminado; rutas locales sin prefijo (por ejemplo `/` y `/user`) renderizado en chino por defecto mientras sigue registrando el lenguaje del navegador como la preferencia almacenada. Los cambios explícitos de ubicación se conservan, y la ruta actual, la cadena de consulta y la URL de ubicación canónica permanecen sincronizadas durante el cambio.
- feat: |API| Agregar los endpoints de análisis de correos del lado del servidor `/api/parsed_mails` y `/api/parsed_mail/:id` que devuelven directamente los metadatos `sender` / `subject` / `text` / `html` / `attachments` (reutiliza `commonParseMail`), de modo que los agentes de IA ya no necesiten un analizador MIME del lado del cliente.
- feat: |Habilidad| Agrupar una habilidad de solo lectura `cf-temp-mail-agent-mail` (`skills/cf-temp-mail-agent-mail/`) para que los agentes de IA como OpenClaw / Codex / Cursor puedan consumir una bandeja de correos con un JWT de dirección proporcionada por el usuario + URL base de la API — listar correos, verificar códigos de verificación, etc. — evitando así el desafío de Turnstile necesario para crear una bandeja de correos. Instalar con `npx degit dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail`
- docs: |Documentación| Añadir el documento “Uso del buzón de agentes de IA” (`guide/feature/agent-email`) que aborda la API `parsed_mail` y un fallback local-parse utilizando `mail-parser-wasm` + `postal-mime` (que refleja el frontend) cuando los endpoints de análisis no estén disponibles
- docs: |Documentación| Debe quedar explícito en la parte superior de `quick-start`, `worker-vars` y `email-routing` (zh + en) que “un dominio es una condición previa indispensable”, y se debe especificar que el Cloudflare Email Routing debe estar activado con registros DNS de correo electrónico provisionados antes de la implementación, que la regla Catch-all debe vincularse después de que el Worker se haya desplegado, y que los subdominios no heredan el Email Routing del dominio padre — por lo que los usuarios ya no deben comenzar a desplegar sin un dominio útil y terminan sin poder recibir correos (problema #1004).
- docs: |Resolución de problemas de despliegue| Mejore las documentaciones para los problemas recientes de implementación y actualización de la interfaz: documente `nodejs_compat`, el enlace D1 en mayúsculas `DB` requerido, la verificación de `/open_api/settings`, la entrada en la URL de la API de backend, los desafíos de seguridad de Cloudflare que causan `Network Error`, los límites de tamaño de D1 y la limpieza de Cron Trigger, los requisitos de correo electrónico público de GitHub OAuth, la diferencia entre contraseñas de administrador y cuentas de usuario, y la marca de la API `enableRandomSubdomain`; mueva el menú Help/FAQ directamente después de la Configuración Principal para que sea más fácil encontrarlo.
- docs: |Documentación| Documente cómo manejar el caso de “la dirección ya existe” al recrear una buzera antigua, y aclare el flujo de trabajo de GitHub Actions para actualizaciones automáticas con Page Functions que redirigen las solicitudes de backend (issues #947 #654).
- docs: |OAuth2| Documentar la configuración de inicio de sesión por correo privado en GitHub utilizando `https://api.github.com/user/emails`, un campo de correo JSONPath y el alcance `user:email` para leer el correo principal (tema #655).

### Correcciones de errores

- fix: |Frontend| Ajuste las anchuras del modal de gestión de direcciones y mantenga las tablas de direcciones desplazables horizontalmente dentro del modal para evitar que las listas de múltiples direcciones expandan el diálogo
- fix: |Frontend| Arregle los ajustes del frontend de Bootstrap que lanza un error `undefined` cuando `/open_api/settings` no devuelve un array `domains`, normalizando el campo a un array vacío antes de mapearlo.
- fix: |Frontend| Corregir cada llamada API que causa caída del cliente con `Invalid character in header content ["Authorization"]` cuando las credenciales de localStorage (`jwt` / `auth` / `adminAuth` / `userJwt` / `access_token`) están vacías, la cadena literal `"undefined"`, o contienen un salto de línea o otro carácter de control (problema #1000). Añade los ayudantes `safeHeaderValue` / `safeBearerHeader` que validan cada encabezado de autenticación según RFC 7230 y omiten el encabezado completamente cuando no sea seguro, de modo que el worker devuelve un 401 limpio en lugar de que la solicitud sea rechazada por axios/undici.
- fix: |Frontend| Arreglar el encabezado multilingüe en móvil manteniendo solo el botón de menú en la barra superior y moviendo las acciones de idioma/versión al cajón para evitar la congestión horizontal o el desbordamiento.

### Mejoras

- refactor: |Worker| Divida `mails_api/index.ts` y `admin_api/index.ts` para que los archivos de índice solo gestionen las rutas. La lógica de negocio se movió a archivos dedicados `*_api.ts` (`mails_crud.ts` / `new_address.ts` / `parsed_mail_api.ts` / `address_api.ts` / `address_sender_api.ts` / `sendbox_api.ts` / `statistics_api.ts` / `account_settings_api.ts`). Caminos y comportamiento sin cambios

## v1.7.0

### Cambios incompatibles

- breaking: |enviar correo| La semántica de `SEND_MAIL` ha cambiado de un enfoque de compatibilidad basado únicamente en direcciones verificadas a un canal de envío de fallback normal. Si una instancia ya está configurada con `SEND_MAIL` y no tiene configurado Resend/SMTP, los destinatarios fuera de `verifiedAddressList` también se enviarán a través de la conexión de Cloudflare después de la actualización, lo que cambiará el comportamiento en tiempo de ejecución y el enrutamiento de costos.

### Novedades

- feat: |enviar correo| Recomienda usar la vinculación `send_email` de Cloudflare como canal de envío por defecto. Los dominios añadidos a Email Routing without Resend/SMTP ahora utilizan automáticamente la configuración de enlace para enviar a direcciones arbitrarias (Workers Paid incluye 3,000 mensajes/mes, $0.35 por 1,000 adicionales); las configuraciones existentes de `verifiedAddressList` / Resend / SMTP siguen siendo completamente compatibles (#964)

### Correcciones de errores

- fix: |Envío de correo| Se inicializa automáticamente el saldo de envío predeterminado para las direcciones que aún no tienen una fila `address_sender`, cuando `DEFAULT_SEND_BALANCE > 0`, al leer los ajustes de envío o al realizar una llamada API de envío (`ON CONFLICT DO NOTHING`). Las filas existentes —incluyendo las deshabilitadas por el administrador o modificadas por él— nunca se sobrescriben por el camino de ejecución, por lo que los usuarios ya no necesitan solicitar manualmente permiso antes de enviar (#925 #985)
- fix: |Buzón de correo del usuario| Corregir un problema en el que el centro de usuarios todavía mostraba acciones de eliminación y podía eliminar correos a través de `/user_api/mails/:id` cuando `ENABLE_USER_DELETE_EMAIL` estaba deshabilitado (#978)
- fix: |Dirección| Debe usar minúsculas en los prefijos configurados al crear direcciones para evitar generar nombres de buzones con mayúsculas y minúsculas; los datos existentes deben migrarse a minúsculas manualmente por el usuario (#930)

### Mejoras

## v1.6.0

### Novedades

- feat: |Administrador| Agregar **IP Whitelist (modo estricto)** a la configuración de IP blacklist: cuando esté activado, SOLO las IPs en la lista blanca pueden acceder a las APIs con limitación de velocidad (crear dirección, enviar correo, enviar correo externo, registro de usuario, verificar código); todas las otras IPs serán denegadas (#920)
- feat: |Dirección| Soporte para establecer el número máximo de direcciones en `0` para un uso ilimitado (#968)

### Correcciones de errores

- fix: |Administrador| Arreglar `D1_ERROR: LIKE or GLOB pattern too complex` en `/admin/address` y `/admin/users` cuando la búsqueda por correo electrónico completo (la longitud de la consulta empuja el patrón COM sobre el límite 50-byte de D1). Las consultas largas ahora recurren a `instr()` para evitar el límite de longitud del patrón LIKE (#956).

### Mejoras

- docs: |API de envío de correos| Aclare las diferencias de autenticación entre `/api/send_mail` y `/external/api/send_mail`, adicione una explicación del concepto de "Address JWT" (#922).
- docs: |Variables del Worker| Añadir instrucciones de generación para `JWT_SECRET` (`openssl rand -hex 32`) (#932)
- docs: |Despliegue CLI| Añadir explicación de uso para la configuración de dominio personalizado `routes` (#932)
- docs: |API de administración| Añadir el campo `address_id` a la documentación de respuesta de `/admin/new_address` (#912)
- docs: |Administrador| Documentación sobre la función de ordenación de la lista de cuentas (#918)
- docs: |Despliegue de Páginas| Añada instrucciones para el modo SPA para evitar 404 al actualizar o acceder a subrutas directamente (#813)
- docs: |Barra lateral| Reorganizar la barra lateral de documentación en grupos: "Configuración Principal", "Notificaciones e Integraciones", "Funciones Avanzadas", "Consola de Administración".
- docs: |Preguntas frecuentes| Expanda significativamente la FAQ con SPA 404, enviar saldo, SMTP_CONFIG, inicio de sesión del cliente de correo y más (#919, #925, #839, #715, #921, #609)
- docs: |Envío de correos electrónicos| Mejore la referencia al campo SMTP_CONFIG y los ejemplos de múltiples dominios, adicione la documentación sobre el mecanismo de equilibrio de envíos
- docs: |Enrutamiento de correos electrónicos| Tenga en cuenta que los subdominios requieren que el enrutamiento de correo esté activado por separado; activarlo solo en el dominio principal no cubre los subdominios (#969)

## v1.5.0

### Novedades

- feat: |Administrador| La lista de cuentas de administrador ahora soporta ordenación por columnas (ID, nombre, fecha de creación, fecha de actualización, cantidad de correos, cantidad de envíos), y la búsqueda restablece automáticamente la paginación en la página 1 (#918)
- feat: |API de administración| El endpoint `/admin/new_address` ahora devuelve el campo `address_id`, evitando una consulta adicional después de la creación de la dirección (#912)
- feat: |Crear dirección| Añadir el interruptor `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` y un interruptor en el panel de administración para el coincidencia de subdominios basada en sufijo en las API de create-address; cuando esté activado, `foo.example.com` puede coincidir con el dominio base `example.com`.
- feat: |Respuesta automática| Añadir soporte para coincidencia de regex para el filtro de remitente usando sintaxis `/pattern/` (por ejemplo, `/@example\.com$/`), compatible con versiones anteriores con coincidencia de prefijo
- feat: |Turnstile| Agregar Turnstile CAPTCHA global para todas las formas de inicio de sesión mediante la variable de entorno `ENABLE_GLOBAL_TURNSTILE_CHECK` (#767)
- feat: |Telegram| Soporte para enviar archivos adjuntos por correo electrónico en el push de Telegram (límite de 50 MB por archivo), múltiples archivos adjuntos enviados mediante `sendMediaGroup`, controlado por la variable de entorno `ENABLE_TG_PUSH_ATTACHMENT` (#894).
- feat: |Almacenamiento de correo| Soporte para activar el almacenamiento de correos comprimidos con gzip mediante la variable `ENABLE_MAIL_GZIP` (#823)
  - Ejecute la migración de la base de datos antes de activarla: `Admin -> Quick Setup -> Database -> Migrate Database`, o llame a `POST /admin/db_migration`.
  - Los nuevos correos electrónicos se almacenan en `raw_blob` y los lecturas siguen siendo compatibles con `raw` / `raw_blob`; la compresión y descompresión añaden sobrecarga en la CPU, por lo que se recomienda un plan del Worker de pago.

### Correcciones de errores

- fix: |Respuesta automática| Arreglar que la respuesta automática no se activa cuando `source_prefix` es una cadena vacía (#459); el valor vacío ahora coincide correctamente con todos los remitentes
- fix: |OAuth2| Corregir fallos en el callback de inicio de sesión OAuth2 en Android a través del navegador y otros navegadores móviles debido a la pérdida de sessionStorage durante el redireccionamiento, agregar fallback con localStorage (#900)
- fix: |IMAP| Corregir el mojibake en los correos de respuesta anidados, fallos en el análisis del encabezado de tipo de contenido vacío de Gmail, falta del encabezado de fecha y problemas de formato de fecha dependientes del entorno regional

### Pruebas

- test: |E2E| Añada pruebas de coincidencia del subdominio create-address que cubran el comportamiento de coincidencia exacta por defecto, la coincidencia habilitada para administradores y la inhabilitación forzada de la precedencia con env=false.
- test: |E2E| Añadir pruebas E2E de disparador de respuesta automática que cubran prefijo vacío, coincidencia de prefijo, coincidencia con regex y estado deshabilitado

### Documentación

- docs: |Crear dirección| Actualizar la API create-address, las variables del Worker y los documentos de subdominios para aclarar la diferencia entre subdominios especificados explícitamente y subdominios aleatorios.
- docs: |API| Añada aclaraciones entre Address JWT y User JWT para evitar confusión; reorganice la estructura del menú de documentación con una sección dedicada a los endpoints de la API (#910).
- docs: |Telegram| Añadir documentación sobre envío de correos por usuario y envío global (#769)
- docs: |Webhook| Añada ejemplos de plantillas de webhook para Bot de Telegram, WeChat Work, Discord y otras plataformas de push comunes
- feat: |Webhook| Agregar bot de Telegram, WeChat Work y plantillas predefinidas de Discord a los ajustes del webhook frontend

### Mejoras

## v1.4.0

### Novedades

- feat: |Registro de usuario| Añadir validación de expresiones regulares de correo electrónico para el registro de usuarios; los administradores pueden configurar reglas de validación del formato de correo.
- feat: |Frontend| Añadir un botón del menú de estado configurable a través de la variable de entorno `STATUS_URL` para el enlace de la página de monitoreo de estado
- feat: |SMTP| Agregar soporte STARTTLS para el servidor proxy SMTP mediante las variables de entorno `smtp_tls_cert` y `smtp_tls_key`.
- feat: |Webhook| Añadir un menú desplegable de plantillas predefinidas en la página de configuración de Webhook, que permita completar de un solo clic para Message Pusher, Bark y ntfy

### Correcciones de errores

- fix: |Telegram| Corregir usuarios de administración que no pueden ver correos electrónicos a través de Telegram MiniApp debido al error `Auth date expired`, admite administración contraseña auth para ver correos electrónicos
- fix: |API de administración| Arreglar `/admin/account_settings` que lanza `Cannot read properties of undefined (reading 'put')` cuando KV no está configurado y `fromBlockList` está vacío
- fix: |Base de datos| Corregir el índice faltante `idx_raw_mails_message_id` en `DB_INIT_QUERIES`, lo que causa un escaneo completo de la tabla en `UPDATE raw_mails ... WHERE message_id = ?`, sincronizar `schema.sql` con el código de inicialización, agregar la migración v0.0.6
- fix: |Documentación| Arreglé la documentación de la API de correo de usuario usando incorrectamente `x-admin-auth`, y la cambié a `x-user-token` correcto.
- fix: |Frontend| Arreglar el texto del contenido de correo que es ilegible en el tema oscuro, mejorar los estilos del modo oscuro para los correos de texto plano y la renderización de Shadow DOM
- docs: |Documentación| Añadir documentación de la API de administrador para eliminar correos, eliminar direcciones, limpiar el buzón y eliminar los mensajes enviados
- fix: |Frontend| Arreglar respuesta en correo HTML que pierde el contenido HTML original; preferir mensaje HTML en lugar de texto plano
- fix: |Seguridad| Corregir la vulnerabilidad XSS en el contenido de correos de respuesta/redirección, sanitizar HTML con la lista blanca de DOMPurify y escapar el texto plano.
- fix: |API| Corregir error tipográfico en la ruta de la API `requset_send_mail_access`, renombrada a `request_send_mail_access`

### Pruebas

- test: |E2E| Añadir el entorno de prueba E2E en Docker (Playwright + Mailpit), ejecutar con `cd e2e && npm test`
- test: |E2E| Comprobación de salud de la API, dirección del ciclo de vida, envío por SMTP, interfaz de inbox, respuesta en HTML y sanitización de XSS
- test: |Worker| Añadir el endpoint de prueba `/admin/test/seed_mail`

### Mejoras

- style: |Lista de correo| Mejora la visualización del estado vacío para el buzón y el buzón enviado, muestra mensajes diferentes según el número de correos, agrega iconos semánticos.
- feat: |Administrador| Añadir enlace de búsqueda ip.im para el IP de origen en la lista de direcciones; haga clic para ver rápidamente la información del IP.
- docs: |Documentación| Corregir error en el camino de cambio de idioma de VitePress i18n, usar configuración de localizaciones con doble prefijo
- feat: |Proxy IMAP| Refactorar el servidor IMAP en módulos separados (cliente HTTP, buzón de correo, mensaje), utilizar `deferToThread` para HTTP asíncrono para evitar bloquear el reactor de Twisted, usar `id` como UID estable en el backend, añadir soporte para STARTTLS, caché de mensajes LRU, gestión de flags locales a la sesión, soporte para el comando SEARCH, credenciales JWT y métodos de inicio de sesión dual con dirección y contraseña, y un conjunto completo de pruebas.
- fix: |Proxy IMAP| Arreglar el filtrado de `getHeaders()` y el colapso de `store()`
- fix: |Analizador de correos electrónicos| Arreglar `parse_email.py` usando el atributo privado `_payload` que causa errores de codificación; utilizar `get_payload(decode=True)` para decodificar correctamente el cuerpo del correo electrónico.

## v1.3.0

### Novedades

- feat: |OAuth2| Añadir soporte para la transformación del formato de correo electrónico para OAuth2, permitiendo la conversión del formato de correo basada en regex desde proveedores de inicio de sesión de terceros (p. ej., transformar `user@domain` en `user@custom.domain`).
- feat: |OAuth2| Añadir soporte para iconos SVG para proveedores OAuth2; los administradores pueden configurar iconos personalizados para los botones de inicio de sesión, iconos predefinidos para GitHub, Linux Do y plantillas Authentik.
- feat: |Envío de correo| Ocultar automáticamente la pestaña sendmail, la pestaña sendbox y el botón de respuesta cuando no se haya configurado el envío de correos.

### Correcciones de errores

- fix: |Dirección del usuario| Corregir fallo en la verificación del límite de cantidad de direcciones cuando la creación anónima está deshabilitada para usuarios iniciados. Añadir la función pública `isAddressCountLimitReached` para unificar la lógica del límite de cantidad de direcciones.

### Mejoras

- refactor: |Refactorización de código| Extraer la verificación del límite de cantidad de direcciones como función pública para mejorar la reutilización del código
- perf: |Rendimiento| Cambiar el tiempo de actualización de la actividad de dirección en las solicitudes GET a ejecución asíncrona usando `waitUntil`, respuesta no bloqueante

## v1.2.1

### Correcciones de errores

- fix: |Tareas programadas| Corregir el error de limpieza de tarea programada `e.get is not a function`, usar el enlazado opcional para acceder de forma segura a los métodos de Context

### Mejoras

- style: |Extracción de IA| Usar un color azul más suave (#A8C7FA) para la información de extracción de IA en modo oscuro para reducir la fatiga visual

## v1.2.0

### Cambios incompatibles

- |Base de datos| Agregar el campo `source_meta`; es necesario ejecutar `db/2025-12-27-source-meta.sql` para actualizar la base de datos o hacer clic en el botón de actualización de la base de datos en la página de mantenimiento de administradores.

### Novedades

- feat: |Administrador| Añadir página de cuenta de administrador, mostrar el método de inicio de sesión actual y soportar cierre de sesión (solo inicio de sesión con contraseña).
- fix: |GitHub Actions| El nombre de la imagen de contenedor debe estar en minúsculas
- feat: |Reenvío de correos electrónicos| Añadir reenvío de expresiones regulares de dirección de origen, filtrado por dirección del remitente, completamente compatible con versiones anteriores
- feat: |Dirección fuente| Añadir función de seguimiento de fuente de dirección, registrar la fuente de creación de dirección (registros web con IP, registros de Telegram con ID de usuario, marcados en el panel de administración)
- feat: |Filtrado de correos electrónicos| Eliminar parámetro de clave backend, cambiar a filtrado frontend de los correos de la página actual, optimizar el rendimiento de la consulta
- feat: |Frontend| Unificar el cambio de dirección en un componente desplegable, soportar el cambio en modo simple, agregar una entrada de gestión de direcciones en la página inicial
- feat: |Base de datos| Agregar índice para el campo `message_id` para optimizar las operaciones de actualización de correos electrónicos. Es necesario ejecutar `db/2025-12-15-message-id-index.sql` para actualizar la base de datos.
- feat: |Administrador| Añadir una función de limpieza SQL personalizada en la página de mantenimiento, con soporte para la ejecución de tareas programadas con instrucciones de limpieza personalizadas
- feat: |i18n| Los mensajes de error de la API de backend ahora soportan completamente la internacionalización en chino e inglés
- feat: |Telegram| El bot soporta cambio entre chino e inglés; agrega el comando `/lang` para establecer la preferencia de idioma.

## v1.1.0

- feat: |Extracción de IA| Añadir función de reconocimiento de correos electrónicos con IA; utilizar Cloudflare Workers AI para extraer automáticamente códigos de verificación, enlaces de autenticación, enlaces de servicio y otra información importante de los correos.
  - Extracción de prioridad de soporte: códigos de verificación > enlaces de autenticación > enlaces de servicio > enlaces de suscripción > otros enlaces
  - El administrador puede configurar una lista blanca de direcciones (soporta comodines, por ejemplo `*@example.com`).
  - Las páginas de lista y detalle de frontend muestran los resultados de extracción.
  - Es necesario configurar la variable de entorno `ENABLE_AI_EMAIL_EXTRACT` y el enlace de enfoque de IA.
  - Es necesario ejecutar SQL en el archivo `db/2025-12-06-metadata.sql` para actualizar la base de datos `D1`, o hacer clic en el botón de actualización de base de datos en la página de mantenimiento administrativo.
- feat: |Administrador| Añadir función para limpiar direcciones con buzones vacíos de más de n días en página de mantenimiento
- fix: Corregir problema en la función de contraseña de autenticación personalizada (error en el nombre de la propiedad frontend y / interfaz open_api bloqueada)

## v1.0.7

- feat: |Administrador| Añadir función de lista negra de IPs para limitar el acceso a la API de alta frecuencia
- feat: |Administrador| Añadir función de lista negra de organizaciones ASN, soporte para filtrar solicitudes basadas en el nombre de la organización ASN (soporta coincidencia de texto y regex)
- feat: |Administrador| Añadir función de lista negra de huellas de navegador, soporte para filtrar solicitudes basadas en la huella de navegador (soporta coincidencia exacta y regex)

## v1.0.6

- feat: |DB| Actualizar esquema de base de datos: agregar índice
- feat: |Dirección Contraseña| Añadir función de inicio de sesión con contraseña de dirección, habilitada mediante la configuración `ENABLE_ADDRESS_PASSWORD`. Es necesario ejecutar SQL en el archivo `db/2025-09-23-patch.sql` para actualizar la base de datos `D1`.
- fix: |GitHub Actions| Arreglar la configuración del modo de depuración: activar el modo de depuración solo cuando DEBUG_MODE sea 'true'.
- feat: |Administrador| La página de gestión de cuentas añade operaciones de múltiples selecciones en lotes (borrado en lotes, limpieza del buzón en lotes, limpieza del correo saliente en lotes).
- feat: |Administrador| La página de mantenimiento añade una función para limpiar las direcciones de usuarios no vinculados.
- feat: Soporte para configurar diferentes límites de cantidad de direcciones vinculadas para diferentes roles, configurables en la página de administración.

## v1.0.5

- feat: Añadir la configuración `DISABLE_CUSTOM_ADDRESS_NAME`: deshabilitar la función de nombre de dirección de correo personalizada
- feat: Añadir la configuración `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST`: dar prioridad al primer dominio al crear direcciones
- feat: |UI| Añadir un botón para entrar en modo minimalista en la página principal
- feat: |Webhook| Añadir función de interruptor de lista blanca, soporte para control de acceso flexible

## v1.0.4

- feat: |UI| Optimizar la página inicial del modo minimalista, agregar toda la funcionalidad de la página de correos electrónicos (eliminar/descargar/adjuntos...), configurable en `Appearance`
- feat: Configuración de la cuenta Administradora página añade configuración `Email Forwarding Rules`
- feat: Configuración de la cuenta Administradora página añade configuración `Reject Unknown Address Emails`
- feat: La página de correo electrónico añade botones Anterior/Siguiente

## v1.0.3

- fix: Corregir el problema de despliegue en GitHub Actions
- feat: telegram /new Cuando el dominio no se especifica, se utiliza una dirección aleatoria.

## v1.0.2

- fix: Corregir problema de fallo en el inicio de sesión Oauth2

## v1.0.1

- feat: |UI| Añadir la página de inicio del modo minimalista, accesible en `Appearance`
- fix: Arreglar el problema de que el rol predeterminado del inicio de sesión Oauth2 no funciona.

## v1.0.0

- fix: |UI| Arreglar la visualización del buzón de usuarios: cuando la dirección no está seleccionada, la búsqueda por palabra clave no funciona.
- fix: Arreglar la tarea de limpieza automática: el problema de que el tiempo 0 no tenga efecto.
- feat: La función de limpieza añade la eliminación de direcciones creadas hace n días, así como la eliminación de direcciones inactivas durante n días.
- fix: |Proxy IMAP| Solucionar el problema de que el servidor proxy IMAP no puede ver los correos nuevos

## v0.10.0

- feat: Soporte para la visualización del buzón de usuarios, interfaz `/user_api/mails`, y filtrado por `address` y `keyword`.
- fix: Arreglar la recuperación del token de inicio de sesión Oauth2: algunos casos requieren el parámetro `redirect_uri`.
- feat: Al acceder a la página web, el `user token` se renueva automáticamente si caduca en los próximos siete días.
- feat: Añadir función de inicialización de base de datos al portal administrativo
- feat: Agregue la variable `ALWAYS_SHOW_ANNOUNCEMENT` para configurar si se mostrarán siempre los anuncios.

## v0.9.1

- feat: |UI| Soporte para anuncios de Google
- feat: |UI| Usa Shadow DOM para evitar la contaminación de estilos
- feat: |UI| URL de soporte: parámetro jwt para inicio de sesión automático en la bandeja de correo; el parámetro jwt sobrescribe el jwt del navegador.
- fix: |Limpiar| Corregir los correos de limpieza cuando el tiempo de limpieza excede 30 días, error bug
- feat: Página de gestión de usuarios administrativos: agregar función de visualización de dirección del usuario
- feat: | Anexos S3| Añadir función de eliminación de archivos adjuntos S3
- feat: | API de administración| Añadir usuario de enlace administrativo y dirección de API
- feat: | Oauth2 | Cuando Oauth2 obtiene información de usuario, soporta expresiones `JSONPATH`.

## v0.9.0

- feat: |Worker| Soporte multiidioma
- feat: |Worker| La configuración `NO_LIMIT_SEND_ROLE` admite múltiples roles, separados por comas
- feat: | Acciones | Añada `worker-with-wasm-mail-parser.zip` en el proyecto de construcción para soportar la implementación de la interfaz de usuario con el worker `wasm`.

## v0.8.7

- fix: |UI| Corregir problema en la visualización de la fecha en dispositivos móviles
- feat: |Worker| Soporte para enviar correos electrónicos mediante `SMTP`, utilizando [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md).

## v0.8.6

- feat: |UI| Anuncios: soporte para formato HTML
- feat: |UI| `COPYRIGHT` soporta formato html
- feat: |Doc| Mejorar la documentación de despliegue, ampliar la guía de GitHub Actions y añadir una referencia de variables del Worker

## v0.8.5

- feat: |mail-parser-wasm-worker| Corregir el aviso del parámetro `deprecated` al llamar a la función `initSync`
- feat: Cabeçales RPC se convierten y hay errores tipográficos (#559)
- fix: Página de correo de Telegram que utiliza iframe para mostrar el correo (#561)
- feat: |Worker| Agregar `REMOVE_ALL_ATTACHMENT` y `REMOVE_EXCEED_SIZE_ATTACHMENT` para eliminar los archivos adjuntos de correo electrónico. Debido al procesamiento de los correos, alguna información se perderá, como las imágenes.

## v0.8.4

- fix: |UI| Corregir error en la API de eliminación del portal de administradores cuando no hay correo electrónico destinatario
- feat: |Bot de Telegram| Comando para limpiar bots de Telegram: credenciales de dirección inválidas
- feat: Agregar la configuración `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` para deshabilitar la creación de correos electrónicos para usuarios anónimos; solo permitir que los usuarios autenticados creen direcciones de correo.
- feat: Agregar la configuración del Worker `ENABLE_ANOTHER_WORKER` y `ANOTHER_WORKER_LIST`, para llamar a otras interfaces RPC del Worker (#547)
- feat: |UI| Actualización automática de la configuración guardada en el navegador, con intervalo de actualización configurable
- feat: La detección de spam añade la lista `JUNK_MAIL_CHECK_LIST` de comprobación cuando existe en la configuración.
- feat: |Worker| Añadir la clase `ParsedEmailContext` para almacenar en caché el contenido de los correos electrónicos procesados, reduciendo los tiempos de procesamiento
- feat: |Acción de GitHub| La implementación del Worker añade el registro de salida `DEBUG_MODE` y la configuración `BACKEND_USE_MAIL_WASM_PARSER` para determinar si se utiliza WASM para analizar los correos electrónicos.

## v0.8.3

- feat: |Acción de GitHub| Añadir función de actualización automática y despliegue
- feat: |UI| Configuración de usuario administrador, eliminación de configuración de soporte Oauth2
- feat: Añadir lista de detección de spam que debe pasar `JUNK_MAIL_FORCE_PASS_LIST` en la configuración

## v0.8.2

- fix: |Doc| Corregir algunos errores en la documentación
- fix: |Acción de GitHub| Corregir el error en la rama de despliegue frontend
- feat: Funcionalidad de envío de correos por administrador
- feat: Backend de administración, página de configuración de cuentas añade una lista ilimitada de direcciones de envío de correo electrónico

## v0.8.1

- feat: |Doc| Actualizar la documentación de instalación de la interfaz de usuario
- feat: |UI| Ocultar el ID del cuenta de buzón de los usuarios
- feat: |UI| Añadir botón `Forward` a la página de detalle del correo electrónico

## v0.8.0

- feat: |UI| Generación aleatoria de direcciones que no supera la longitud máxima
- feat: |UI| Visualización del tiempo por correo electrónico en el fuso horario del navegador; se puede cambiar a mostrar la hora UTC en las configuraciones
- feat: Soporte para transferir correos electrónicos a otros usuarios

## v0.7.6

### Cambios incompatibles

El Worker de despliegue de UI necesita hacer clic en Configuración -> Runtime, modificar las banderas de compatibilidad y agregar `nodejs_compat`.

![worker-runtime](../../vitepress-docs/docs/public/ui_install/worker-runtime.png)

### Cambios

- feat: Soporte para configurar previamente la información del bot para reducir la latencia de llamada de callback en Telegram (#441)
- feat: Añadir archivo de construcción de la mini app de Telegram
- feat: Añadir la opción `ENABLE_CHECK_JUNK_MAIL` para activar la comprobación de spam

## v0.7.5

- fix: Corregir la verificación de validación de `name`

## v0.7.4

- feat: Página de lista de UI añade ancho mínimo
- fix: Corregir la verificación de validación de `name`
- fix: Arreglar el problema de que la configuración `DEFAULT_DOMAINS` está vacía y no tiene efecto

## v0.7.3

- feat: El Worker añade `ADDRESS_CHECK_REGEX`, una expresión regular para nombres de direcciones, únicamente para verificación; el matching pasará la verificación
- fix: Corrección en la interfaz de usuario: el ícono activo de la pestaña de inicio de sesión no está alineado correctamente
- fix: Corrección de UI: problema con el pop-up de actualización de página administrativa y entrada de contraseña
- feat: Soporta inicio de sesión con `OAuth2`; se puede iniciar sesión a través de `Github`, `Authentik` y otros terceros. Para más detalles, consulte [Inicio de sesión con OAuth2 de terceros](https://temp-mail-docs.awsl.uk/es/guide/feature/user-oauth2.html).

## v0.7.2

### Cambios incompatibles

La estructura `webhook` añade el campo `enabled`; las configuraciones existentes deben volver a activarse y guardarse en la página.

### Cambios

- fix: El Worker añade la configuración `NO_LIMIT_SEND_ROLE`, problema de fallo de carga
- feat: Worker añade configuración `# ADDRESS_REGEX = "[^a-z.0-9]"`, regex para reemplazar símbolos ilegales, si no se establece, predeterminados a [^a-z0-9], utilizar con precaución, algunos símbolos pueden causar problemas de recepción
- feat: El Worker optimiza la lógica de webhook, permite a los administradores configurar webhook globales y añade un ejemplo de integración `message pusher`.

## v0.7.1

- fix: Corregir problema de fallo al cargar el rol de usuario
- feat: Configuración de la cuenta de administrador: agrega la configuración de la lista negra de direcciones de correo electrónico de origen

## v0.7.0

### Cambios incompatibles

Cambios en la base de datos: Se añade la tabla de usuario `passkey`. Es necesario ejecutar `db/2024-08-10-patch.sql` para actualizar la base de datos `D1`.

### Cambios

- Docs: Actualizar new-address-api.md (#360)
- feat: El Worker añade la configuración `ADMIN_USER_ROLE`, para configurar el rol de usuario administrador. Los usuarios con este rol pueden acceder a la página de gestión administrativa (#363).
- feat: El Worker añade la configuración `DISABLE_SHOW_GITHUB`, para configurar si se mostrará el enlace a GitHub.
- feat: El Worker añade la configuración `NO_LIMIT_SEND_ROLE`, para configurar roles que pueden enviar correos electrónicos ilimitados.
- feat: El usuario agrega el método de inicio de sesión `passkey`; para el inicio de sesión del usuario, no se requiere contraseña.
- feat: El Worker añade la configuración `DISABLE_ADMIN_PASSWORD_CHECK`, para configurar si se deshabilita la verificación de contraseña del consola de administrador. Si su sitio es accesible únicamente de forma privada, puede deshabilitar esta verificación.

## v0.6.1

- páginas github actions && arreglar limpieza de correos electrónicos días 0 que no surte efecto por @tqjason (#355)
- fix: El servidor proxy IMAP no soporta contraseñas por @dreamhunter2333 (#356)
- worker añade la configuración `ANNOUNCEMENT`, para configurar información de anuncio por @dreamhunter2333 (#357)
- fix: Crea un bot de Telegram con una nueva dirección; por defecto se usa el primer dominio @dreamhunter2333 (#358)

## v0.6.0

### Cambios incompatibles

Cambios en la base de datos: Se añadió la tabla de roles de usuario. Es necesario ejecutar `db/2024-07-14-patch.sql` para actualizar la base de datos `D1`.

### Cambios

El archivo de configuración API del Worker añade `DEFAULT_DOMAINS`, `USER_ROLES`, `USER_DEFAULT_ROLE`; consulte la documentación [configuración API del Worker](https://temp-mail-docs.awsl.uk/es/guide/cli/worker.html).

- Elimine el código relacionado con `apiV1` y las tablas de base de datos correspondientes.
- Actualizar la API `admin/statistics`, agregar información de estadísticas de usuarios
- Actualizar las reglas de direcciones: solo permitir letras minúsculas y números. Para direcciones históricas, se realizará el procesamiento con `lowercase` al consultar correos electrónicos.
- Añadir función de rol de usuario: `admin` puede configurar los roles de usuario (actualmente se puede definir el dominio y el prefijo para cada rol).
- Optimización de búsqueda en página de administración, búsqueda automática con tecla de entrada, recorte automático de contenido de entrada

## v0.5.4

- Haga clic en el logotipo 5 veces para entrar en la página de administración
- Corrección: 401 no puede redirigir a la página de inicio de sesión (autenticación de administradores y sitio)

## v0.5.3

- Corregir algunos errores en el servidor proxy SMTP IMAP
- Mejora la funcionalidad de eliminación de bandeja de entrada/bandeja de salida para usuarios/administradores
- El administrador puede eliminar los registros de permisos de envío.
- Añadir configuración de alias de correo electrónico en chino `DOMAIN_LABELS` [documentación](https://temp-mail-docs.awsl.uk/es/guide/cli/worker.html)
- Eliminar código relacionado con `mail channels`
- GitHub Actions añade la variable `FRONTEND_BRANCH` para especificar la rama de despliegue (#324)

## v0.5.1

- Añada `mail-parser-wasm-worker` para el análisis de correos electrónicos por trabajo, [documentación](https://temp-mail-docs.awsl.uk/es/guide/feature/mail_parser_wasm_worker.html)
- Añadir configuración de validación de longitud de correo de usuario `MIN_ADDRESS_LEN` y `MAX_ADDRESS_LEN`
- Fijar `pages function` no reenviar `telegram` api problema

## v0.5.0

- UI: Añadir caché local para la gestión de direcciones
- worker: Agregue la dirección de reenvío de correo electrónico global `FORWARD_ADDRESS_LIST` (equivalente a `catch all`)
- UI: El multiidioma utiliza el enrutamiento para cambiar de idioma
- Añadir guardar archivos adjuntos a la función S3
- UI: Agregar la lista de correos electrónicos recibidos `batch delete` y `batch download`

## v0.4.6

- Archivo de configuración del Worker añade `TITLE = "Custom Title"`, puede personalizar el título del sitio web
- Arreglar el problema de KV no vinculado y incapacidad para eliminar la dirección

## v0.4.5

- Carga lenta de la interfaz de usuario
- El bot de Telegram añade la función de notificación global para usuarios (usuarios administradores)
- Añadir soporte para usuarios verificados de Cloudflare que envían correos electrónicos
- Añada `resend` para enviar correos electrónicos; `resend` ofrece una API HTTP y SMTP, más fácil de usar. Documentación: https://temp-mail-docs.awsl.uk/es/guide/config-send-mail.html

## v0.4.4

- Añadir la mini app de Telegram
- El bot de Telegram añade los comandos `unbind` y `delete`.
- Arreglar el problema de texto multilineo en webhook

## v0.4.3

### Cambios incompatibles

Archivo de configuración `main = "src/worker.js"` cambiado a `main = "src/worker.ts"`

### Cambios

- Configuración de lista blanca `telegram bot`
- `ENABLE_WEBHOOK` agrega webhook
- UI: la página de administración utiliza pestañas de dos niveles
- UI: puede cambiar directamente la dirección en la página inicial después de iniciar sesión
- UI: outbox también utiliza una visualización con vista dividida (similar a inbox)
- `SMTP IMAP Proxy` permite ver el correo de salida

* feat: Bot de Telegram TelegramSettings && webhook por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/244>
* Corregir la compilación por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/245>
* feat: Cambios en la interfaz de usuario realizados por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/247>
* feat: Proxy SMTP IMAP: agregar sendbox && UI: sendbox utiliza vista dividida por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/248>

## v0.4.2

- Corregir algunos errores en el servidor proxy SMTP IMAP
- Corregir errores en el texto de la interfaz de usuario, la interfaz añade el número de versión
- Añadir documentación del bot de Telegram https://temp-mail-docs.awsl.uk/es/guide/feature/telegram.html

* fix: Servidor IMAP por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/227>
* fix: Mantenimiento de etiqueta incorrecta por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/229>
* feat: Añadir versión para frontend y backend por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/230>
* feat: Añadir funciones de página proxy para acelerar la respuesta por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/234>
* feat: Añadir página sobre por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/235>
* feat: eliminar mailV1Alert && arreglar mobile showSideMargin por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/236>
* feat: Bot de Telegram por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/238>
* fix: Eliminar la dirección de limpieza debido a que muchas tablas deben ser limpias por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/240>
* feat: docs: Bot de Telegram por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/241>
* fix: smtp_proxy: no se puede decodificar 8bit && el bot tg nueva dirección aleatoria por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/242>
* fix: smtp_proxy: actualizar raise imap4.NoSuchMailbox por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/243>

### v0.4.1

- El nombre de usuario está limitado a un máximo de 30 caracteres
- Arreglar que `/external/api/send_mail` no devuelve el error (#222)
- Agregar el servicio `IMAP proxy`, soporte para visualizar correos electrónicos con `IMAP`
- La interfaz de usuario añade la visualización del número de versión

* feat: Usar la función común handleListQuery cuando se realiza una consulta por página por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/220>
* fix: Errores tipográficos por @lwd-temp en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221>
* fix: name max 30 && /external/api/send_mail no devuelve resultado por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/222>
* fix: smtp_proxy_server soporta decodificar el conjunto de caracteres de correo por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/223>
* feat: Añadir servidor proxy IMAP por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/225>
* feat: La interfaz muestra la versión de @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/226>

### Nuevos colaboradores

* @lwd-temp realizó su primera contribución en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221>

## v0.4.0

### Cambios de base de datos e incompatibilidades

Añadidas tablas relacionadas con el usuario para almacenar información del usuario

- `db/2024-05-08-patch.sql`

### Cambios en la configuración

Habilitar la verificación de correo para el registro de usuarios requiere `KV`

```toml
# kv config for send email verification code
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"
```

### funciones de cambio

- Añadir función de registro de usuarios, puede vincular direcciones de correo electrónico, obtener automáticamente credenciales JWT de correo después de vincularlas
- Añadir visualización de texto predeterminado para correos electrónicos, botón de cambio entre modo de visualización de texto y HTML para correos electrónicos
- Corregir `BUG`: los nombres de correo electrónico generados aleatoriamente son inválidos #211
- La página de correo electrónico `admin` permite buscar contenido de correo #210
- Arreglar el error por el cual los correos no se eliminaban al eliminar direcciones #213
- La UI añade configuración de posición de pestañas global y configuración de margen lateral.

* feat: Actualizar documentación por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/204>
* feat: Añadir el botón “Deploy to Cloudflare Workers” por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/205>
* feat: Añadir documentación sobre Deploy a Cloudflare Workers por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/206>
* feat: Añadir UserLogin por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/209>
* feat: Búsqueda de buzones de administrador && Corrección de generateName multi dot && JWT del usuario exp en 30 días && UI globalTabplacement && useSideMargin por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/214>
* feat: Comprobación de UI en la página de inicio de sesión mediante openSettings por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/215>
* feat: Mover la interfaz de usuario de AdminContact a común por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/217>
* feat: documentación por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/218>

## v0.3.3

- Corregir error de eliminación de correo por administrador
- UI: Botón de responder correo, texto original del correo #186
- Añadir lista negra de direcciones de correo electrónico
- Añadir configuración de CAPTCHA para `CF Turnstile`
- Añadir `/external/api/send_mail` para la API de envío de correos, utilizar verificación del cuerpo de mensaje #194

## v0.3.2

## Cambios

- UI: Agregar botón de correo de respuesta
- Añadir función de limpieza programada, configurable en la página de administración (es necesario habilitar la tarea programada en el archivo de configuración)
- Corregir problema de no respuesta al eliminar cuenta

* feat: UI: MailBox agrega un botón de respuesta por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/187>
* feat: Añadir limpieza automática con cron por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/189>
* fix: Eliminar cuenta por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/190>

## v0.3.1

### Cambios en la base de datos

Añadida la tabla `settings` para almacenar información de configuración general.

- `db/2024-05-01-patch.sql`

### Cambios

- `ENABLE_USER_CREATE_EMAIL` Si permitir que los usuarios creen correos electrónicos
- Permite al administrador crear correos electrónicos sin prefijo
- Añadir `SMTP proxy server`, soporte SMTP envío de correos electrónicos
- Arreglar algunos casos en los que los navegadores no pueden cargar `wasm`; usar JS para parsear correos electrónicos
- El pie de página añade `COPYRIGHT`
- La interfaz de usuario permite a los usuarios cambiar el modo de visualización del correo electrónico `v-html` / `iframe`
- Añadir página de configuración de cuenta `admin`, soporte para configurar lista negra de nombres de registro de usuarios

* feat: soporte administrador crear dirección && agregar ENABLE_USER_CREATE_EMAIL co… por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/175>
* feat: Añadir servidor proxy SMTP por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/177>
* fix: cf ui var es una cadena por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/178>
* fix: Buzón de interfaz de usuario desde 100vh hasta 80vh por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/179>
* fix: smtp_proxy_server hostname && agregar imagen de Docker para linux/arm64 por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/180>
* fix: Algunos navegadores no soportan WASM de @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/182>
* feat: Añadir derechos de autor por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/183>
* feat: UI: agregar página de usuario: useIframeShowMail && mailboxSplitSize por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/184>
* feat: Añadir address_block_list para la nueva dirección por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/185>

## v0.3.0

### Cambios incompatibles

El prefijo de la tabla `address` se migrará de código a db. Por favor, reemplaza `tmp` en el SQL a continuación con su prefijo, y luego ejecuta el script.
Si sus datos son importantes, por favor realice una copia de seguridad de su base de datos primero.

**Nota: Reemplaza el prefijo**

```sql
update
    address
set
    name = 'tmp' || name;
```

### Cambios

- Migrar el prefijo de la tabla `address` del código a la base de datos
- La página de cuenta `admin` añade los números de envíos y recepciones de correo electrónico.
- La página de salida `admin` tiene como valor por defecto mostrar todo.
- La página de permisos de `admin` permite buscar por dirección
- La página de correo electrónico `admin` utiliza una interfaz de visualización dividida.

* feat: Eliminar la lógica PREFIX en db por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/171>
* feat: Página de administrador: agregar cuenta, contar correos && enviar en el predeterminado para todos && sen… por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/172>
* feat: Toda la correo utiliza el componente MailBox de @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/173>

**Changelog completo**: https://github.com/dreamhunter2333/cloudflare_temp_email/compare/0.2.10...v0.3.0

## v0.2.10

- `ENABLE_USER_DELETE_EMAIL` si permite a los usuarios eliminar cuentas y correos electrónicos
- `ENABLE_AUTO_REPLY` Indica si habilitar respuesta automática
- Mejorar el mensaje de error de fetchAddressError
- La actualización automática muestra un cronómetro.

* feat: Actualización de documentación por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/165>
* feat: Agregar ENABLE_USER_DELETE_EMAIL y ENABLE_AUTO_REPLY, corregir la traducción de fetchAddressError y mostrar el intervalo de actualización automática · @dreamhunter2333 <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/169>

## v0.2.9

- Añadir editor de texto enriquecido
- Información de contacto de administrador; no se mostrará si no está configurada. Se puede configurar cualquier cadena `ADMIN_CONTACT = "xx@xx.xxx"`.
- Saldo predeterminado para enviar correos electrónicos: si no se establece, será 0 `DEFAULT_SEND_BALANCE = 1`

## v0.2.8

- Permite a los usuarios eliminar correos electrónicos
- El administrador notifica al usuario por correo electrónico cuando modifica los permisos de envío.
- El permiso de envío está predeterminado en 1
- Añadir limitación de tasa RATE_LIMITER para enviar correos electrónicos y crear nuevas direcciones
- Algunas correcciones de errores

- feat: Permitir que el usuario elimine correos electrónicos && notificar cuando el acceso a la envíación cambie por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/132>
- feat: Establecer el saldo predeterminado de request_send_mail_access en 1 · @dreamhunter2333 <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/143>
- fix: RATE_LIMITER no llama a jwt por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/146>
- fix: delete_address no delete address_sender por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/153>
- fix: send_balance no se actualiza al hacer clic en sendmail por @dreamhunter2333 en <https://github.com/dreamhunter2333/cloudflare_temp_email/pull/155>

## v0.2.7

- Añadida documentación sobre la instalación de la interfaz de usuario
- Correo de soporte DKIM
- Configuración de limitación de tasa para `/api/new_address`

## v0.2.6

- Añadida página de salida de consultas de administrador
- Añadir página de limpieza de datos administrativos

## 2024-04-12 v0.2.5

- Soporte para enviar correos electrónicos

Cambios en la base de datos:

- `db/2024-04-12-patch.sql`

## 2024-04-10 v0.2.0

### Cambios incompatibles

- Eliminar la configuración `ENABLE_ATTACHMENT`
- Usar Rust WASM para parsear correos electrónicos en el frontend
- La API obsoleta se movió a `/api/v1`

### Analizador de correo en Rust

Debido a algunos problemas con la biblioteca de análisis de correos de nodejs, esta versión cambia a usar rust wasm para llamar a la biblioteca de análisis de correos de rust.

- Velocidad más rápida, buena soporte de anexos, puede mostrar imágenes de los anexos de los correos
- El parsing soporta más especificaciones RFC

### Cambios en la base de datos

La tabla `mails` será descartada, y el texto `raw` del nuevo `mail` se almacenará directamente en la tabla `raw_mails`.

## Paso de actualización

```bash
git checkout v0.2.0
cd worker
wrangler d1 execute dev  --file=../db/2024-04-09-patch.sql --remote
pnpm run deploy
cd ../frontend
pnpm run deploy
```

Nota: Para mensajes históricos, utilice la página web “Implementar nuevo” para ver los datos antiguos.

```bash
git checkout feature/backup
cd frontend
# Create a new pages for accessing old data
pnpm run deploy --project-name temp-email-v1
```

## 2024-04-09 v0.0.0

lanzamiento v0.0.0

## 2024-04-03

Cambios en la base de datos

- `db/2024-04-03-patch.sql`

Cambios:

- añadir eliminar cuenta
- Añadir búsqueda en panel de administración

## 2024-01-13

Cambios en la base de datos

- `db/2024-01-13-patch.sql`
