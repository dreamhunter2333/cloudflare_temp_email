# Frontend Cloudflare Pages {#cloudflare-pages-frontend}

Vous pouvez aussi essayer [l’interface Miuix à trois volets](../miuix_frontend) créée par la communauté.

> [! Avertissement] Avis
> Choisissez l'une des méthodes suivantes

Exécutez chaque méthode de déploiement de Pages à partir de la racine du dépôt.

## Déployer Worker avec des actifs de Frontend {#deploy-worker-with-frontend-assets}

Pour le Worker la méthode des actifs, commencer par la méthode complète [Worker guide de déploiement](./worker), y compris la construction de frontend optionnelle . Continuer par son étape de déploiement de la `worker` répertoire.

## Déploiement séparé de la façade et du moteur {#separate-frontend-and-backend-deployment}

> [!NOTE] ESP
> Pages sert la racine `index.html` pour les itinéraires non appariés tels que: `/admin` lorsqu'il n'y a pas d'actif ou de page personnalisée 404. `404.html` Désactive ce recul. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

Le premier déploiement vous invite à créer un projet. Pour la branche `production`, saisissez `production` .

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

Modifier le fichier `.env.prod`.

Changez `VITE_API_BASE` en `worker` `url` créé à l'étape précédente. N'ajoutez pas `/` à la fin.

Par exemple : `VITE_API_BASE=https://xxx.xxx.workers.dev`

Utilisez `VITE_DEFAULT_LANG` pour définir la langue par défaut de l’interface. Codes pris en charge : `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Si la valeur est absente ou non valide, la langue `zh` est utilisée.

Par exemple : `VITE_DEFAULT_LANG=en`

Voir [Variables frontales](/fr/guide/frontend-vars) pour d'autres réglages.

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

Après le déploiement, vous pouvez voir votre projet dans la console Cloudflare. Vous pouvez configurer un domaine personnalisé pour `pages`.

![page](/readme_assets/pages.png)

## Transférer les demandes par les fonctions de la page {#forward-backend-requests-through-page-functions}

La transmission des demandes des fonctions de la page au moteur de travail peut atteindre des temps de réponse plus rapides.

Le premier déploiement vous invite à créer un projet. Pour la branche `production`, saisissez `production` .

Dans `pages/wrangler.toml`, indiquez le nom du projet Pages cible dans `name` et le nom du Worker déployé dans `service` sous `[[services]]`.

Pour définir la langue par défaut, ajouter `VITE_DEFAULT_LANG=en` à `frontend/.env.pages.local`. Les demandes d'origine identique n'exigent pas `VITE_API_BASE`; voir [Variables frontales](/fr/guide/frontend-vars) pour d'autres réglages.

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
