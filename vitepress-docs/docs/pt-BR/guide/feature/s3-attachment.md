# Salvar anexos no S3 {#configure-s3-attachments}

## Configuração {#configuration}

> [!NOTE]
> Se você não precisar de anexos S3, pode pular esta etapa

Crie um bucket R2 no Cloudflare. Você também pode usar outros serviços S3 (por favor, envie um problema se encontrar bugs).

Referência: [Configurar CORS do Cloudflare R2](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

Referência: [Cloudflare R2 s3 token](https://developers.cloudflare.com/r2/api/s3/tokens/) para criar um token, obter `ENDPOINT`, `Access Key ID` e `Secret Access Key`, e então executar os seguintes comandos para adicioná-los aos segredos

> [!NOTE]
> Você também pode adicionar `secrets` na interface de UI do worker Cloudflare.

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# Note: Replace bucket with your bucket name
pnpm wrangler secret put S3_BUCKET
```

## Uso {#usage}

Salvar anexo

![Salvar no S3](/feature/s3-save.png)

Descarregar anexo

![Descarga S3](/public/feature/s3-download.png)
