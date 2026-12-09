# Настройка S3 Attachments {#configure-s3-attachments}

## конфигурация {#configuration}

> [!NOTE]
> Если вам не нужны вложения S3, вы можете пропустить этот шаг.

Создайте ведро R2 в Cloudflare. Вы также можете использовать другие службы S3 (пожалуйста, отправьте запрос, если вы столкнулись с ошибками).

Ссылка: [конфигурировать Cloudflare R2 корс](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

Ссылка: [Cloudflare R2 s3 токен](https://developers.cloudflare.com/r2/api/s3/tokens/) Чтобы создать токен, получить `ENDPOINT`, `Access Key ID` и `Secret Access Key`Затем выполните следующие команды, чтобы добавить их в секреты.

> [!NOTE]
> Вы также можете добавить `secrets` в интерфейс рабочего интерфейса Cloudflare.

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# Note: Replace bucket with your bucket name
pnpm wrangler secret put S3_BUCKET
```

## использование {#usage}

Сохранить привязанность

![S3 экономить](/feature/s3-save.png)

Скачать приложение

![S3 скачать](/public/feature/s3-download.png)
