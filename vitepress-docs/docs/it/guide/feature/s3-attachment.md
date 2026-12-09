# Configurare gli allegati S3 {#configure-s3-attachments}

## Configurazione {#configuration}

> [!NOTE]
> Se non hai bisogno di attacchi S3, puoi saltare questo passaggio

Creare un secchio R2 in Cloudflare . Puoi anche utilizzare altri servizi S3 (si prega di inviare un problema se si verificano bug).

Riferimento: [Configurazione Cloudflare R2 Cors](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

Riferimento: [Cloudflare R2 s3 token](https://developers.cloudflare.com/r2/api/s3/tokens/) per creare un token, ottenere `ENDPOINT`, `Access Key ID` e `Secret Access Key`, quindi eseguire i seguenti comandi per aggiungerli ai segreti

> [!NOTE]
> È inoltre possibile aggiungere `secrets` nell'interfaccia UI del lavoratore Cloudflare

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# Note: Replace bucket with your bucket name
pnpm wrangler secret put S3_BUCKET
```

## Utilizzo {#usage}

Salvare l'allegato

![S3 salvare](/feature/s3-save.png)

Scarica l'allegato

![S3 download download](/public/feature/s3-download.png)
