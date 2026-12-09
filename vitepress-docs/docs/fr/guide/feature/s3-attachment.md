# Configurer les pièces jointes S3 {#configure-s3-attachments}

## Configuration {#configuration}

> [!NOTE]
> Si vous n'avez pas besoin de pièces jointes S3, vous pouvez sauter cette étape

Créez un seau R2 dans Cloudflare . Vous pouvez également utiliser d'autres services S3 (s'il vous plaît soumettre un problème si vous rencontrez des bogues).

Référence: [Configurer Cloudflare R2 cors](https://developers.cloudflare.com/r2/buckets/cors/#add-cors-policies-from-the-dashboard)

Référence: [Cloudflare R2 s3 jeton](https://developers.cloudflare.com/r2/api/s3/tokens/) pour créer un jeton, obtenir `ENDPOINT`, `Access Key ID` et `Secret Access Key`, exécutez ensuite les commandes suivantes pour les ajouter aux secrets

> [!NOTE]
> Vous pouvez également ajouter `secrets` dans l'interface de l'interface utilisateur du travailleur Cloudflare

```bash
cd worker
pnpm wrangler secret put S3_ENDPOINT
pnpm wrangler secret put S3_ACCESS_KEY_ID
pnpm wrangler secret put S3_SECRET_ACCESS_KEY
# Note: Replace bucket with your bucket name
pnpm wrangler secret put S3_BUCKET
```

## Utilisation {#usage}

Enregistrer la pièce jointe

![S3 Enregistrer](/feature/s3-save.png)

Télécharger la pièce jointe

![S3 télécharger](/public/feature/s3-download.png)
