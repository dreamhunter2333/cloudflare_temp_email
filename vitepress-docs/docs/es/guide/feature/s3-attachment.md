# Guardar adjuntos en S3 {#configure-s3-attachments}

## Configuración {#configuration}

> [!NOTE]
> Si no necesita archivos adjuntos S3, puede saltarse este paso.

Crea un bucket R2 en Cloudflare. También puedes utilizar otros servicios S3 (por favor, envía un issue si encuentras errores).

Referencia: [Configurar cors de Cloudflare R2](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

Referencia: [Cloudflare R2 s3 token](https://developers.cloudflare.com/r2/api/s3/tokens/) para crear un token, obtener `ENDPOINT`, `Access Key ID` y `Secret Access Key`, luego ejecutar los siguientes comandos para agregarlos a los secretos.

> [!NOTE]
> También puede agregar `secrets` en la interfaz de usuario del worker de Cloudflare.

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# Note: Replace bucket with your bucket name
pnpm wrangler secret put S3_BUCKET
```

## Uso {#usage}

Guarda el archivo adjunto

![Guardar en S3](/feature/s3-save.png)

Descargar archivo adjunto

![Descarga S3](/public/feature/s3-download.png)
