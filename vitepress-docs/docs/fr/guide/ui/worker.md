# Moteur Cloudflare Workers {#cloudflare-workers-backend}

> [! Avertissement] Remarque
> Le domaine `worker.dev` n'est pas accessible en Chine, veuillez utiliser un domaine personnalisé.

1. Cliquez sur `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![créer un travailleur](/ui_install/worker_home.png)

2. Sélectionnez `Worker` , cliquez sur `Create Worker` , modifiez le nom et puis cliquez sur `Deploy`

    ![travailleur1](/ui_install/worker-1.png)
    ![travailleur2](/ui_install/worker-2.png)

3. Retournez à `Workers & Pages` , trouvez le Worker que vous venez de créer, cliquez sur `Settings` -> `Runtime` , et vérifiez sa date de compatibilité.

    ![temps de travail](/ui_install/worker-runtime.png)

    > [!NOTE]
    > Pour une date de compatibilité `2026-08-04` ou plus tard, Cloudflare permet Node.js compatibilité par défaut, donc vous n'avez pas besoin d'ajouter `nodejs_compat` manuellement. Si une Worker utilise une date de compatibilité antérieure, met à jour la date après l'essai ou continue d'ajouter `nodejs_compat` manuellement. Les configurations existantes n'ont pas besoin de supprimer le drapeau.
    >
    > Avec une date de compatibilité antérieure et aucun drapeau, les erreurs courantes incluent `No such module "path"` et `No such module "node:stream"`, et la façade peut seulement montrer `Network Error`Voir [Cloudflare Node.js compatibilité](https://developers.cloudflare.com/workers/runtime-apis/nodejs/).

4. Télécharger [worker.js](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker.js)

5. Retournez à `Overview` , trouvez le travailleur que vous venez de créer, cliquez sur `Edit Code` , supprimez le fichier original, téléchargez `worker.js` , et cliquez sur `Deploy`

    > [!NOTE]
    > Pour télécharger, cliquez d'abord sur Explorer dans le menu de gauche,
    > puis faites un clic droit dans la fenêtre de la liste des fichiers et trouvez `Upload` dans le menu contextuel,
    > S'il vous plaît se référer aux captures d'écran ci-dessous. Ne créez pas manuellement un chemin tel que `\worker.js` dans l'éditeur. Si l'enregistrement échoue avec `No file system handle registered (\worker.js)` , retournez à la liste de fichiers Explorer, faites un clic droit sur le téléchargement de la racine `worker.js` , puis cliquez sur `Deploy` .
    >
    > Référence: [numéros156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![travailleur3](/ui_install/worker-3.png)

    ![main-d'œuvre en charge](/ui_install/worker-upload.png)

6. Cliquez sur `Settings` -> `Variables and Secrets` , ajoutez des variables comme indiqué dans l'image

    ![travailleur-var](/ui_install/worker-var.png)

    > [!NOTE] Remarque
    > Pour plus de configuration variable, voir [Worker Documentation sur les variables](/fr/guide/worker-vars)
    >
    > Notez que les guillemets externes ne sont pas nécessaires pour les variables de format de chaîne
    >
    > Pour `USER_ROLES` , veuillez configurer dans ce format : `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`

    Liste des variables recommandées

    | Nom de la variable              | Type        | Désignation des marchandises                                                            | Exemple                              |
    | -------------------------- | ----------- | ---------------------------------------------------------------------- | ------------------------------------ |
    | `PREFIX`                   | Texte        | Préfixe par défaut pour les nouveaux noms de courriel, peut être omis si aucun préfixe n'est nécessaire | `tmp`                                |
    | `DOMAINS`                  | JSON        | Tous les domaines pour l'email temporaire, prend en charge plusieurs domaines             | `["awsl.uk", "dreamhunter2333.xyz"]` |
    | `JWT_SECRET`               | Texte/Secret | Secret pour générer JWT , JWT est utilisé pour la connexion et l'authentification    | `xxx`                                |
    | `ADMIN_PASSWORDS`          | JSON        | Mot de passe de console Admin, accès de console non autorisé si non configuré   | `["123", "456"]`                     |
    | `ENABLE_USER_CREATE_EMAIL` | Texte/ JSON   | Indique s'il faut autoriser les utilisateurs à créer des courriels, non autorisés si non configurés | `true`                               |
    | `ENABLE_USER_DELETE_EMAIL` | Texte/ JSON   | Indique s'il faut permettre aux utilisateurs de supprimer des courriels, non autorisés si non configurés | `true`                               |

    Générez un `JWT_SECRET` aléatoire avec `openssl rand -hex 32` . Utilisez votre propre `ADMIN_PASSWORDS` si vous activez l'accès par mot de passe admin.

7. Cliquez sur `Settings` -> `Bindings`, cliquez `Add Binding`, saisissez le nom comme indiqué, sélectionnez le D1 base de données que vous venez de créer, et cliquez sur `Add Binding`

    > [!NOTE] Important
    > Notez que le nom de la liaison pour `D1 Database` ici doit être `DB` en majuscules. Si la liaison est nommée `db`, `DATABASE`, ou autre chose, `/open_api/settings` et `/admin/*` échouera; les symptômes frontaux communs sont les `map` erreur d'initialisation ou `Network Error`.

    ![les organes de fixation des travailleurs;](/ui_install/worker-bindings.png)

    ![travailleur-d1-1](/ui_install/worker-d1-1.png)

    ![travailleur-d1-2](/ui_install/worker-d1-2.png)

8. Cliquez sur `Settings` -> `Triggers` , ici vous pouvez ajouter votre propre domaine, ou vous pouvez utiliser le domaine `*.workers.dev` généré automatiquement. Enregistrez ce domaine, comme il sera nécessaire lors du déploiement de la façade plus tard.

    > [!NOTE]
    > Ouvrez le `worker` `url` , s'il affiche `OK` , le déploiement est réussi
    >
    > Ouvrir `/health_check` , si elle affiche `OK` , le déploiement est réussi
    >
    > Ouvrez `/open_api/settings` ; si elle retourne JSON , le paramètre de paramètres public requis par le frontend fonctionne. Vérifiez ceci avant de déployer Pages.

    ![travailleur3](/ui_install/worker-3.png)

9. Si vous voulez activer la fonction d'enregistrement de l'utilisateur et que vous devez envoyer une vérification par e-mail, vous devez créer un cache `KV`. Vous pouvez sauter cette étape si vous n'en avez pas besoin.

    > [!NOTE] Important
    > Si vous voulez activer la fonction d'enregistrement de l'utilisateur et que vous devez envoyer une vérification par e-mail, vous devez créer un cache `KV`. Vous pouvez sauter cette étape si vous n'en avez pas besoin.
    >
    > Notez que le nom de liaison pour `KV` ici doit être `KV`

    Cliquez sur `Storage & Databases` -> `KV` -> `Create Namespace` , comme indiqué dans l'image, cliquez sur `Create Namespace`

    ![travailleur kv](/ui_install/worker-kv.png)

    ![travailleur-kv-0](/ui_install/worker-kv-0.png)

    Puis cliquez sur `Settings` -> `Bindings`, cliquez `Add Binding`, saisissez le nom comme indiqué, sélectionnez le KV vous venez de créer, et cliquez sur `Add Binding`

    ![les organes de fixation des travailleurs;](/ui_install/worker-bindings.png)

    ![travailleur-kv-1](/ui_install/worker-kv-1.png)

    ![travailleur-kv-2](/ui_install/worker-kv-2.png)

10. Configuration Telegram Bot

    > [!NOTE]
    > Si vous n'avez pas besoin de Telegram Bot , vous pouvez sauter cette étape

    Veuillez d'abord créer un Telegram Bot, puis obtenir le `token`, ajouter `token` à `Variables and Secrets`, nom de la variable: `TELEGRAM_BOT_TOKEN`

11. Si vous voulez utiliser la tâche programmée pour nettoyer les courriels dans la page d'administration, vous devez ajouter une tâche programmée dans `Settings` -> `Trigger Events` -> `Cron Triggers` .

    > [!NOTE]
    > Sélectionnez l'expression `cron`, entrez `0 0 * * *` (cette expression signifie courir quotidiennement à minuit), cliquez sur `Add` pour l'ajouter. Veuillez ajuster cette expression en fonction de vos besoins.
    >
    > Il ne suffit pas d'activer le nettoyage automatique dans la page d'administration. Vous devez ajouter un Cron Trigger de sorte que l'événement Worker `scheduled` fonctionne réellement. Lorsque D1 atteint sa limite de taille, écrit un échec avec `D1_ERROR: Exceeded maximum DB size` , de nouveaux mails ne peuvent pas être stockés, et le symptôme est "le mails cesse soudainement d'arriver; la suppression de quelques mails le fait fonctionner à nouveau".

Avant de tester le courrier entrant, configurer l'acheminement des courriels et diriger la règle de capture vers le déploiement Worker. [Routage du courrier électronique](../email-routing)
