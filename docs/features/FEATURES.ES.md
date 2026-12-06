# Lista completa de funciones

[README](../readme/README.ES.md) · [Guía ilustrada de funciones](https://temp-mail-docs.awsl.uk/es/guide/features/overview)

## Procesamiento de correo

- [x] El analizador Rust/WASM procesa rápidamente casi todos los mensajes, incluso algunos que los analizadores de Node.js no pueden leer.
- [x] Cloudflare Workers AI extrae códigos de verificación, enlaces de autenticación, enlaces a servicios y otros datos relevantes.
- [x] Resume y traduce mensajes con el modelo del sitio o con uno configurado en el navegador cuando el sitio lo permita. [Configuración de IA para correo](https://temp-mail-docs.awsl.uk/es/guide/feature/ai-extract#mail-processing)
- [x] Genera buzones en subdominios aleatorios para los dominios base seleccionados.
- [x] Envía correo con firma DKIM.
- [x] Envía mensajes por SMTP o Resend.
- [x] Consulta los archivos adjuntos y previsualiza imágenes.
- [x] Guarda y elimina adjuntos en S3.
- [x] Detecta spam y configura listas de permitidos y bloqueados.
- [x] Reenvía el correo a una dirección global.

## Cuentas de usuario

- [x] Recupera el acceso a un buzón con sus credenciales.
- [x] Regístrate, inicia sesión y vincula direcciones a tu cuenta. El sistema obtiene sus credenciales JWT para que puedas alternar entre buzones.
- [x] Inicia sesión mediante OAuth2 con GitHub, Authentik u otros proveedores.
- [x] Accede sin contraseña con una passkey.
- [x] Asigna dominios y prefijos según el rol de usuario.
- [x] Filtra los mensajes de la cuenta por dirección y palabra clave.

## Administración

- [x] Gestiona el servicio desde la consola de administración.
- [x] Crea buzones sin prefijo desde la consola.
- [x] Consulta en la consola de administración las direcciones vinculadas a cada usuario.
- [x] Programa tareas de limpieza con diferentes criterios.
- [x] Permite nombres personalizados y configura una lista de nombres bloqueados desde la consola.
- [x] Protege un despliegue privado con una contraseña de acceso.

## Idiomas e interfaz

- [x] La interfaz ofrece seis idiomas: inglés, chino simplificado, japonés, español, portugués de Brasil y alemán.
- [x] Los mensajes de la API del Worker están disponibles en inglés y chino simplificado. Para los demás idiomas se usa el inglés.
- [x] Interfaz adaptable a móviles y ordenadores.
- [x] Integración con Google Ads.
- [x] Shadow DOM aísla los estilos de los mensajes.
- [x] Acceso automático mediante un JWT en la URL.

## Integraciones y extensiones

- [x] Bot de Telegram, notificaciones y miniaplicación de Telegram.
- [x] El proxy permite enviar por SMTP y leer por IMAP desde un cliente de correo.
- [x] Notificaciones e integración con otros servicios mediante webhooks.
- [x] Verificación con Cloudflare Turnstile.
- [x] Límites de frecuencia para evitar abusos.
- [x] Un agente de IA puede leer y enviar correo con [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md). Consulta [la guía](https://temp-mail-docs.awsl.uk/es/guide/feature/agent-email).
- [x] [CloudMail](https://github.com/Lur1N77777/CloudMail) es un cliente Android de la comunidad basado en Expo y React Native. Usa la API compatible para administrar direcciones y consultar correo recibido, enviado y sin destinatario conocido. Incluye copia rápida de códigos, tema OLED y agrupación local.
