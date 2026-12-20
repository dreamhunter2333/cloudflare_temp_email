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
  <a href="https://temp-mail-docs.awsl.uk/ru/guide/quick-start">Руководство по развёртыванию</a> ·
  <a href="https://mail.awsl.uk/">Попробовать демо</a> ·
  <a href="https://t.me/cloudflare_temp_email">Сообщество Telegram</a>
</p>

> Этот проект предназначен только для обучения и личного использования. Пожалуйста, не используйте его для какой-либо незаконной деятельности, иначе вы будете нести ответственность за последствия.

**Полнофункциональный временный почтовый сервис!**

- **Свой почтовый сервис** — Разверните сервис временной почты на своём домене с помощью Cloudflare Workers.
- **Отправка и получение писем** — Отправляйте и получайте письма с вложениями. Поддерживаются отправка по SMTP и получение по IMAP.
- **[Telegram-бот](https://temp-mail-docs.awsl.uk/ru/guide/feature/telegram)** — Управляйте адресами, читайте письма и получайте уведомления о новой почте прямо в Telegram.
- **Полностью бесплатно** - Построенный на CloudflareБесплатные услуги с нулевой стоимостью
- **Высокая производительность** — модуль WASM на Rust быстро разбирает электронные письма.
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

- [Cloudflare Temp Email - Бесплатный сервис временной электронной почты](#cloudflare-temp-email---бесплатный-сервис-временной-электронной-почты)
  - [Документация по развертыванию - Быстрый старт](#документация-по-развертыванию---быстрый-старт)
  - [Live Demo](#live-demo)
  - [Основные характеристики](#основные-характеристики)
  - [Техническая архитектура](#техническая-архитектура)
  - [Изменить](#изменить)

</details>

## Документация по развертыванию - Быстрый старт

### Развёртывание с помощью ИИ-агента

Скопируйте этот запрос в чат с ИИ-агентом:

```text
Помоги мне развернуть Cloudflare Temp Email по этому руководству: сначала перечисли, что нужно подготовить, а после развёртывания сообщи URL веб-интерфейса и API, а также результаты проверки.
https://temp-mail-docs.awsl.uk/ru/guide/quick-start
```

<p>
  <a href="https://temp-mail-docs.awsl.uk/ru/guide/cli/pre-requisite">Развернуть из командной строки</a> ·
  <a href="https://temp-mail-docs.awsl.uk/ru/guide/ui/d1">Развернуть через панель Cloudflare</a> ·
  <a href="https://temp-mail-docs.awsl.uk/ru/guide/actions/github-action">Развернуть через GitHub Actions</a>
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
- Веб-интерфейс и сообщения API Worker поддерживают 11 языков: английский, упрощённый китайский, традиционный китайский, японский, испанский, бразильский португальский, немецкий, арабский, французский, русский и итальянский.
- Если указан неподдерживаемый код языка, API Worker возвращает сообщения на английском.

[Полный список функций](../features/FEATURES.md) · [Иллюстрированный путеводитель по особенностям](https://temp-mail-docs.awsl.uk/ru/guide/features/overview)

## Техническая архитектура

- **Web интерфейс** — Vue 3, Vite и TypeScript питают консоль входящих и админ Cloudflare PagesСтраницы Функции вперед API Просьбы к Worker.
- **Почта и API** — Cloudflare Email Routing Доставляет входящие сообщения в TypeScript WorkerВон тот. Worker обрабатывает операции почтового ящика, учетные записи пользователей и API администратора.
- **Хранение** — D1 Хранит почтовые и почтовые ящики. KV поддерживает настройки, такие как глобальные фильтры отправителей, и загрузки вложений могут использоваться S3- совместимое хранилище, такое как R2 когда конфигурируется.
- **Парсинг и почтовые клиенты** - Парсирует модуль Rust WebAssembly MIME Дополнительный прокси-сервер Python подключается к стандарту SMTP и IMAP Клиенты к Worker API.

[Архитектура системы, технологический стек и компоненты](../architecture/ARCHITECTURE.md)

## Изменить

Видишь? [КАНДЖЕЛОГ](../changelog/CHANGELOG.RU.md) для последних обновлений.
