<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Servicio gratuito de correo temporal

<p align="center">
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <a href="README.JA.md">日本語</a> |
  <a href="README.ES.md">Español</a> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <a href="README.DE.md">Deutsch</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/es/" target="_blank">
    <img alt="Documentación" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest" target="_blank">
    <img alt="Versión de GitHub" src="https://img.shields.io/github/v/release/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/graphs/contributors" target="_blank">
   <img alt="Colaboradores" src="https://img.shields.io/github/contributors/dreamhunter2333/cloudflare_temp_email">
  </a>
  <img alt="Lenguaje principal" src="https://img.shields.io/github/languages/top/dreamhunter2333/cloudflare_temp_email">
  <img alt="Último commit" src="https://img.shields.io/github/last-commit/dreamhunter2333/cloudflare_temp_email">
</p>

<p align="center">
  <a href="https://hellogithub.com/repository/2ccc64bb1ba346b480625f584aa19eb1" target="_blank">
    <img src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=2ccc64bb1ba346b480625f584aa19eb1&claim_uid=FxNypXK7UQ9OECT" alt="Featured｜HelloGitHub" height="30"/>
  </a>
</p>

**Envía y recibe correo temporal en tu propio dominio con Cloudflare.**

<details>
<summary>Índice</summary>

- [Cloudflare Temp Email – Servicio gratuito de correo temporal](#cloudflare-temp-email--servicio-gratuito-de-correo-temporal)
  - [Guía de despliegue](#guía-de-despliegue)
  - [Demostración](#demostración)
  - [De un vistazo](#de-un-vistazo)
  - [Funciones principales](#funciones-principales)
    - [Procesamiento de correo](#procesamiento-de-correo)
    - [Cuentas de usuario](#cuentas-de-usuario)
    - [Administración](#administración)
    - [Idiomas e interfaz](#idiomas-e-interfaz)
    - [Integraciones y extensiones](#integraciones-y-extensiones)
  - [Arquitectura técnica](#arquitectura-técnica)
    - [Infraestructura](#infraestructura)
    - [Tecnologías](#tecnologías)
    - [Componentes](#componentes)
  - [Historial de cambios](#historial-de-cambios)
  - [Comunidad](#comunidad)

</details>

## Guía de despliegue

[Documentación](https://temp-mail-docs.awsl.uk/es/) | [Guía de funciones](https://temp-mail-docs.awsl.uk/es/guide/feature/overview.html) | [Despliegue con GitHub Actions](https://temp-mail-docs.awsl.uk/es/guide/actions/github-action.html)

<a href="https://temp-mail-docs.awsl.uk/es/guide/actions/github-action.html">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Desplegar en Cloudflare Workers" height="32">
</a>

<details>
<summary>Registros DNS de Resend</summary>

- Si tu proveedor DNS gestiona la zona `a.b.com`, elimina el prefijo `b` del nombre sugerido por Resend. De lo contrario, se creará `a.b.b.com` y la verificación fallará. Comprueba el registro MX después de guardarlo.

```bash
nslookup -qt="mx" a.b.com 1.1.1.1
```

</details>

## Demostración

Probar el buzón → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Bandeja de entrada con un mensaje de ejemplo](../../vitepress-docs/docs/public/screenshots/inbox-es.webp)

<details>
<summary>Estado del servicio</summary>

| Servicio | Monitorización |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Despliegue del backend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![](https://uptime.aks.awsl.icu/api/badge/10/status) ![](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![](https://uptime.aks.awsl.icu/api/badge/10/ping) ![](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Despliegue del frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![](https://uptime.aks.awsl.icu/api/badge/12/status) ![](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![](https://uptime.aks.awsl.icu/api/badge/12/ping) ![](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## De un vistazo

- **Sin coste** — Funciona con los servicios gratuitos de Cloudflare.
- **Rendimiento** — Analiza los mensajes con Rust y WebAssembly.
- **Interfaz adaptable** — Funciona en móviles y ordenadores y admite varios idiomas.
- **Contraseña por buzón** — Protege cada dirección por separado.
- **Agentes de IA** — Acceden al buzón mediante la [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md) integrada.
- **Administración móvil** — [CloudMail](https://github.com/Lur1N77777/CloudMail) permite gestionar el servicio y sus buzones desde Android.

> Este proyecto es para aprendizaje y uso personal. No lo utilices para actividades ilegales. Eres responsable de las consecuencias de su uso.

## Funciones principales

### Procesamiento de correo

- [x] El analizador Rust/WASM procesa rápidamente casi todos los mensajes, incluso algunos que los analizadores de Node.js no pueden leer.
- [x] Cloudflare Workers AI extrae códigos de verificación, enlaces de autenticación, enlaces a servicios y otros datos relevantes.
- [x] Genera buzones en subdominios aleatorios para los dominios base seleccionados.
- [x] Envía correo con firma DKIM.
- [x] Envía mensajes por SMTP o Resend.
- [x] Consulta los archivos adjuntos y previsualiza imágenes.
- [x] Guarda y elimina adjuntos en S3.
- [x] Detecta spam y configura listas de permitidos y bloqueados.
- [x] Reenvía el correo a una dirección global.

### Cuentas de usuario

- [x] Recupera el acceso a un buzón con sus credenciales.
- [x] Regístrate, inicia sesión y vincula direcciones a tu cuenta. El sistema obtiene sus credenciales JWT para que puedas alternar entre buzones.
- [x] Inicia sesión mediante OAuth2 con GitHub, Authentik u otros proveedores.
- [x] Accede sin contraseña con una passkey.
- [x] Asigna dominios y prefijos según el rol de usuario.
- [x] Filtra los mensajes de la cuenta por dirección y palabra clave.

### Administración

- [x] Gestiona el servicio desde la consola de administración.
- [x] Crea buzones sin prefijo desde la consola.
- [x] Consulta en la consola de administración las direcciones vinculadas a cada usuario.
- [x] Programa tareas de limpieza con diferentes criterios.
- [x] Permite nombres personalizados y configura una lista de nombres bloqueados desde la consola.
- [x] Protege un despliegue privado con una contraseña de acceso.

### Idiomas e interfaz

- [x] La interfaz ofrece seis idiomas: inglés, chino simplificado, japonés, español, portugués de Brasil y alemán.
- [x] Los mensajes de la API del Worker están disponibles en inglés y chino simplificado. Para los demás idiomas se usa el inglés.
- [x] Interfaz adaptable a móviles y ordenadores.
- [x] Integración con Google Ads.
- [x] Shadow DOM aísla los estilos de los mensajes.
- [x] Acceso automático mediante un JWT en la URL.

### Integraciones y extensiones

- [x] Bot de Telegram, notificaciones y miniaplicación de Telegram.
- [x] El proxy permite enviar por SMTP y leer por IMAP desde un cliente de correo.
- [x] Notificaciones e integración con otros servicios mediante webhooks.
- [x] Verificación con Cloudflare Turnstile.
- [x] Límites de frecuencia para evitar abusos.
- [x] Un agente de IA puede leer y enviar correo con [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md). Consulta [la guía](https://temp-mail-docs.awsl.uk/es/guide/feature/agent-email.html).
- [x] [CloudMail](https://github.com/Lur1N77777/CloudMail) es un cliente Android de la comunidad basado en Expo y React Native. Usa la API compatible para administrar direcciones y consultar correo recibido, enviado y sin destinatario conocido. Incluye copia rápida de códigos, tema OLED y agrupación local.

## Arquitectura técnica

### Infraestructura

- Base de datos principal: Cloudflare D1.
- Interfaz web desplegada en Cloudflare Pages.
- Backend desplegado en Cloudflare Workers.
- Enrutamiento de correo con Cloudflare Email Routing.

### Tecnologías

- **Frontend**: Vue 3 + Vite + TypeScript
- **Backend**: TypeScript + Cloudflare Workers
- Análisis de correo: Rust WASM (`mail-parser-wasm`).
- Base de datos: Cloudflare D1 (SQLite).
- Almacenamiento: Cloudflare KV y R2, con S3 opcional.
- Proxy SMTP/IMAP en Python.

### Componentes

- **Worker** — Servicio de backend.
- **Frontend** — Interfaz web en Vue 3.
- **Mail Parser WASM** — Analizador de correo escrito en Rust.
- **SMTP Proxy Server** — Proxy de correo en Python.
- **Pages Functions** — Middleware de Cloudflare Pages.
- **Documentación** — Sitio creado con VitePress.

## Historial de cambios

Consulta los últimos cambios en [Historial de cambios](../changelog/CHANGELOG.ES.md).

## Comunidad

- [Telegram](https://t.me/cloudflare_temp_email)

<details>
<summary>Evolución de las estrellas en GitHub</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Historial de estrellas de GitHub" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>
