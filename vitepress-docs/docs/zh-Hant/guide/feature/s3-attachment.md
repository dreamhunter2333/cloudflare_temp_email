# 配置 S3 附件

## 配置

> [!NOTE]
> 如果不需要 S3 附件, 可跳過此步驟

在 Cloudflare 建立一個 R2 bucket, 你也可以使用其他的 S3 服務(如有 bug 請提 issue)

參考: [配置 Cloudflare R2 的 cors](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

參考 [Cloudflare R2  s3 toke](https://developers.cloudflare.com/r2/api/s3/tokens/) 建立 token, 拿到 `ENDPOINT`, `Access Key ID` 和 `Secret Access Key`，然後執行下面的命令新增到 secrets 中

> [!NOTE]
> 你也可以在 Cloudflare worker 的 UI 介面中新增 `secrets`

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# 请注意这里的 bucket 是你的 bucket 名称
pnpm wrangler secret put S3_BUCKET
```

## 使用

儲存附件

![S3 save](/feature/s3-save.png)

下載附件

![S3 download](/public/feature/s3-download.png)
