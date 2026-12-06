# Anhänge in S3 speichern {#configure-s3-attachments}

## Konfiguration {#configuration}

> [!NOTE]
> Falls Sie keine S3-Anhänge benötigen, können Sie diesen Schritt überspringen.

Erstellen Sie einen R2-Bucket in Cloudflare. Sie können auch andere S3-Dienste verwenden (bitte senden Sie eine Anfrage, falls Sie Fehler erleben).

Referenz: [Cloudflare R2 CORS konfigurieren](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

Referenz: [Cloudflare R2 s3 Token](https://developers.cloudflare.com/r2/api/s3/tokens/), um einen Token zu erstellen, `ENDPOINT`, `Access Key ID` und `Secret Access Key` zu erhalten, anschließend die folgenden Befehle ausführen, um sie in die Geheimnisse einzufügen.

> [!NOTE]
> Sie können auch `secrets` in der Cloudflare-Worker-UI-Interface hinzufügen

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# Note: Replace bucket with your bucket name
pnpm wrangler secret put S3_BUCKET
```

## Verwendung {#usage}

Anhang speichern

![S3-Speicherung](/feature/s3-save.png)

Anhang herunterladen

![S3 Download](/public/feature/s3-download.png)
