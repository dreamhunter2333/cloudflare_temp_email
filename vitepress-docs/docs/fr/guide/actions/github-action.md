# Déploiement via GitHub Actions {#deploy-via-github-actions}

::: warning Avis
Actuellement, il ne supporte que le déploiement de Worker et de Pages.
Si vous rencontrez des problèmes, veuillez les signaler via `GitHub Issues` . Merci.

Le domaine `worker.dev` est inaccessible en Chine, veuillez utiliser un domaine personnalisé
:::

## Étapes de déploiement {#deployment-steps}

### Dépôt de fourche et activer les actions {#fork-repository-and-enable-actions}

- Fourche ce dépôt sur GitHub
- Ouvrir la page `Actions` du dépôt
- Trouvez `Deploy Backend` et cliquez sur `enable workflow` pour activer `workflow`
- Si vous avez besoin d'un déploiement frontend et backend séparé qui parle directement à Worker, trouvez `Deploy Frontend` et cliquez sur `enable workflow` pour activer le `workflow`
- Si vous avez besoin du déploiement de Pages avec les fonctions de renvoi des requêtes de backend, trouvez `Deploy Frontend with page function` et cliquez sur `enable workflow` pour activer le `workflow`

### Configurer les secrets {#configure-secrets}

Ensuite, allez à la page du dépôt `Settings` -> `Secrets and variables` -> `Actions` -> `Repository secrets`, et ajouter ce qui suit: `secrets`:

- Commune `secrets`

   | Dénomination                    | Désignation des marchandises                                                                                                            |
   | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
   | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Numéro d'identification du compte [Documentation de référence](https://developers.cloudflare.com/workers/wrangler/ci-cd/#cloudflare-account-id) |
   | `CLOUDFLARE_API_TOKEN`  | Cloudflare API Jeton, [Documentation de référence](https://developers.cloudflare.com/workers/wrangler/ci-cd/#api-token)           |
   | `UPSTREAM_SYNC_TOKEN`  | (facultatif) Utilisé uniquement par `Upstream Sync`. Utilisez une PAT à grain fin scoped seulement à votre fourche avec `Contents: Read and write` et `Workflows: Read and write`; par défaut à `GITHUB_TOKEN` quand vous n'êtes pas réglé. [configuration de mise à jour automatique](./auto-update.md) |

- Moteur Worker `secrets`

   | Dénomination                           | Désignation des marchandises                                                                                                                                    |
   | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
   | `BACKEND_TOML`                 | Fichier de configuration du serveur, [Voir ici](/fr/guide/cli/worker.html#modify-wrangler-toml-configuration-file)                                      |
   | `DEBUG_MODE`                   | (Facultatif) Indique s'il faut activer le mode de débogage, défini à `true` pour activer. Par défaut, les journaux de déploiement des travailleurs ne sont pas affichés sur la page GitHub Actions, ce qui permet de les afficher. |
   | `BACKEND_USE_MAIL_WASM_PARSER` | (facultatif) Indique s'il faut utiliser WASM pour analyser les courriels, défini à `true` pour activer. Pour les caractéristiques, se référer à [Configurer Worker à utiliser WASM Analyseur de courriels](/fr/guide/feature/mail_parser_wasm_worker) |
   | `USE_WORKER_ASSETS`            | (Facultatif) Déployer Worker avec des actifs frontend, réglé sur `true` pour activer                                                                         |

Le workflow de backend permet `BACKEND_USE_MAIL_WASM_PARSER` et `USE_WORKER_ASSETS` chaque fois que le secret correspondant n'est pas vide. Pour désactiver une option, supprimer son secret ou le laisser vide.

- Pages frontend `secrets`

   > [! Avertissement] Avis
   > Si vous choisissez de déployer Worker avec des actifs frontend, ces `secrets` ne sont pas requis

   | Dénomination               | Désignation des marchandises                                                                                                                                                                      |
   | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `FRONTEND_ENV`     | Fichier de configuration Frontend utilisé par le `Deploy Frontend` Copier le contenu de `frontend/.env.example` et le modifier selon [Variables frontales](/fr/guide/frontend-vars) |
   | `FRONTEND_NAME`    | Le nom du projet que vous avez créé Cloudflare Pages, peut être créé via [Prestations de chômage](https://temp-mail-docs.awsl.uk/en/guide/ui/pages.html) ou [Ligne de commande](https://temp-mail-docs.awsl.uk/en/guide/cli/pages.html) |
   | `FRONTEND_BRANCH`  | (Facultatif) Branche pour le déploiement de pages, peut être laissé non configuré, par défaut à `production`                                                                                      |
   | `PAGE_TOML`        | (Facultatif) Utilisé uniquement par le workflow `Deploy Frontend with page function`. Requis lors de l'utilisation des fonctions de page pour faire suivre les requêtes de backend. Veuillez copier le contenu de `pages/wrangler.toml` et modifier le champ `service` en fonction de la situation réelle. Ce workflow construit la frontend en mode Pages et utilise des requêtes d'origine identique, de sorte qu'il ne lit pas `FRONTEND_ENV` |
   | `TG_FRONTEND_NAME` | (Facultatif) Le nom du projet que vous avez créé dans Cloudflare Pages , même que `FRONTEND_NAME` . Remplissez cette case si vous avez besoin de la fonctionnalité Telegram Mini App                                  |

Pour `PAGE_TOML`, fixer le niveau supérieur `name` à votre Cloudflare Pages nom du projet et `service` à votre Worker nom.

### Déploiement {#deploy}

- Ouvrir la page `Actions` du dépôt
- Trouvez `Deploy Backend` et cliquez sur `Run workflow` pour sélectionner une branche et déployer manuellement
- Si vous avez besoin d'un déploiement frontend et backend séparé qui parle directement à Worker, trouvez `Deploy Frontend` et cliquez sur `Run workflow` pour sélectionner une branche et déployer manuellement
- Si vous avez besoin du déploiement de Pages avec les fonctions de renvoi des requêtes backend, trouvez `Deploy Frontend with page function` et cliquez sur `Run workflow` pour le déployer manuellement

Avant de tester le courrier entrant, configurer l'acheminement des courriels et diriger la règle de capture vers le déploiement Worker. [Routage du courrier électronique](../email-routing)

### Mise à jour automatique avec les fonctions de renvoi de page {#auto-update-with-page-functions-forwarding}

Si vous souhaitez utiliser `Upstream Sync` pour des mises à jour automatiques et que Pages envoie des requêtes de backend via les fonctions de page, utilisez le workflow `Deploy Frontend with page function` au lieu de `Deploy Frontend` .

- Activer `Upstream Sync` , `Deploy Backend` et `Deploy Frontend with page function`
- Configurer le secret du dépôt `PAGE_TOML` en copieant le contenu de `pages/wrangler.toml`
- Changez le champ `service` dans `PAGE_TOML` en votre nom de moteur Worker
- Ce workflow exécute `pnpm build:pages` , utilise des requêtes frontend d'origine identique et ne lit pas `FRONTEND_ENV`
- Après chaque `Upstream Sync` terminé , `Deploy Frontend with page function` déploie automatiquement le frontend lorsque `PAGE_TOML` est configuré

## Comment configurer la mise à jour automatique {#how-to-configure-auto-update}

1. Ouvrez la page `Actions` du dépôt, trouvez `Upstream Sync` , et cliquez sur `enable workflow` pour activer `workflow`
2. Si `Upstream Sync` échoue, allez à la page d'accueil du dépôt et cliquez sur `Sync` pour synchroniser manuellement

(facultatif) Configuration `UPSTREAM_SYNC_TOKEN` pour synchroniser automatiquement les changements de flux de travail; sinon, le jeton par défaut est toujours utilisé. Voir [configuration de mise à jour automatique](./auto-update.md) pour les autorisations requises et les étapes de configuration.
