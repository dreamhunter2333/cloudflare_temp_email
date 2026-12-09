# Conigure S3 Attachments {#configure-s3-attachments}

## الاتحاد {#configuration}

> [!NOTE]
> إذا كنت لا تحتاج إلى ملحقات S3، يمكنك تخطي هذه الخطوة

إنشاء دلو من طراز R2 في Cloudflare يمكنك أيضاً استخدام الخدمات الأخرى من طراز S3 (يرجى تقديم قضية إذا واجهت حشرات).

المرجع: [الثقة Cloudflare R2 القضبان](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

أنشئ [رمز S3 لخدمة Cloudflare R2](https://developers.cloudflare.com/r2/api/s3/tokens/) للحصول على `ENDPOINT` و`Access Key ID` و`Secret Access Key`، ثم أضفها إلى الأسرار باستخدام الأوامر الآتية.

> [!NOTE]
> يمكنك أن تضيف `secrets` في Cloudflare وصلة بينية للعاملين

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# Note: Replace bucket with your bucket name
pnpm wrangler secret put S3_BUCKET
```

## Usage {#usage}

صندوق الحجز

![S3 أنقذني](/feature/s3-save.png)

الشحنة

![S3 التحميل](/feature/s3-download.png)
