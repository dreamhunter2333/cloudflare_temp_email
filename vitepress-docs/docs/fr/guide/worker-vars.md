# Variables Worker {#worker-variables}

> [!NOTE] Remarque
> Pour la syntaxe de déploiement CLI, veuillez consulter `worker/wrangler.toml.template`

## Valeurs par défaut et exemples {#defaults-and-example-values}

Chaque tableau se sépare **Requis**, **Défaut / Quand vous désactivez**et **Exemple**. Les variables requises doivent être configurées pour le déploiement. Worker's comportement réel d'exécution lorsque la variable est désinstallée ; ils ne sont pas des paramètres d'exemple de `wrangler.toml.template`.

A moins qu'une entrée ou ses notes ne décrivent un recul différent, `Text/JSON` le booléen n'est activé que par la valeur booléenne `true` ou la chaîne `"true"`; une valeur non définie est traitée comme `false`. Par conséquent, un `ENABLE_*` fonctionnalité est désactivée par défaut, tandis qu'un non-réglage `DISABLE_*` Pour les chaînes, les nombres, les tableaux et les objets, utilisez le comportement non défini documenté par l'entrée individuelle.

## Variables de base {#core-variables}

| Nom de la variable              | Type        | Requis | Désignation des marchandises                                                            | Défaut / Quand vous désactivez | Exemple                              |
| -------------------------- | ----------- | -------- | ---------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| `DOMAINS`                  | JSON        | Oui      | Tous les domaines pour l'email temporaire, prend en charge plusieurs domaines             | Aucune                 | `["awsl.uk", "dreamhunter2333.xyz"]` |
| `JWT_SECRET`               | Texte/Secret | Oui      | Clé secrète pour signer les JWT utilisés dans la connexion et l'authentification. Utilisez une chaîne aléatoire, par exemple générée via `openssl rand -hex 32` | Aucune | `a1b2c3d4...` |
| `ADMIN_PASSWORDS`          | JSON        | Non       | Mot de passe de console Admin ; mot de passe d'administration désactivé lors de la désactivation   | `[]`                 | `["123", "456"]`                     |
| `DISABLE_USER_SYSTEM`      | Texte/ JSON   | Non       | Bloquer les API du système utilisateur et masquer les interfaces utilisateur                        | `false`              | `true` |
| `ENABLE_USER_CREATE_EMAIL` | Texte/ JSON   | Non       | Indique s'il faut permettre aux utilisateurs de créer des boîtes aux lettres                             | `false`              | `true` |
| `ENABLE_USER_DELETE_EMAIL` | Texte/ JSON   | Non       | Indique s'il faut permettre aux utilisateurs de supprimer des courriels                                | `false`              | `true` |
| `ENABLE_MAIL_READ_STATUS`  | Texte/ JSON   | Non       | Active l'état de lecture/non lecture du courriel. Mettre à jour le schéma de base de données avant d'activer | `false` | `true` |
| `ENABLE_WEB_PUSH` | Text/JSON | Non | [Notifications de nouveaux messages](./feature/mailbox#web-push) · D1 `v0.0.13` | `false` | `true` |
| `VAPID_PUBLIC_KEY` | Text | Non | Web Push · Clé publique | — | Base64url |
| `VAPID_PRIVATE_KEY` | Secret | Non | Web Push · Clé privée | — | Base64url |
| `VAPID_SUBJECT` | Text | Non | Web Push · Contact | — | `mailto:admin@example.com` |
| `ENABLE_MAIL_PROCESSING`   | Texte/ JSON   | Non       | Activer les résumés et la traduction à la demande via le [service AI du site](./feature/ai-extract#mail-processing), indépendamment de l'extraction automatique | `false` | `true` |
| `ENABLE_CUSTOM_MAIL_PROCESSING` | Texte/ JSON | Non | Autoriser les [modèles configurés dans le navigateur](./feature/ai-extract#custom-mail-models) pour toutes les boîtes mail | `false` | `true` |
| `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER` | Texte/ JSON | Non | Lire et analyser l'e-mail stocké pour les résumés et la traduction au lieu d'accepter le contenu fourni par le navigateur | `false` | `true` |
| `MAIL_PROCESSING_MAX_INPUT_LENGTH` | Texte/ JSON | Non | Limite de caractères d'entrée du modèle pour les deux modes, jusqu'à 120 000; les limites du modèle s'appliquent toujours | `24000` | `36000` |
| `MAIL_PROCESSING_PROVIDER` | Texte        | Lorsqu'il est activé | Fournisseur de modèles de site pour les résumés et la traduction à la demande | Aucune | `workers-ai` |
| `MAIL_PROCESSING_MODEL`    | Texte        | Pour les API externes | Modèle de nom pour le traitement du courrier à la demande | Workers AI par défaut uniquement | `@cf/meta/llama-3.1-8b-instruct-fast` |
| `MAIL_PROCESSING_BASE_URL` | Texte        | Non       | Préfixe HTTPS API optionnel pour le fournisseur externe sélectionné | Par défaut du fournisseur | `https://api.openai.com/v1` |
| `MAIL_PROCESSING_API_KEY`  | Secret      | Pour les API externes | Clé API pour le fournisseur configuré | Aucune | Définir comme un secret Worker |
| `MAIL_PROCESSING_SUMMARY_PROMPT` | Texte | Non | Instructions personnalisées pour les résumés | Instructions intégrées | `Highlight deadlines.` |
| `MAIL_PROCESSING_TRANSLATION_PROMPT` | Texte | Non | Instructions personnalisées pour les traductions | Instructions intégrées | `Preserve paragraph breaks.` |
| `ENABLE_AI_SEND_REVIEW` | Texte/ JSON   | Non       | [Contrôle des envois par IA](./feature/ai-extract#send-review) | `false` | `true` |
| `AI_SEND_REVIEW_PROVIDER` | Texte | Non | Fournisseur du contrôle | `workers-ai` | `openai-chat` |
| `AI_SEND_REVIEW_MODEL` | Texte | Pour les API externes | Modèle de contrôle | `@cf/cloudflare/clef-flash` (Workers AI) | `@cf/cloudflare/clef` |
| `AI_SEND_REVIEW_BASE_URL` | Texte        | Non       | Préfixe HTTPS API optionnel pour le fournisseur externe sélectionné | Par défaut du fournisseur | `https://api.openai.com/v1` |
| `AI_SEND_REVIEW_API_KEY`  | Secret      | Pour les API externes | Clé API pour le fournisseur configuré | Aucune | Définir comme un secret Worker |
| `AI_SEND_REVIEW_PROMPT` | Texte | Non | Règles supplémentaires | — | `Flag fake support notices.` |
| `ENABLE_ADDRESS_EXPIRY`    | Texte/ JSON   | Non       | Active l'expiration optionnelle par adresse ( `expiresAt` ), l'exécution d'expiration et le nettoyage de cron. Mettre à niveau la base de données vers `v0.0.11` avant d'activer; désactiver arrête l'exécution et le nettoyage sans effacer les délais enregistrés | `false` | `true` |
| `ENABLE_REDEEM_CODE`       | Texte/ JSON   | Non       | Active la page de rachat, les API de rachat public et la gestion de rachat Admin | `false` | `true` |
| `REDEEM_CODE_URL`          | Texte        | Non       | URL externe pour obtenir des codes de rachat                           | Vide; lien caché   | `https://example.com/redeem-codes` |

> [!IMPORTANT] `DOMAINS` et `DEFAULT_DOMAINS` doivent déjà être configurés dans Cloudflare
> Chaque domaine que vous mettez ici (y compris `DEFAULT_DOMAINS`, `USER_ROLES.domains`, `RANDOM_SUBDOMAIN_DOMAINS` et plus loin) **doit déjà avoir Cloudflare Email Routing activé et son email DNS des dossiers fournis**. Après le Worker est déployé, lier la règle Catch-all du domaine à ce Worker; sinon le courrier entrant n'atteindra jamais le Worker.
> Voir [Cloudflare Email Routing](/fr/guide/email-routing) pour les étapes de configuration.

## Variables liées à la console {#console-related-variables}

| Nom de la variable                  | Type      | Requis | Désignation des marchandises                                             | Défaut / Quand vous désactivez | Exemple          |
| ------------------------------ | --------- | -------- | ------------------------------------------------------- | -------------------- | ---------------- |
| `PASSWORDS`                    | JSON      | Non       | Les mots de passe privés du site Web; doivent être un tableau de chaînes de caractères (aussi entrer un JSON tableau pour Secrets). Configuration non valide retourne `500 / Invalid PASSWORDS configuration` au lieu de désactiver la protection par mot de passe | Unset, chaîne vide, ou aucun mot de passe non vide: accès public | `["123", "456"]` |
| `ADMIN_API_IP_WHITELIST`       | JSON      | Non       | Liste blanche IP d'Admin API; lorsque configuré, seuls les IP listés peuvent accéder à `/admin/*` | `[]` ; aucune restriction IP | `["203.0.113.10"]` |
| `DISABLE_ADMIN_PASSWORD_CHECK` | Texte/ JSON | Non       | Attention : sautez le mot de passe de la console Admin ou les vérifications utilisateur     | `false`              | `true`           |

Lorsque `ADMIN_API_IP_WHITELIST` est déconnecté ou vide, les IP source ne sont pas restreints. Une fois configurés, il s'applique à la fois aux mots de passe d'administration et à l'accès utilisateur d'Admin, ne fait confiance qu'à l'en-tête Cloudflare de `CF-Connecting-IP` et nie les requêtes sans cet en-tête.

## Variables liées à l'email {#email-related-variables}

| Nom de la variable                         | Type      | Requis | Désignation des marchandises                                                                                                                                                                                                       | Défaut / Quand vous désactivez | Exemple                                   |
| ------------------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------- |
| `PREFIX`                              | Texte      | Non       | Préfixe par défaut pour les nouveaux noms `email address`                                                                                                                                                                      | Vide; pas de préfixe     | `tmp`                                     |
| `MIN_ADDRESS_LEN`                     | Numéro    | Non       | Longueur minimale du nom `email address`                                                                                                                                                                            | `1`                  | `1`                                       |
| `MAX_ADDRESS_LEN`                     | Numéro    | Non       | Longueur maximale du nom `email address`                                                                                                                                                                            | `30`                 | `30`                                      |
| `DISABLE_CUSTOM_ADDRESS_NAME`         | Texte/ JSON | Non       | Désactiver les noms d'adresses email personnalisés; lorsque activé, les utilisateurs ne peuvent pas entrer les noms personnalisés et ils sont générés automatiquement                                                                                            | `false`              | `true`                                    |
| `DISABLE_ADDRESS_UPDATED_AT`          | Texte/ JSON | Non       | Arrêtez l'activité d'adresse individuelle et l'activité de l'utilisateur de garder-vivre les mises à jour et désactiver le nettoyage manuel intégré et programmé inactive-adresse. | `false` | `true` |
| `ADDRESS_CHECK_REGEX`                 | Texte      | Non       | Expression régulière pour le nom `email address`, utilisé uniquement pour la validation                                                                                                                                             | Vide; aucun contrôle      | `^(?!.*admin).*`                          |
| `ADDRESS_REGEX`                       | Texte      | Non       | Expression régulière utilisée pour remplacer les symboles illégaux dans les noms `email address`. Utilisez avec prudence parce que certains symboles peuvent empêcher la réception du courrier                                                                     | `[^a-z0-9]`          | `[^a-z0-9]`                               |
| `DEFAULT_DOMAINS`                     | JSON      | Non       | Domaines par défaut disponibles pour les utilisateurs (non connectés ou utilisateurs sans rôles assignés)                                                                                                                                | Retour à `DOMAINS` | `["awsl.uk", "dreamhunter2333.xyz"]`   |
| `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` | Texte/ JSON | Non       | Privilégier le premier domaine par défaut lors de la création d'une adresse sans domaine explicite, principalement pour les scénarios Telegram Bot                                                                                        | `false`              | `true`                                    |
| `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` | Texte/ JSON | Non     | Autoriser les API de création d'adresses à utiliser la correspondance de suffixe base-domaine. Quand activé, si `example.com` est autorisé, `/api/new_address` et `/admin/new_address` peut également accepter `foo.example.com` ou `a.b.example.com` | `false` quand aucune redéfinition Admin n'existe | `true` |
| `RANDOM_SUBDOMAIN_DOMAINS`            | JSON      | Non       | Domaines de base qui permettent des sous-domaines aléatoires ou manuels; le mode aléatoire peut transformer `name@abc.com` en `name@<random>.abc.com`                                                                                              | `[]` ; désactivé       | `["abc.com"]`                            |
| `RANDOM_SUBDOMAIN_LENGTH`             | Numéro    | Non       | Longueur du sous-domaine aléatoire, plage valide `1-63`                                                                                                                                                                       | `8`                  | `8`                                       |
| `DOMAIN_LABELS`                       | JSON      | Non       | Pour les domaines chinois, utilisez DOMAIN_LABELS pour afficher les noms localisés                                                                                                                                                 | `[]` ; noms originaux | `["中文.awsl.uk", "dreamhunter2333.xyz"]` |
| `ENABLE_AUTO_REPLY`                   | Texte/ JSON | Non       | Autoriser les réponses automatiques par e-mail. Filtre de l'expéditeur ( `source_prefix` ) prend en charge trois modes: vide pour correspondre à tous les expéditeurs, préfixe pour la correspondance `startsWith`, ou syntaxe `/regex/` pour la correspondance régex (par exemple `/@example\.com$/` ) | `false` | `true` |
| `DEFAULT_SEND_BALANCE`                | Numéro/Texte | Non     | Équilibre d'envoi d'email par défaut. Lorsqu'il est supérieur à `0` , il est auto-initialisé lorsque les utilisateurs ouvrent la page de paramètres ou envoient des courriels pour la première fois                                                                   | `0`                  | `1`                                       |
| `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE` | Texte/ JSON | Non | Réserver le solde initial aux boîtes associées à un compte enregistré. | `false` | `true` |
| `ENABLE_ADDRESS_PASSWORD`             | Texte/ JSON | Non       | Activer la prise en charge du mot de passe de l'adresse; les mots de passe sont générés pour les nouvelles adresses et peuvent être utilisés pour la connexion et la modification                                                                                            | `false`              | `true`                                    |
| `ADDRESS_PASSWORD_LOGIN_ONLY`         | Texte/ JSON | Non       | Efficace uniquement avec `ENABLE_ADDRESS_PASSWORD=true`. Affiche uniquement les identifiants de mot de passe et émet des JWT de 30 jours de boîte aux lettres renouvelables lors de la création, de la connexion et de l'accès autorisé. API l'accès reste compatible. Voir [sessions de boîte aux lettres](./feature/mail-api#mailbox-password-jwt-validation-and-renewal) | `false` | `true` |
| `ENABLE_AGENT_EMAIL_INFO`             | Texte/ JSON | Non       | Afficher les informations d'accès à l'Agent AI dans la boîte de dialogue "Adresses & Méthodes de connexion" (Adresse JWT , APIs parsed-mail, lien de compétence)                                                                           | `false`              | `true`                                    |
| `SMTP_IMAP_PROXY_CONFIG`              | JSON      | Non       | Afficher les informations de connexion proxy SMTP / IMAP dans la boîte de dialogue "Address Identities & Connection Methods" ; afficher uniquement, ne démarre pas le service proxy, qui doit être déployé séparément                         | Vide; caché        | Voir exemple ci-dessous.                         |
| `SEND_MAIL_DOMAINS`                   | JSON      | Non       | Restreindre les domaines de l'expéditeur peut utiliser la liaison `SEND_MAIL`                                                                                                                                                     | `[]` ; tous les domaines autorisés | `["example.com", "mail.example.com"]` |

> [!NOTE]
> Lorsque `DEFAULT_DOMAINS` est déconnecté ou configuré comme un tableau vide, il revient à `DOMAINS` .
>
> `RANDOM_SUBDOMAIN_DOMAINS` définit la portée du domaine de base partagée par le frontend aléatoire et manuel
> sous-domaine modes. Il ne crée pas Cloudflare -side routage sous-domaine pour vous.
>
> Pour recevoir réellement le courrier sur des adresses comme `name@<random>.abc.com`, **vous devez ajouter une carte wild
> `*` Enregistrement MX sous le domaine de base dans DNS** en copiant les enregistrements MX existants de l'apex à
> hôte `*` (préservation de la priorité et de la cible de chaque enregistrement). Cloudflare Email Routing ne fait pas
> hériter de la configuration apex sur les sous-domaines — voir la
> [Cloudflare Email Routing — Sous-domaines](https://developers.cloudflare.com/email-routing/setup/subdomains/)
> Docteurs,
> [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035) et
> [Configurer le courriel sous-domaine](/fr/guide/feature/subdomain).
>
> Les adresses sous-domaines sont généralement les mieux utilisées pour recevoir seulement; pour l'envoi, préférez le principal
> domaine.
>
> `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` est indépendant de ces modes frontend. Il permet API
> appelants **spécifier directement** sous-domaines tels que `foo.example.com` sous d'autres domaines de base autorisés.
>
> Priorité `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` : si l'env est explicitement défini à `false` , le
> fonctionnalité est globalement désactivée; sinon le réglage continu d'administration a priorité, et l'env
> value n'est utilisé comme un retour que lorsqu'aucun paramètre d'administration n'a été enregistré.
>
> Le panneau d'administration expose trois états explicites: **Suivre la variable d'environnement**, **Activer la force**,
> et **Désactiver la force**. Sauver **Suivre la variable d'environnement** efface la redéfinition d'administrateur et renvoie
> la fonctionnalité du comportement de repli "unset".
>
> `SEND_MAIL_DOMAINS` n'affecte que le chemin de repli de la liaison `SEND_MAIL` et
> `/admin/send_mail_by_binding` . Il n'affecte pas Resend , SMTP , ou `verifiedAddressList` .
>
> Exemple de `SMTP_IMAP_PROXY_CONFIG` :
>
> ```json
> {
>   "smtp": { "host": "smtp.example.com", "port": 8025, "starttls": true },
>   "imap": { "host": "imap.example.com", "port": 11143, "starttls": true }
> }
> ```
>
> SMTP et IMAP peuvent utiliser différents noms d'hôte, ce qui est utile pour les proxys inversés ou les mappages de ports séparés.

## Variables liées à la réception par courriel {#email-reception-related-variables}

| Nom de la variable                   | Type      | Requis | Désignation des marchandises                                                                                                            | Défaut / Quand vous désactivez | Exemple                    |
| ------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------- | -------------------------- |
| `BLACK_LIST`                    | Texte      | Non       | Liste noire de l'expéditeur séparé par des virgules; sous-chaîne sensible à la casse correspondant à l'expéditeur d'enveloppe SMTP et à chaque adresse e-mail analysée de From, indépendamment de l'analyse du corps. Toute correspondance rejette le courriel. La liste noire de l'expéditeur d'administration suit la même règle; les noms d'affichage ne sont pas assortis. | Vide; pas de blocage | `gov.cn,edu.cn` |
| `ENABLE_CHECK_JUNK_MAIL`        | Texte/ JSON | Non       | Indique s'il faut activer la vérification des pourriels, utilisé avec les deux listes suivantes                                                | `false`              | `true`                     |
| `JUNK_MAIL_CHECK_LIST`          | JSON      | Non       | Vérification de l'existence; les résultats enregistrés de défaillance/erreur sont des pourriels, tandis que `none` et SPF/ DKIM `neutral` sont traités comme absents  | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `JUNK_MAIL_FORCE_PASS_LIST`     | JSON      | Non       | Vérification de passe stricte ; chaque élément doit explicitement renvoyer `pass` , sinon il est traité comme un pourriel                           | `[]`                 | `["spf", "dkim", "dmarc"]` |
| `FORWARD_ADDRESS_LIST`          | JSON      | Non       | Transmission externe globale uniquement via Cloudflare ; n'utilise pas de boîte aux lettres interne                                | `[]` ; désactivé       | `["xxx@xxx.com"]`          |
| `REMOVE_EXCEED_SIZE_ATTACHMENT` | Texte/ JSON | Non       | Si la pièce jointe dépasse 2 Mo, supprimez-la ; l'e-mail peut perdre certaines informations en raison de l'analyse                                   | `false`              | `true`                     |
| `REMOVE_ALL_ATTACHMENT`         | Texte/ JSON | Non       | Supprimer toutes les pièces jointes; le courriel peut perdre certaines informations en raison de l'analyse                                                 | `false`              | `true`                     |
| `ENABLE_MAIL_GZIP`              | Texte/ JSON | Non       | Lorsque activé, les nouveaux courriels sont compressés et stockés dans gzip `raw_blob` colonne à enregistrer D1 Espace de base de données. `raw` les données sont automatiquement compatibles pour la lecture. **Exécutez la migration de base de données d'abord (`Admin -> Quick Setup -> Database -> Migrate Database` ou `POST /admin/db_migration`) pour assurer la `raw_blob` colonne existe avant d'activer. Cette fonctionnalité ajoute compression/décompression CPU frais généraux, de sorte qu'il permet sur un payé Cloudflare Worker Le plan est recommandé.** | `false` | `true` |
| `ENABLE_RAW_MAIL_CHUNKS`        | Texte/ JSON | Non       | Lorsqu'il est activé, un nouveau courrier dont le contenu brut (ou les données gzip) dépasse 1 000 000 octets est stocké en morceaux dans le `raw_mail_chunks` table, donc il n'échoue plus D1La limite de 2 Mo de ligne. **Ce mode de stockage nécessite la migration de la base de données (`Admin -> Quick Setup -> Database -> Migrate Database` ou `POST /admin/db_migration`); avant la migration, le courrier est stocké comme avant même lorsqu'il est activé.** Après l'avoir éteinte, le nouveau mail est stocké dans l'ancienne manière et le courrier en morceaux reste lisible | `false` | `true` |
| `CLEANUP_BATCH_SIZE`            | Numéro    | Non       | Limite par run pour les tâches de nettoyage du courrier, du courrier envoyé et de l'adresse, plage valide `1-5000` . Des valeurs plus petites réduisent la pression par run D1 ; des valeurs plus grandes effacent les arriérés plus rapidement | `3000` | `3000` |

> [!NOTE]
> Les résultats d'authentification suivent leurs normes : SPF `none` signifie qu'aucun domaine utilisable ou enregistrement SPF n'a été trouvé, et SPF `neutral` doit être traité comme `none`; DKIM `none` signifie que le message n'a pas été signé, DKIM `neutral` est également traité comme non signé; DMARC `none` signifie qu'aucune politique DMARC applicable n'a été trouvée. Les résultats non enregistrés et les versions de méthode non supportées sont ignorés. `JUNK_MAIL_CHECK_LIST` traite ces résultats comme absents, alors que `JUNK_MAIL_FORCE_PASS_LIST` encore besoin d'un soutien explicite `pass`
>
> `ENABLE_MAIL_GZIP` ajoute le coût du processeur pour la compression gzip sur l'écriture et la décompression en lecture. Les travailleurs de niveau libre sont plus susceptibles de frapper les limites du processeur, donc un plan payé est recommandé avant de l'activer
>
> `Junk mail checking` et `attachment removal` nécessitent l'analyse par courriel, le CPU de niveau libre est limité, peut causer un délai d'analyse par courriel important
>
> Si vous voulez des capacités d'analyse d'email plus fortes
>
> Voir [Configurer le travailleur à utiliser étaitm pour l'analyse par courriel](/fr/guide/feature/mail_parser_wasm_worker)

## Variables liées à Webhook {#webhook-related-variables}

| Nom de la variable    | Type      | Requis | Désignation des marchandises                                       | Défaut / Quand vous désactivez | Exemple            |
| ---------------- | --------- | -------- | ------------------------------------------------- | -------------------- | ------------------ |
| `ENABLE_WEBHOOK` | Texte/ JSON | Non       | Indique s'il faut activer webhook                         | `false`              | `true`             |
| `FRONTEND_URL`   | Texte      | Non       | URL Frontend, utilisée pour l'envoi d'URLs de messagerie webhook | Vide                | `https://xxxx.xxx` |
| `BACKEND_URL`    | Texte      | Non       | URL de base du serveur public pour les liens de pièce jointe signés | Vide; URLs de pièce jointe omises | `https://temp-email-api.example.com` |

> [!NOTE]
> La fonctionnalité Webhook nécessite l'analyse de courriel, le CPU de niveau gratuit est limité, peut causer une grande analyse de courriel timeout
>
> Si vous voulez des capacités d'analyse d'email plus fortes
>
> Voir [Configurer le travailleur à utiliser étaitm pour l'analyse par courriel](/fr/guide/feature/mail_parser_wasm_worker)

## Variables liées à l'utilisateur {#user-related-variables}

| Nom de la variable                         | Type      | Requis | Désignation des marchandises                                                                                          | Défaut / Quand vous désactivez | Exemple   |
| ------------------------------------- | --------- | -------- | ---------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `USER_DEFAULT_ROLE` | Texte | Non | Rôle par défaut lors d’une inscription avec vérification de l’e-mail ou d’une première connexion via OAuth2. Ne choisissez jamais `ADMIN_USER_ROLE`. | Vide; aucun rôle n'est assigné | `vip` |
| `ADMIN_USER_ROLE`                     | Texte      | Non       | Ce rôle donne accès à la console Admin lorsque le système de comptes n’est pas désactivé (`DISABLE_USER_SYSTEM`). | Vide; aucun rôle n'accorde l'accès des administrateurs | `admin` |
| `USER_ROLES`                          | JSON      | Non       | Liste personnalisée du rôle de l'utilisateur; `role` est un nom personnalisé, tandis que `vip` et `admin` sont des exemples seulement             | `[]`                 | Voir ci-dessous |
| `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` | Texte/ JSON | Non       | Désactiver la création anonyme de la boîte aux lettres de l'utilisateur; lorsque cela est activé, les utilisateurs peuvent créer des adresses seulement après la connexion   | `false`              | `true`    |
| `NO_LIMIT_SEND_ROLE`                  | Texte      | Non       | Rôles qui peuvent envoyer des courriels illimités, plusieurs rôles séparés par des virgules                             | Vide; tous les rôles utilisent des contrôles de balance | `vip,admin` |

> [!NOTE] Configuration du rôle de l'utilisateur USER_ROLES
>
> - Les noms de rôles sont définis par le déployeur; `vip` et `admin` dans les exemples ne sont pas des rôles intégrés. `USER_DEFAULT_ROLE`, `ADMIN_USER_ROLE`et `NO_LIMIT_SEND_ROLE` se référer à ces configurations par le même nom de rôle
> - Si `domains` est vide, `DEFAULT_DOMAINS` sera utilisé; si `DEFAULT_DOMAINS` est également vide, il revient à `DOMAINS`
> - Si le préfixe est nul, le préfixe par défaut sera utilisé, si le préfixe est une chaîne vide, aucun préfixe ne sera utilisé.
>
> Lors du déploiement via l'interface utilisateur, configurer `USER_ROLES` dans ce format : `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`
>
> Lors du déploiement via CLI , référez-vous à `worker/wrangler.toml.template` et configurez `USER_ROLES` dans ce format : `[{ domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "vip", prefix = "vip" }, { domains = ["awsl.uk", "dreamhunter2333.xyz"], role = "admin", prefix = "" }]`

## Variables liées au Web {#web-related-variables}

| Nom de la variable              | Type        | Requis | Désignation des marchandises                                                              | Défaut / Quand vous désactivez | Exemple               |
| -------------------------- | ----------- | -------- | ------------------------------------------------------------------------ | -------------------- | --------------------- |
| `DEFAULT_LANG` | Texte | Non | Langue par défaut des messages d’erreur du Worker : `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it` | Les API générales utilisent `en` par défaut ; Telegram utilise `zh`. | `zh` |
| `TITLE`                    | Texte        | Non       | Page de frontend personnalisée titre du site Web, prend en charge HTML                        | Titre local intégré | `Custom Title`    |
| `ANNOUNCEMENT`             | Texte        | Non       | Annonce de page frontale personnalisée, supporte HTML                         | Vide; caché        | `Custom Announcement` |
| `ALWAYS_SHOW_ANNOUNCEMENT` | Texte/ JSON   | Non       | Indique s'il faut toujours afficher une annonce même si elle est inchangée               | `false`              | `true`                |
| `COPYRIGHT`                | Texte        | Non       | Texte de pied de page frontend personnalisé, prend en charge HTML                               | `Dream Hunter`       | `Custom Copyright`    |
| `ADMIN_CONTACT`            | Texte        | Non       | Admin informations de contact, peut être n'importe quelle chaîne                             | Vide; caché        | `xxx@gmail.com`       |
| `DISABLE_SHOW_GITHUB`      | Texte/ JSON   | Non       | Cacher globalement le lien GitHub                                            | `false` ; visible     | `true`                |
| `DISABLE_SHOW_GITHUB_FOR_USER` | Texte/ JSON | Non     | Cacher le lien GitHub pour les utilisateurs normaux tout en le maintenant visible pour les utilisateurs Admin | `false` ; visible | `true` |
| `STATUS_URL`               | Texte        | Non       | URL de la page de surveillance de l'état, affiche le bouton de menu de l'état lorsque configuré     | Vide; caché        | `https://status.example.com` |
| `CF_TURNSTILE_SITE_KEY`    | Texte/Secret | Non       | Configuration de Turnstile CAPTCHA (pour la création de nouvelles adresses, le code d'enregistrement, etc.) | Vide; les vérifications connexes sont désactivées | `xxx` |
| `CF_TURNSTILE_SECRET_KEY`  | Texte/Secret | Non       | Configuration de Turnstile CAPTCHA (pour la création de nouvelles adresses, le code d'enregistrement, etc.) | Vide; les vérifications connexes sont désactivées | `xxx` |
| `ENABLE_GLOBAL_TURNSTILE_CHECK` | Texte/ JSON | Non   | Activer la connexion globale Turnstile CAPTCHA pour tous les formulaires de connexion (connection administrateur, connexion utilisateur, adresse mot de passe), nécessite les clés Turnstile ci-dessus | `false` | `true` |

## Variables liées à Telegram Bot {#telegram-bot-related-variables}

| Nom de la variable        | Type      | Requis | Désignation des marchandises                                                                 | Défaut / Quand vous désactivez | Exemple |
| -------------------- | --------- | -------- | --------------------------------------------------------------------------- | -------------------- | ------- |
| `TELEGRAM_WEBHOOK_SECRET` | Secret | Non | Vérifie l’origine des requêtes webhook de Telegram. Laissez cette option non définie pour conserver le comportement des configurations existantes. Voir [Telegram](./feature/telegram.md#webhook-authentication). | — | — |
| `TG_MAX_ADDRESS`     | Numéro    | Non       | Nombre maximal de boîtes aux lettres qui peuvent être liées au Telegram Bot           | `5`                  | `5`     |
| `TG_BOT_INFO`        | Texte      | Non       | Info Bot prédéfinie peut réduire la latence webhook                              | Vide; demandé à l'exécution | `{}` |
| `TG_ALLOW_USER_LANG` | Texte/ JSON | Non       | Permettre aux utilisateurs de changer de langue via la commande `/lang`                          | `false`              | `true`  |
| `ENABLE_TG_PUSH_ATTACHMENT` | Texte/ JSON | Non | Activer l'envoi de pièces jointes par e-mail via la poussée Telegram, 50 Mo par limite de fichier | `false` | `true` |

> [!NOTE]
> La fonctionnalité Telegram nécessite l'analyse de courriel, le CPU de niveau gratuit est limité, peut causer une grande analyse de courriel timeout
>
> Si vous voulez des capacités d'analyse d'email plus fortes
>
> Voir [Configurer le travailleur à utiliser étaitm pour l'analyse par courriel](/fr/guide/feature/mail_parser_wasm_worker)

## Transmission de courriels Variables connexes {#email-forwarding-related-variables}

Administrateurs ou `SUBDOMAIN_FORWARD_ADDRESS_LIST` règles ciblant les adresses dans les domaines listés dans `DOMAINS` Les adresses inconnues suivent le paramètre de réception-rejection existant. Les originaux sont conservés par défaut; activez -Supprimer l'original après l'envoi dans une règle pour supprimer l'original courant à la fin du traitement du courrier après la livraison réussie. `FORWARD_ADDRESS_LIST` ne se transmet aux adresses externes que par Cloudflare et n'utilise pas de boîte aux lettres interne. Aucune migration de base de données n'est requise.

| Nom de la variable                     | Type | Requis | Désignation des marchandises                                                                              | Défaut / Quand vous désactivez | Exemple   |
| --------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------- | -------------------- | --------- |
| `SUBDOMAIN_FORWARD_ADDRESS_LIST`  | JSON | Non       | Configuration de transfert sous-domaine/règle, prend en charge le filtrage par domaine et source regex  | `[]` ; désactivé       | Voir ci-dessous |

> [!NOTE] Configuration SUBDOMAIN_FORWARD_ADDRESS_LIST
>
> v1.2.0 a ajouté des champs `sourcePatterns` et `sourceMatchMode` pour le filtrage par adresse de l'expéditeur regex:
>
> - `domains` : Liste des domaines cibles, correspond à tous les domaines si vide
> - `forward` : Adresse de destination avancée
> - `deleteOriginal` : Supprimez l'original à la fin du traitement des courriels après que cette règle ait été appliquée (facultatif, par défaut `false` ; les auto-avances et les échecs ne le suppriment pas ; les liens de courrier et de pièce jointe originaux cessent de fonctionner après suppression)
> - `sourcePatterns` : Liste des adresses sources (facultatif)
> - `sourceMatchMode` : Mode Match, `any` (comparer n'importe quel, par défaut) ou `all` (comparer tous)
> - `recipientPatterns` , `recipientMatchMode` : Liste de régex du destinataire optionnelle et mode `any` (par défaut) / `all`, utilisant le même comportement que les filtres d'expéditeur
>
> Domain, expéditeur et filtres de destinataire doivent tous correspondre; les filtres vides sont ignorés. La correspondance Regex est insensible à la casse par rapport à l'adresse complète de l'enveloppe, non MIME en-têtes. Par exemple, `{"domains":["example.com"],"forward":"admin@example.com","recipientPatterns":["^[^@]*admin[^@]*@"]}` les voies d'accès contenant `admin` Désactivez le fichier -Block recevez une adresse inconnue si le destinataire original n'est pas une boîte aux lettres enregistrée. Le comportement existant de rejet, de renvoi et de suppression est inchangé; aucune migration de base de données n'est requise.
>
> La limite de motif de renvoi est de 200 caractères. Consultez les expressions régulières pour un rétrotraçage coûteux; la limite de longueur à elle seule n'empêche pas ReDoS.
>
> ```toml
> SUBDOMAIN_FORWARD_ADDRESS_LIST = """
> [
>     {"domains":[""],"forward":"xxx1@xxx.com"},
>     {"domains":["subdomain-1.domain.com","subdomain-2.domain.com"],"forward":"xxx2@xxx.com"},
>     {"domains":["example.com"],"forward":"admin@xxx.com","sourcePatterns":[".*@github.com",".*@gitlab.com"],"sourceMatchMode":"any"}
> ]
> """
> ```

## Autres variables {#other-variables}

| Nom de la variable           | Type      | Requis | Désignation des marchandises                                                                                                                                                                                                                                                   | Défaut / Quand vous désactivez | Exemple   |
| ----------------------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------- |
| `ENABLE_ANOTHER_WORKER` | Texte/ JSON | Non       | Indique s'il faut permettre à d'autres travailleurs de traiter des courriels                                                                                                                                                                                                             | `false`              | `true`    |
| `ANOTHER_WORKER_LIST`   | JSON      | Non       | - Configuration pour d'autres travailleurs pour traiter des courriels; plusieurs travailleurs peuvent être configurés <br/> - Filtrez par mots clés et appelez la liaison Workerla méthode de ' (le nom de la méthode par défaut est `rpcEmail`)<br/> - `keywords` est nécessaire; sinon, Worker n'est pas déclenché | `[]` | Voir ci-dessous |

> [!NOTE]
> Exemple de configuration `ANOTHER_WORKER_LIST`
>
> ```toml
> #ANOTHER_WORKER_LIST ="""
> #[
> #    {
> #        "binding":"AUTH_INBOX",
> #        "method":"rpcEmail",
> #        "keywords":[
> #            "验证码","激活码","激活链接","确认链接","验证邮箱","确认邮件","账号激活","邮件验证","账户确认","安全码","认证码","安全验证","登陆码","确认码","启用账户","激活账户","账号验证","注册确认",
> #            "account","activation","verify","verification","activate","confirmation","email","code","validate","registration","login","code","expire","confirm"
> #        ]
> #    }
> #]
> #
> ```
