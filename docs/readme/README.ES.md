<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email – Servicio gratuito de correo temporal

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

<p align="center">
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <a href="README.JA.md">日本語</a> |
  <strong>Español</strong> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <a href="README.DE.md">Deutsch</a> |
  <a href="README.AR.md">العربية</a> |
  <a href="README.ZH-HANT.md">繁體中文</a> |
  <a href="README.FR.md">Français</a> |
  <a href="README.RU.md">Русский</a> |
  <a href="README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/es/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#es-guide"><img src="../assets/readme/buttons.svg#es-guide" width="167" height="36" alt="Guía de despliegue"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#es-demo"><img src="../assets/readme/buttons.svg#es-demo" width="150" height="36" alt="Demo en directo"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#es-telegram"><img src="../assets/readme/buttons.svg#es-telegram" width="198" height="36" alt="Comunidad de Telegram"></picture></a>
</p>

> Este proyecto es para aprendizaje y uso personal. No lo utilices para actividades ilegales. Eres responsable de las consecuencias de su uso.

**¡Un servicio completo de correo temporal!**

- **Alojamiento propio** — Usa Cloudflare Workers para ofrecer correo temporal en tu propio dominio.
- **Envío y recepción** — Envía y recibe correos con archivos adjuntos. También puedes enviar por SMTP y leer por IMAP.
- **[Bot de Telegram](https://temp-mail-docs.awsl.uk/es/guide/feature/telegram)** — Gestiona tus direcciones, lee correos y recibe avisos de nuevos mensajes directamente en Telegram.
- **Sin coste** — Funciona con los servicios gratuitos de Cloudflare.
- **Rendimiento** — Analiza los mensajes con Rust y WebAssembly.
- **Interfaz adaptable** — Funciona en móviles y ordenadores y admite varios idiomas.
- **Contraseña por buzón** — Protege cada dirección por separado.
- **Agentes de IA** — Acceden al buzón mediante la [`cf-temp-mail-agent-mail`](../../skills/cf-temp-mail-agent-mail/SKILL.md) integrada.
- **Administración móvil** — [CloudMail](https://github.com/Lur1N77777/CloudMail) permite gestionar el servicio y sus buzones desde Android.

<details>
<summary>Evolución de las estrellas en GitHub</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Historial de estrellas de GitHub" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary>Índice</summary>

- [Cloudflare Temp Email – Servicio gratuito de correo temporal](#cloudflare-temp-email--servicio-gratuito-de-correo-temporal)
  - [Guía de despliegue](#guía-de-despliegue)
  - [Demostración](#demostración)
  - [Funciones principales](#funciones-principales)
  - [Arquitectura técnica](#arquitectura-técnica)
  - [Historial de cambios](#historial-de-cambios)

</details>

## Guía de despliegue

### Desplegar con un agente de IA

Copia esta instrucción en tu agente de IA:

```text
Ayúdame a desplegar Cloudflare Temp Email con esta guía: enumera primero lo que necesito y, al terminar, dame las URL del frontend y la API y los resultados de la verificación.
https://temp-mail-docs.awsl.uk/es/guide/quick-start
```

<p>
  <a href="https://temp-mail-docs.awsl.uk/es/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#es-terminal"><img src="../assets/readme/buttons.svg#es-terminal" width="174" height="36" alt="Desplegar con la CLI"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/es/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#es-cloudflare"><img src="../assets/readme/buttons.svg#es-cloudflare" width="290" height="36" alt="Desplegar desde el panel de Cloudflare"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/es/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#es-github-actions"><img src="../assets/readme/buttons.svg#es-github-actions" width="232" height="36" alt="Desplegar con GitHub Actions"></picture></a>
</p>

[Documentación](https://temp-mail-docs.awsl.uk/es/) | [Guía de funciones](https://temp-mail-docs.awsl.uk/es/guide/features/overview)

## Demostración

Probar el buzón → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Bandeja de entrada con un mensaje de ejemplo](../../vitepress-docs/docs/public/screenshots/inbox-es.webp)

<details>
<summary>Estado del servicio</summary>

[Ver el estado del servicio en tiempo real](https://uptime.aks.awsl.icu/status/temp-email)

| Servicio | Monitorización |
| --- | --- |
| [Backend](https://temp-email-api.awsl.uk/) | [![Despliegue del backend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![Estado](https://uptime.aks.awsl.icu/api/badge/10/status) ![Disponibilidad](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![Latencia](https://uptime.aks.awsl.icu/api/badge/10/ping) ![Tiempo medio de respuesta](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![Caducidad del certificado TLS](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![Tiempo de respuesta](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontend](https://mail.awsl.uk/)          | [![Despliegue del frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![Estado](https://uptime.aks.awsl.icu/api/badge/12/status) ![Disponibilidad](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![Latencia](https://uptime.aks.awsl.icu/api/badge/12/ping) ![Tiempo medio de respuesta](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![Caducidad del certificado TLS](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![Tiempo de respuesta](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Funciones principales

- **Correo** — Lee, busca, reenvía y envía mensajes con adjuntos. Extrae códigos, resume y traduce mensajes con IA.
- **Direcciones y cuentas** — Crea buzones en tus dominios, protégelos con contraseña y vincúlalos a cuentas con OAuth2 o claves de acceso.
- **Administración** — Configura roles, permisos de envío, filtros de spam y tareas de limpieza programadas.
- **Integraciones** — Usa SMTP, IMAP, Telegram, webhooks, almacenamiento compatible con S3 o agentes de IA.
- La interfaz web y los mensajes de la API del Worker admiten once idiomas: inglés, chino simplificado, chino tradicional, japonés, español, portugués de Brasil, alemán, árabe, francés, ruso e italiano.
- Si se solicita un código de idioma no admitido, la API del Worker responde en inglés.

[Lista completa de funciones](../features/FEATURES.ES.md) · [Guía ilustrada de funciones](https://temp-mail-docs.awsl.uk/es/guide/features/overview)

## Arquitectura técnica

- **Interfaz web** — La bandeja de entrada y el panel de administración usan Vue 3, Vite y TypeScript en Cloudflare Pages. Pages Functions reenvía las solicitudes de API al Worker.
- **Correo y API** — Cloudflare Email Routing entrega los mensajes entrantes al Worker escrito en TypeScript. El Worker gestiona los buzones, las cuentas y la API de administración.
- **Datos y almacenamiento** — D1 guarda los mensajes y los registros de buzones. KV almacena ajustes como los filtros globales de remitentes. Si se configura un servicio compatible con S3, como R2, los adjuntos se pueden descargar desde allí.
- **Análisis y clientes de correo** — El módulo Rust WebAssembly analiza los mensajes MIME. Un proxy opcional en Python conecta clientes SMTP e IMAP estándar con la API del Worker.

[Arquitectura, tecnologías y componentes](../architecture/ARCHITECTURE.ES.md)

## Historial de cambios

Consulta los últimos cambios en [Historial de cambios](../changelog/CHANGELOG.ES.md).
