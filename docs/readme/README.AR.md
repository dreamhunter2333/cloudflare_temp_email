<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email — خدمة بريد مؤقت مجانية

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/ar/" target="_blank">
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
  <strong>العربية</strong> |
  <a href="README.ZH-HANT.md">繁體中文</a> |
  <a href="README.FR.md">Français</a> |
  <a href="README.RU.md">Русский</a> |
  <a href="README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/ar/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-guide"><img src="../assets/readme/buttons.svg#en-guide" width="162" height="36" alt="Deployment guide"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-demo"><img src="../assets/readme/buttons.svg#en-demo" width="112" height="36" alt="Live demo"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-telegram"><img src="../assets/readme/buttons.svg#en-telegram" width="176" height="36" alt="Telegram community"></picture></a>
</p>

> هذا المشروع للتعلم والاستخدام الشخصي فقط، يرجى عدم استخدامه لأي أنشطة غير قانونية، أو ستكون مسؤولاً عن العواقب.

**خدمة بريدية مؤقتة مصممة بالكامل!**

- **الحرية الكاملة** - البناء على Cloudflareخدمات مجانية بدون تكلفة
- **الأداء العالي** -روست WASM البريد الإلكتروني: parsing for extremely fast response
- **Modern UI** - التصميم المستجيب بدعم متعدد اللغات والتشغيل السهل
- **كلمة السر** - دعم وضع كلمات مرور فردية للعناوين البريدية لتعزيز الأمن
- **وكيل ودية** -بناء صندوق بريد [`skill`](../../skills/cf-temp-mail-agent-mail/SKILL.md) من أجل عملاء منظمة العفو الدولية
- **إعلان متنقل** - زبون مجتمعي [CloudMail](https://github.com/Lur1N77777/CloudMail) إدارة إدمان وصناديق البريد في أندرويد

<details>
<summary> Star History </summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary> Table of Contents </summary>

- [Cloudflare Temp Email - خدمات البريد الإلكتروني المؤقت المجاني](#cloudflare-temp-email---free-temporary-email-service)
  - [وثائق النشر - البداية السريعة](#deployment-documentation---quick-start)
  - [Live Demo](#live-demo)
  - [المعالم الأساسية](#core-features)
  - [الهيكل التقني](#technical-architecture)
  - [التغيير](#changelog)

</details>

## وثائق النشر - البداية السريعة

<p>
  <a href="https://temp-mail-docs.awsl.uk/ar/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-terminal"><img src="../assets/readme/buttons.svg#en-terminal" width="168" height="36" alt="Deploy with the CLI"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/ar/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-cloudflare"><img src="../assets/readme/buttons.svg#en-cloudflare" width="259" height="36" alt="Deploy with Cloudflare Dashboard"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/ar/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-github-actions"><img src="../assets/readme/buttons.svg#en-github-actions" width="217" height="36" alt="Deploy with GitHub Actions"></picture></a>
</p>

[الوثائق](https://temp-mail-docs.awsl.uk/ar/) | [دليل الرسوم](https://temp-mail-docs.awsl.uk/ar/guide/features/overview)

## Live Demo

جربه الآن [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Inbox with a sample message in English](../../vitepress-docs/docs/public/screenshots/inbox-en.webp)

<details>
<summary> دائرة رصد حالة </summary>

[الخدمة الحية](https://uptime.aks.awsl.icu/status/temp-email)

| الخدمات | الرصد |
| --- | --- |
| [الخلفية](https://temp-email-api.awsl.uk/) | [![Deploy Backend Production](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![حالة التوافر](https://uptime.aks.awsl.icu/api/badge/10/status) ![العمل الإضافي](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![معدل الطوارئ](https://uptime.aks.awsl.icu/api/badge/10/ping) ![متوسط وقت الاستجابة](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![تاريخ انتهاء صلاحية شهادة TLS](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![وقت الاستجابة](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [الجبهة](https://mail.awsl.uk/)          | [![Deploy Frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![حالة التوافر](https://uptime.aks.awsl.icu/api/badge/12/status) ![العمل الإضافي](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![معدل الطوارئ](https://uptime.aks.awsl.icu/api/badge/12/ping) ![متوسط وقت الاستجابة](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![تاريخ انتهاء صلاحية شهادة TLS](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![وقت الاستجابة](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## المعالم الأساسية

- **البريد** - القراءة والبحث والإرسال بالبريد مع الملحقات، استخدام أجهزة الاستخبارات المالية لاستخراج الرموز أو تلخيص الرسائل أو ترجمتها.
- **العناوين والحسابات** - إنشاء صناديق بريدية على نطاقاتكم، حمايتهم بكلمات السر، وربطهم بالحسابات OAuth2 أو علامة المرور.
- **الإدارة** - أدوار الإدارة، وإرسال التصاريح، ومراقبة الحزم، والتنظيف المقرر.
- **التكامل** - الاستخدام SMTP و IMAP, Telegramعلى شبكة الإنترنت S3-مخزن متوافق أو عميل في شركة "آي آي"
- الوصلة البينية (6): الإنكليزية، الصينية المبسطة، اليابانية، الإسبانية، البرازيلية، البرتغالية والألمانية.
- رسائل Worker API (2): الإنكليزية والصينية المبسطة، وترجع لغات أخرى مطلوبة إلى الإنكليزية.

[قائمة الملامح الكاملة](../features/FEATURES.md) · [دليل الملامح المحسّنة](https://temp-mail-docs.awsl.uk/ar/guide/features/overview)

## الهيكل التقني

- **الوصلة الشبكية** - Vue 3, Vite and TypeScript power the inbox and admin console on Cloudflare Pagesالوظائف المقبلة API الطلبات المقدمة إلى Worker.
- **البريد API** — Cloudflare Email Routing رسائل واردة إلى النوع المشترى Worker- Worker ويتعامل مع عمليات صندوق البريد، وحسابات المستخدمين، ومؤشرات الاستخدام.
- **التخزين** — D1 يخزن البريد وسجلات صندوق البريد KV (ب) الحاويات مثل مرشحات المرسلات العالمية، ويمكن أن تستخدم حمولات الملحقات S3- التخزين المتوائم مثل R2 عندما تم تشكيلها
- **عملاء المراسلة والبريد** - حزمات وحدة نموذجية على شبكة الإنترنت فيرست MIME رسائل، عميلة (بيثون) اختيارية تربط المعيار SMTP و IMAP عملاء إلى Worker API.

[هيكل النظام، وحزمة التكنولوجيا، والعناصر](../architecture/ARCHITECTURE.md)

## التغيير

انظر [التغيير](../changelog/CHANGELOG.AR.md) لأحدث المستجدات
