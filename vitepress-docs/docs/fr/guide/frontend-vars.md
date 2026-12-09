# Variables frontales {#frontend-variables}

La configuration Frontend est publique dans le navigateur. Ne mettez pas de mots de passe, touches API, ou d'autres secrets dans ces valeurs.

## Méthodes de configuration {#configuration-methods}

### ENV {#env}

Pour CLI déploiement, ajouter les variables à `frontend/.env.prod`. Pour Worker Déploiement, utilisation de l'actif ou de la page `frontend/.env.pages.local`. Pour le GitHub Actions `Deploy Frontend` flux de travail, mettre le même contenu dans le `FRONTEND_ENV` secret de dépôt. `Deploy Frontend with page function` flux de travail ne lit pas ce secret.

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

Voir [CLI Déploiement](/fr/guide/cli/pages) et [GitHub Actions Déploiement](/fr/guide/actions/github-action) pour les étapes complètes.

### de l'information sur les droits de propriété intellectuelle {#index-html}

Lors de l'utilisation d'un frontend ZIP préconstruit, éditer `app-config` dans `index.html` . Les noms de champs n'utilisent pas le préfixe `VITE_` :

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

Champs installés `app-config` remplacer les valeurs de construction ENV. Champs oubliés, ou un manquant `app-config` balise, continuer à utiliser les valeurs de construction ENV. Voir [Déploiement manuel ZIP](/fr/guide/ui/pages) pour les étapes complètes.

## Référence variable {#variable-reference}

Aucune variable frontend n'est requise pour chaque méthode de déploiement. `VITE_API_BASE` n'est nécessaire que lorsque le frontend et le backend sont déployés séparément et que le navigateur doit demander directement le domaine Worker. Laissez-le vide pour des déploiements d'origine identique tels que Worker Actifs ou fonctions de page.

| Variable ENV | Champ `app-config` | Requis | Type | Par défaut | Désignation des marchandises |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | Dépend du déploiement | Texte | Vide | Backend URL racine API commençant par `https://` et sans une trace `/` ; une valeur vide utilise la même origine API |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | Non | Texte | `zh` | Langue par défaut : `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | Non | Texte | Vide | Jeton d'analyse Web Cloudflare |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | Non | Booléen | `false` | Indique s'il faut activer Telegram Mini App; voir [Telegram Configuration](/fr/guide/feature/telegram) |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | Non | Texte | Vide | ID client Google AdSense; voir [Configuration des annonces Google](/fr/guide/feature/google-ads) |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | Non | Texte | Vide | ID de fente Google AdSense; voir [Configuration des annonces Google](/fr/guide/feature/google-ads) |
