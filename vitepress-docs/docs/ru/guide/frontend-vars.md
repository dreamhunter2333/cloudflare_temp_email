# Переменные Frontend {#frontend-variables}

Конфигурация интерфейса является общедоступной в браузере.Не ставьте в эти значения пароли, ключи API или другие секреты.

## Методы конфигурирования {#configuration-methods}

### ЭНВ {#env}

Для CLI Развертывание, добавляя переменные к `frontend/.env.prod`Для Worker Развертывание активов или функций страниц, использование `frontend/.env.pages.local`Для этого GitHub Actions `Deploy Frontend` Рабочий процесс, поместите то же самое содержание в `FRONTEND_ENV` Секрет хранилища. `Deploy Frontend with page function` Рабочий процесс не читает этот секрет.

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

Видишь? [CLI Развертывание](/ru/guide/cli/pages) и [GitHub Actions Развертывание](/ru/guide/actions/github-action) для полных шагов.

### index.html {#index-html}

При использовании предварительно построенного интерфейса ZIP редактируйте `app-config` в `index.html`. Названия полей не используют префикс `VITE_`:

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

Поля, установленные `app-config` Переопределить значения сборки ENV. Опущенные поля или недостающие `app-config` ENV build values - продолжать использовать значения ENV. [Ручное развертывание ZIP](/ru/guide/ui/pages) для полных шагов.

## Переменная ссылка {#variable-reference}

`VITE_API_BASE` требуется только тогда, когда интерфейс и бэкэнд развернуты отдельно, и браузер должен запросить домен Worker напрямую. Оставьте его пустым для развертываний того же происхождения, таких как Worker Активы или Функции страницы.

| Переменная ENV | `app-config` поле | Требуемый | Тип | по умолчанию | Описание |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | Зависит от развертывания | Текст | пустой | Корневой URL-адрес Backend API, начинающийся с `https://` и не сопровождающийся `/`; пустое значение использует тот же источник API |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | Нет. | Текст | `zh` | Язык по умолчанию: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | Нет. | Текст | пустой | Cloudflare Web Analytics Token |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | Нет. | булевый | `false` | Чтобы позволить Telegram Mini App; см. [Telegram конфигурация](/ru/guide/feature/telegram) |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | Нет. | Текст | пустой | Идентификатор клиента Google AdSense см. [Конфигурация Google Ads](/ru/guide/feature/google-ads) |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | Нет. | Текст | пустой | Идентификатор Google AdSense; см. [Конфигурация Google Ads](/ru/guide/feature/google-ads) |
