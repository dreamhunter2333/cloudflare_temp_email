# FAQ {#faq}

> [!NOTE] Remarque
> Si vous ne trouvez pas de solution ici, veuillez rechercher ou demander dans `Github Issues` , ou demander dans le groupe Telegram.

## Généralités {#general}

| Numéro                                                  | Solution                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Envoi de courriels à des adresses de transfert authentifiées en utilisant Cloudflare Workers | Utilisez le API de CF pour envoyer, uniquement les adresses des destinataires liées aux FC, c.-à-d. les adresses de destination de transfert EMAIL des FC |
| Reliure de plusieurs domaines                               | Chaque domaine doit configurer l'envoi d'emails au travailleur                                         |
| Sous-domaine ne peut pas recevoir d'email                         | Examiner les configurations de sous-domaines fixes et aléatoires dans [Routage du courrier électronique](./email-routing). Catch-all est disponible sur le domaine apex. |
| Recréer une boîte aux lettres précédemment utilisée montre que l'adresse existe déjà | L'adresse peut avoir été recréée ou liée par un autre utilisateur après son expiration ou s'être déliée, de sorte qu'un utilisateur normal ne peut pas la récupérer directement. Si vous avez accès à l'administrateur, trouvez l'adresse dans la liste des adresses administratives, obtenez son identifiant d'adresse, puis liez-la à nouveau à l'utilisateur cible. |

## Worker Associé {#worker-related}

| Numéro                                                              | Solution                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Uncaught Error: No such module "path". imported from "worker.js"` | [Référence](/fr/guide/ui/worker)                                            |
| `No such module "node:stream". imported from "worker.js"`          | [Référence](/fr/guide/ui/worker)                                            |
| `Subdomain cannot send emails`                                     | [Référence](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515) |
| `Failed to send verify code: No balance`                           | Définir des emails illimités dans la console d'administration ou augmenter le quota sur la page de permission d'envoi |
| `GitHub OAuth unable to get email` / `[400]: Failed to get user email from OAuth2 provider` | Les GitHub le modèle lit le `email` champ de `https://api.github.com/user`. Si le GitHub compte cache son email public, ce champ est `null`. Sélectionner un `Public email` dans le GitHub profil, ou changement `User Info URL` à `https://api.github.com/user/emails`, `User Email Key` à `$[?(@.primary==true)].email`et `Scope` à `user:email` |
| `Cannot read properties of undefined (reading 'map')` pendant l'initialisation de la page | Vérifier d'abord `/open_api/settings` retourne des données valides. Worker déploiement, cela signifie généralement Worker les variables n'ont pas été configurées correctement, donc vérifier JSON-variables de format telles que `DOMAINS` et `ADMIN_PASSWORDS`. Si cela se produit dans un déploiement de Pages parce que les requêtes vont à la mauvaise adresse de moteur, continuez avec la section de dépannage Pages ci-dessous |
| Le moteur Worker s'ouvre sous la forme de `OK` , mais chaque requête frontend affiche `Network Error` | Ouvrez d'abord le frontend dans une fenêtre incognito pour exclure un vieux paquet de frontends en cache. Assurez-vous ensuite que les modes de sécurité Cloudflare tels que Under Attack, Bot Fight ou Managed Challenge ne sont pas appliqués au domaine API ; ces défis du navigateur bloquent les requêtes XHR/ API et la surface comme `Network Error` |
| Le courrier cesse soudainement d'arriver, en supprimant quelques mails, il fonctionne à nouveau, et les journaux Worker affichent `D1_ERROR: Exceeded maximum DB size` | La base de données D1 a atteint sa limite de taille par base de données et ne peut plus écrire `raw_mails` . Supprimez les anciens mails, activez le nettoyage automatique dans la console d'administration et assurez-vous que le Worker a un programme `Settings -> Trigger Events -> Cron Triggers` ; sinon les paramètres de nettoyage d'administration ne fonctionneront pas automatiquement |

## Pages connexes {#pages-related}

| Numéro           | Solution                                                  |
| --------------- | --------------------------------------------------------- |
| `Network Error` | Utilisez d'abord le mode incognito ou effacer le cache du navigateur et le cache DNS; puis inspectez l'URL de requête échouée, le code d'état et le corps de réponse dans le panneau réseau DevTools du navigateur |
| Déploiement des pages montre le `map` une erreur, ou API des demandes telles que `/admin/users` / `/admin/new_address` retour `405 Method Not Allowed` | Ceci est généralement causé par une adresse de moteur de frontend incorrecte. `VITE_API_BASE`, l'URL saisie lors de la génération de la zip dans le guide de l'interface utilisateur, ou `FRONTEND_ENV`: pour un déploiement séparé frontend/backend en contact direct avec Worker, ça devrait être le moteur Worker API URL racine, commencer par `https://`, et n'ont pas de traînant `/`; si vous utilisez `PAGE_TOML` pour les requêtes de serveur mandataire via les fonctions de page, `VITE_API_BASE` peut être laissé vide pour utiliser les requêtes d'origine identique. Voir [Pages Déploiement de front](/fr/guide/ui/pages) |
| Page rafraîchissante ou en visitant directement `/admin` , `/user` retourne 404 | Vérifiez si le téléchargement contient un niveau supérieur `404.html`. Pages tombe à `index.html` s'il ne peut pas trouver un actif ou un fichier 404 personnalisé pour l'itinéraire. [Déploiement des pages](./ui/pages) |
| Connexion Admin affiche `Network Error` et la demande est `/open_api/admin_login` | Vérifiez que le moteur API URL racine utilisée lors de la génération du zip frontend est le Worker domaine, pas le domaine Pages; il ne doit pas inclure `/admin`, `/api`, ou une piste `/`. Confirmer également que la réponse n'est pas une Cloudflare page de défi de sécurité |

## Envoi d'un courriel {#email-sending-related}

| Numéro           | Solution                                                  |
| --------------- | --------------------------------------------------------- |
| Définir `DEFAULT_SEND_BALANCE` mais toujours obtenir `No balance` | Rafraîchir la page des paramètres ou essayer d'envoyer à nouveau en premier. `DEFAULT_SEND_BALANCE > 0`, le système n'initialise automatiquement que le quota par défaut pour les adresses qui ont **Pas de problème `address_sender` ligne encore**; lignes existantes — y compris le legs `balance = 0 && enabled = 0` les lignes, les lignes désactivées par l'administration et les lignes corrigées par l'administration — ne sont jamais modifiées par l'exécution et doivent être restaurées manuellement par un administrateur (enable + set balance). `NO_LIMIT_SEND_ROLE` |
| Erreur : `Please enable resend or smtp for this domain` | Vous devez configurer `RESEND_TOKEN` ou `SMTP_CONFIG` d'abord. Voir [Configurer l'envoi d'email](/fr/guide/config-send-mail) |
| `SMTP_CONFIG` configuré mais l'envoi échoue | Assurez-vous que la JSON la clé est **votre propre domaine d'envoi** (e.g. `your-domain.com`), pas l'exemple `awsl.uk`Voir [Configurer l'envoi d'email](/fr/guide/config-send-mail#send-emails-using-smtp) |

## Clients de messagerie {#mail-client-related}

| Numéro           | Solution                                                  |
| --------------- | --------------------------------------------------------- |
| Définir `ENABLE_ADDRESS_PASSWORD` mais Foxmail/Outlook ne peut pas se connecter | `ENABLE_ADDRESS_PASSWORD` permet uniquement l'"adresse mot de passe login" web API- C'est vrai. **PAS** fournir des normes IMAP/SMTP service. Pour utiliser des clients de courrier, vous devez déployer le [SMTP/IMAP Service mandataire](/fr/guide/feature/config-smtp-proxy) |

## Telegram Bot {#telegram-bot}

| Numéro                                                                      | Solution                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Telgram Bot failed to get email: 400: Bad Request:BUTTON_URL_INVALID`    | tg mini URL de l'application est incorrecte, devrait être l'URL des pages          |
| `Telegram bot bind error: bind adress count reach the limit`               | Nécessité de définir la variable worker `TG_MAX_ADDRESS`                   |

## Actions de Github {#github-actions}

| Numéro                                                      | Solution                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Rapports `Upstream Sync` `workflow scope or permission to merge` | Le jeton n'a pas la permission de synchroniser les fichiers de flux de travail. `UPSTREAM_SYNC_TOKEN` avec `Contents: Read and write` et `Workflows: Read and write` pour votre fourchette; voir [configuration de mise à jour automatique](/fr/guide/actions/auto-update). Sinon, utiliser `Sync fork` sur la page d'accueil du dépôt pour synchroniser manuellement |
| Après le déploiement de Github Action, les FC montrent toujours la branche d'aperçu | Allez aux paramètres des pages des FC pour confirmer que la branche de frontal correspond à la branche de déploiement de frontal Github Action |
| Utiliser GitHub Actions auto-mise à jour lors du transfert des requêtes backend via les fonctions Page | Activer la `Deploy Frontend with page function` flux de travail et configurer le `PAGE_TOML` Reçu. `pages/wrangler.toml` dans `PAGE_TOML`, puis changer `service` à votre Worker nom du moteur. Ce workflow utilise des requêtes d'origine identique et n'a pas besoin `FRONTEND_ENV` |
