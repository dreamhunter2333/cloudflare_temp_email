# 添付ファイルの S3 保存 {#configure-s3-attachments}

## 設定 {#configuration}

> [!NOTE]
> S3アタッチメントが不要な場合は、このステップを省略できます

CloudflareでR2バケットを作成します。他のS3サービスも利用可能です（バグが発生した場合は問題を報告してください）。

参照: [Cloudflare R2のCORS設定](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

参照：[Cloudflare R2 s3 token](https://developers.cloudflare.com/r2/api/s3/tokens/)を使用してトークンを作成し、`ENDPOINT`、`Access Key ID`、および`Secret Access Key`を取得した後、以下のコマンドを実行してこれらをシークレットに追加します。

> [!NOTE]
> CloudflareワーカーUIインターフェースにも`secrets`を追加することができます。

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# Note: Replace bucket with your bucket name
pnpm wrangler secret put S3_BUCKET
```

## 使用法 {#usage}

添付ファイルを保存する

![S3保存](/feature/s3-save.png)

添付ファイルをダウンロード

![S3ダウンロード](/public/feature/s3-download.png)
