# Cloudflare Pages Frontend {#cloudflare-pages-frontend}

Также можно попробовать [трёхпанельный интерфейс Miuix](../miuix_frontend), созданный сообществом.

> [Предупреждение] Уведомление
> Выберите один из следующих методов

Запустите любой метод развертывания страниц из корня хранилища.

## Развертывание Worker с помощью Frontend Assets {#deploy-worker-with-frontend-assets}

Для Worker Метод актива, начните с полного [Worker Руководство по развертыванию](./worker), включая опциональную сборку интерфейса.Продолжить этап развертывания от `worker` Директория.

## Отдельное развертывание Frontend и Backend {#separate-frontend-and-backend-deployment}

> [!NOTE] СПА
> Страницы служат корню `index.html` Непревзойденные маршруты, такие как `/admin` когда нет соответствующего актива или пользовательской страницы 404. `404.html` Отключает этот запасной вариант. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

Первое развертывание подскажет вам создать проект. Для филиала `production` введите `production`.

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

Измените файл `.env.prod`.

Измените `VITE_API_BASE` на `worker` `url`, созданный на предыдущем этапе. Не добавляйте `/` в конце.

Например: `VITE_API_BASE=https://xxx.xxx.workers.dev`

Задайте язык интерфейса по умолчанию через `VITE_DEFAULT_LANG`. Поддерживаемые коды: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Если настройка отсутствует или неверна, используется `zh`.

Например: `VITE_DEFAULT_LANG=en`

Видишь? [Переменные Frontend](/ru/guide/frontend-vars) для других настроек.

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

После развертывания можно увидеть свой проект в консоли Cloudflare. Можно настроить пользовательский домен для `pages`.

![страницы](/readme_assets/pages.png)

## Форвардные запросы через функции страниц {#forward-backend-requests-through-page-functions}

Переадресация запросов от функций страницы к бэкэнду рабочего может обеспечить более быстрое время отклика.

Первое развертывание подскажет вам создать проект. Для филиала `production` введите `production`.

В `pages/wrangler.toml` укажите имя целевого проекта Pages в `name` и имя развёрнутого Worker в `service` в секции `[[services]]`.

Чтобы установить язык по умолчанию, добавьте `VITE_DEFAULT_LANG=en` то `frontend/.env.pages.local`Запросы одного и того же происхождения не требуют `VITE_API_BASE`; см. [Переменные Frontend](/ru/guide/frontend-vars) для других настроек.

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
