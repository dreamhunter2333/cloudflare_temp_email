<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Servicio gratuito de correo temporal

**Envía y recibe correo temporal en tu propio dominio con Cloudflare.**

<p>
  <a href="https://temp-mail-docs.awsl.uk/es/guide/quick-start"><img alt="Guía de despliegue" src="https://img.shields.io/badge/Gu%C3%ADa%20de%20despliegue-AC4200?style=for-the-badge&amp;logo=cloudflare&amp;logoColor=white"></a>
  <a href="https://mail.awsl.uk/"><img alt="Demo en línea" src="https://img.shields.io/badge/%E2%96%B6%20Demo%20en%20l%C3%ADnea-176B57?style=for-the-badge"></a>
  <a href="https://t.me/cloudflare_temp_email"><img alt="Comunidad en Telegram" src="https://img.shields.io/badge/Comunidad%20en%20Telegram-147DA5?style=for-the-badge&amp;logo=telegram&amp;logoColor=white"></a>
</p>

⌨️ [Línea de comandos](https://temp-mail-docs.awsl.uk/es/guide/cli/pre-requisite) · ☁️ [Panel de Cloudflare](https://temp-mail-docs.awsl.uk/es/guide/ui/d1) · ⚙️ [GitHub Actions](https://temp-mail-docs.awsl.uk/es/guide/actions/pre-requisite)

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

<details>
<summary>Índice</summary>

- [Cloudflare Temp Email – Servicio gratuito de correo temporal](#cloudflare-temp-email--servicio-gratuito-de-correo-temporal)
  - [Guía de despliegue](#guía-de-despliegue)
  - [Demostración](#demostración)
  - [De un vistazo](#de-un-vistazo)
  - [Funciones principales](#funciones-principales)
  - [Arquitectura técnica](#arquitectura-técnica)
  - [Historial de cambios](#historial-de-cambios)

</details>

## Guía de despliegue

[Documentación](https://temp-mail-docs.awsl.uk/es/) | [Guía de funciones](https://temp-mail-docs.awsl.uk/es/guide/features/overview) | [Despliegue con GitHub Actions](https://temp-mail-docs.awsl.uk/es/guide/actions/github-action)

<a href="https://temp-mail-docs.awsl.uk/es/guide/actions/github-action">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Desplegar en Cloudflare Workers" height="32">
</a>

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

- **Correo** — Lee, busca, reenvía y envía mensajes con adjuntos. Extrae códigos, resume y traduce mensajes con IA.
- **Direcciones y cuentas** — Crea buzones en tus dominios, protégelos con contraseña y vincúlalos a cuentas con OAuth2 o claves de acceso.
- **Administración** — Configura roles, permisos de envío, filtros de spam y tareas de limpieza programadas.
- **Integraciones** — Usa SMTP, IMAP, Telegram, webhooks, almacenamiento compatible con S3 o agentes de IA.
- La interfaz ofrece seis idiomas: inglés, chino simplificado, japonés, español, portugués de Brasil y alemán.
- Los mensajes de la API del Worker están disponibles en inglés y chino simplificado. Para los demás idiomas se usa el inglés.

[Lista completa de funciones](../features/FEATURES.ES.md) · [Guía ilustrada de funciones](https://temp-mail-docs.awsl.uk/es/guide/features/overview)

## Arquitectura técnica

El frontend de Vue se ejecuta en Cloudflare Pages. Cloudflare Workers procesa el correo, Cloudflare Email Routing entrega los mensajes entrantes y D1 almacena los datos de los buzones.

[Arquitectura, tecnologías y componentes](../architecture/ARCHITECTURE.ES.md)

## Historial de cambios

Consulta los últimos cambios en [Historial de cambios](../changelog/CHANGELOG.ES.md).

<details>
<summary>Evolución de las estrellas en GitHub</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Historial de estrellas de GitHub" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>
