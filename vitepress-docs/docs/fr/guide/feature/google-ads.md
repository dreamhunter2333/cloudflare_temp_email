# Ajout de Google Ads à votre site Web {#adding-google-ads-to-your-website}

Google Ads utilise les deux variables suivantes. Voir [Google AdSense](https://www.google.com/adsense/start/) pour les valeurs:

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

Les annonces ne sont pas chargées lorsque l'une ou l'autre variable est vide. Voir [Variables frontales](/fr/guide/frontend-vars) pour leurs types et par défaut.

## Déploiement CLI {#cli-deployment}

Ajouter les deux variables à `frontend/.env.prod` , puis reconstruire et déployer:

```bash
pnpm build --emptyOutDir
# For first deployment, you'll be prompted to create a project, fill in production for the production branch
pnpm run deploy
```

Voir [CLI Déploiement de front](/fr/guide/cli/pages) pour les étapes complètes.

## Déploiement GitHub Actions {#github-actions-deployment}

Ajoutez les deux variables au secret `FRONTEND_ENV` existant, puis exécutez à nouveau le workflow `Deploy Frontend`.

Voir [GitHub Actions Déploiement](/fr/guide/actions/github-action) pour les étapes complètes.

## Déploiement manuel ZIP {#manual-zip-deployment}

Modifier `app-config` dans `index.html` de l'archive et utiliser les noms de champs sans le préfixe `VITE_` :

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

Voir [Déploiement manuel ZIP](/fr/guide/ui/pages) pour les étapes complètes.
