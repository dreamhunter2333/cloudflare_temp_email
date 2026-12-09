<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email - Бесплатный сервис временной электронной почты

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/ru/" target="_blank">
    <img alt="docs" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest" target="_blank">
    <img alt="GitHub release" src="https://img.shields.io/github/v/release/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/graphs/contributors" target="_blank">
   <img alt="GitHub contributors" src="https://img.shields.io/github/contributors/dreamhunter2333/cloudflare_temp_email">
  </a>
  <img alt="GitHub top language" src="https://img.shields.io/github/languages/top/dreamhunter2333/cloudflare_temp_email">
  <img alt="GitHub commit" src="https://img.shields.io/github/last-commit/dreamhunter2333/cloudflare_temp_email">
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
  <a href="README.ES.md">Español</a> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <a href="README.DE.md">Deutsch</a> |
  <a href="README.AR.md">العربية</a> |
  <a href="README.ZH-HANT.md">繁體中文</a> |
  <a href="README.FR.md">Français</a> |
  <strong>Русский</strong> |
  <a href="README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/ru/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-guide"><img src="../assets/readme/buttons.svg#en-guide" width="162" height="36" alt="Deployment guide"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-demo"><img src="../assets/readme/buttons.svg#en-demo" width="112" height="36" alt="Live demo"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-telegram"><img src="../assets/readme/buttons.svg#en-telegram" width="176" height="36" alt="Telegram community"></picture></a>
</p>

> Этот проект предназначен только для обучения и личного использования. Пожалуйста, не используйте его для какой-либо незаконной деятельности, иначе вы будете нести ответственность за последствия.

**Полнофункциональный временный почтовый сервис!**

- **Полностью бесплатно** - Построенный на CloudflareБесплатные услуги с нулевой стоимостью
- **Высокая производительность** - Ржавый WASM Электронная почта для очень быстрого ответа
- **Современный UI** Адаптивный дизайн с поддержкой нескольких языков и простой работой
- **Адрес пароля** Поддержка установки индивидуальных паролей для адресов электронной почты для повышения безопасности
- **Агент-дружеский** - Встроенный почтовый ящик [`skill`](../../skills/cf-temp-mail-agent-mail/SKILL.md) для агентов AI
- **Мобильный администратор** - Клиент сообщества [CloudMail](https://github.com/Lur1N77777/CloudMail) для Android admin и управления почтовыми ящиками

<details>
<summary> Звездная история </summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary> Таблица содержимого </summary>

- [Cloudflare Temp Email Бесплатная временная почтовая служба](#cloudflare-temp-email---free-temporary-email-service)
  - [Документация по развертыванию - Быстрый старт](#deployment-documentation---quick-start)
  - [Live Demo](#live-demo)
  - [Основные характеристики](#core-features)
  - [Техническая архитектура](#technical-architecture)
  - [Изменить](#changelog)

</details>

## Документация по развертыванию - Быстрый старт

<p>
  <a href="https://temp-mail-docs.awsl.uk/ru/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-terminal"><img src="../assets/readme/buttons.svg#en-terminal" width="168" height="36" alt="Deploy with the CLI"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/ru/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-cloudflare"><img src="../assets/readme/buttons.svg#en-cloudflare" width="259" height="36" alt="Deploy with Cloudflare Dashboard"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/ru/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-github-actions"><img src="../assets/readme/buttons.svg#en-github-actions" width="217" height="36" alt="Deploy with GitHub Actions"></picture></a>
</p>

[Документация](https://temp-mail-docs.awsl.uk/ru/) | [Особенности путеводителя](https://temp-mail-docs.awsl.uk/ru/guide/features/overview)

## Live Demo

Попробуйте сейчас [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Входящие сообщения с образцом сообщения на английском языке](../../vitepress-docs/docs/public/screenshots/inbox-en.webp)

<details>
<summary> Сервисный мониторинг состояния </summary>

[Статус живого сервиса](https://uptime.aks.awsl.icu/status/temp-email)

| Услуги | Мониторинг |
| --- | --- |
| [откидной](https://temp-email-api.awsl.uk/) | [![Развернуть Backend Production](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![Статус доступности](https://uptime.aks.awsl.icu/api/badge/10/status) ![время](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![задержка](https://uptime.aks.awsl.icu/api/badge/10/ping) ![Среднее время отклика](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![Срок действия сертификата TLS](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![Время отклика](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Фронтен](https://mail.awsl.uk/)          | [![Развернуть Frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![Статус доступности](https://uptime.aks.awsl.icu/api/badge/12/status) ![время](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![задержка](https://uptime.aks.awsl.icu/api/badge/12/ping) ![Среднее время отклика](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![Срок действия сертификата TLS](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![Время отклика](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Основные характеристики

- **почта** — Читать, искать, пересылать и отправлять почту с вложениями. Используйте ИИ для извлечения кодов, обобщения или перевода сообщений.
- **Адреса и счета** Создавайте почтовые ящики на ваших доменах, защищайте их паролями и связывайте их с учетными записями. OAuth2 или вход в систему Passkey.
- **Администрирование** - Управление ролями, отправка разрешений, контроль спама и плановая уборка.
- **Интеграция** - Использование SMTP и IMAP, TelegramВеб-хуки, S3Совместимое хранилище или агент ИИ.
- Веб-интерфейс (6): английский, упрощенный китайский, японский, испанский, бразильский португальский и немецкий.
- Сообщения Worker API (2): английский и упрощенный китайский. Другие запрашиваемые языки возвращаются к английскому.

[Полный список функций](../features/FEATURES.md) · [Иллюстрированный путеводитель по особенностям](https://temp-mail-docs.awsl.uk/ru/guide/features/overview)

## Техническая архитектура

- **Web интерфейс** — Vue 3, Vite и TypeScript питают консоль входящих и админ Cloudflare PagesСтраницы Функции вперед API Просьбы к Worker.
- **Почта и API** — Cloudflare Email Routing Доставляет входящие сообщения в TypeScript WorkerВон тот. Worker обрабатывает операции почтового ящика, учетные записи пользователей и API администратора.
- **Хранение** — D1 Хранит почтовые и почтовые ящики. KV поддерживает настройки, такие как глобальные фильтры отправителей, и загрузки вложений могут использоваться S3- совместимое хранилище, такое как R2 когда конфигурируется.
- **Парсинг и почтовые клиенты** - Парсирует модуль Rust WebAssembly MIME Дополнительный прокси-сервер Python подключается к стандарту SMTP и IMAP Клиенты к Worker API.

[Архитектура системы, технологический стек и компоненты](../architecture/ARCHITECTURE.md)

## Изменить

Видишь? [КАНДЖЕЛОГ](../changelog/CHANGELOG.RU.md) для последних обновлений.
