# Console d'administration {#admin-console}

> [!NOTE]
> Vous devez configurer `ADMIN_PASSWORDS` ou `ADMIN_USER_ROLE` pour accéder à la console admin
> L’accès par rôle exige que le système de comptes soit actif (`DISABLE_USER_SYSTEM` doit être désactivé) et que le rôle corresponde à `ADMIN_USER_ROLE`. Sinon, configurez un mot de passe dans `ADMIN_PASSWORDS`.

Après avoir déployé l'application frontend, cliquez 5 fois sur le logo supérieur gauche ou visitez le chemin `/admin` pour entrer dans la console Admin.

Vous devez configurer `ADMIN_PASSWORDS` dans le moteur ou vous assurer que le rôle actuel de l'utilisateur est `ADMIN_USER_ROLE` , sinon l'accès à la console sera refusé.

## Batch Création de boîte aux lettres et exportation de lien de connexion {#batch-mailbox-creation-and-login-link-export}

Dans **Console Admin → Gestion des boîtes aux lettres → Créer une adresse e-mail**, changez le mode de création de la valeur par défaut **Création unique** à **Création de lots**. Sélectionnez le domaine, le préfixe et le sous-domaine optionnel aléatoire / personnalisé, puis entrez un nombre de lots à partir de **1 à 100** (par défaut 10) et cliquez **Créer un lot**. Chaque boîte aux lettres reçoit un nom aléatoire généré par le navigateur. Un seul mode affiche le champ nom; le mode batch affiche le champ nombre. Les deux modes partagent les paramètres du domaine.

La création s'exécute séquentiellement et affiche les progrès accomplis/requis. Si une requête échoue, la création s'arrête sans réessayer et préserve les succès confirmés. Une requête interrompue peut déjà avoir créé une boîte aux lettres avec un résultat inconnu; vérifiez la liste des boîtes aux lettres avant de commencer un autre lot.

Cliquez sur **Exportation CSV** pour ouvrir la boîte de dialogue d'exportation, choisissez un format, puis cliquez sur **Télécharger CSV** pour télécharger UTF-8 CSV contenant uniquement `address` et `login_url`. Chaque lien ouvre la boîte aux lettres créée sur cette façade. Les lignes réussies s'accumulent sur des lots et restent lors du changement de modes de création, jusqu'à **Effacer les résultats** est cliqué ou vous quittez la vue ; ils sont conservés uniquement en mémoire. La commutation de mode, les paramètres partagés, l'exportation et la clarté sont indisponibles pendant la création.

- **Feuilles de calcul CSV (Excel, feuilles Google)** (`mailbox-login-links.csv`): pour Excel ou Google Sheets. Une cellule qui commence par `=`, `+`, `-`, `@`, onglet ou retour de transport (par exemple une adresse d'un tel `PREFIX`) est écrit avec une `'` donc les feuilles de calcul le gardent comme texte. Programmes lisant ce fichier voir le `'` dans le cadre de la valeur.
- **CSV sans perte** (`mailbox-login-links-raw.csv`) : pour les scripts et les programmes. CSV standard citant seulement, donc un analyseur CSV retourne les adresses originales et les liens de connexion inchangés. Ne l'ouvrez pas dans un tableur si une adresse commence par l'un des caractères ci-dessus.

Toute personne détenant un lien de connexion peut accéder à cette boîte aux lettres. Traitez le CSV comme des identifiants de boîte aux lettres et partagez-le en privé. Les déploiements privés nécessitent toujours leurs identifiants d'accès au site existants; ceux-ci ne sont pas inclus dans l'exportation.

## Admin Passwords vs comptes utilisateurs {#admin-passwords-vs-user-accounts}

`ADMIN_PASSWORDS` est le mot de passe de la console Admin. Ce n'est pas un compte utilisateur du site
et ne correspond à aucune boîte aux lettres. Ouvrir une session avec un mot de passe administrateur donne accès à
la console, mais cette connexion elle-même ne peut pas recevoir de courrier.

Les comptes utilisateurs du site sont stockés dans la table `users` et utilisent le flux de connexion utilisateur.
recevoir le courrier dépend de la création ou de la liaison d'une boîte aux lettres.
dont l'email de compte est `admin@example.com` n'accorde pas automatiquement les permissions d'administration.

Si vous voulez qu'un compte utilisateur accède à la console Admin, configurez `ADMIN_USER_ROLE` et assignez le
le même rôle pour cet utilisateur dans la gestion de l'utilisateur.

![administrateur](/feature/admin.png)

## Statistiques {#statistics}

La page Statistiques affiche les totaux sur l'ensemble du site pour les courriels reçus, les boîtes aux lettres, les utilisateurs et les courriels envoyés, ainsi que les boîtes aux lettres et les utilisateurs actifs au cours des 7 et 30 derniers jours.

Utilisez le sélecteur de date pour afficher les tendances pour le courrier reçu et envoyé, la création de boîte aux lettres et les inscriptions des utilisateurs. Les graphiques comptent les enregistrements conservés par date UTC, et les plages personnalisées peuvent s'étendre jusqu'à 30 jours.

## Tri de la liste des boîtes aux lettres {#mailbox-list-sorting}

**Console Admin → Gestion des boîtes aux lettres → Boîtes aux lettres** prend en charge le tri des colonnes. Cliquez sur un en-tête de colonne pour basculer l'ordre ascendant/descendant pour :

- Numéro d'identification
- Adresse électronique
- Création à
- Mise à jour à
- Nombre de courriers
- Envoie le compte

Lorsque vous recherchez des adresses e-mail, la pagination se réinitialise automatiquement à la page 1.

## Blocage des expéditeurs {#received-email-sender-blocklist}

Ouvrez **Gestion des boîtes aux lettres → Paramètres de la boîte aux lettres globale** et cherchez **Bloquer les mots-clés pour recevoir les courriels**.

Saisissez tout ou partie d’une adresse d’expéditeur, par exemple `@example.com`. Le Worker recherche ce texte dans l’adresse de l’expéditeur de l’enveloppe SMTP et dans toutes les adresses de l’en-tête `From`. Il respecte la casse et ignore les noms affichés. Par défaut, il rejette les messages correspondants avant d’analyser ou de stocker leur contenu.

Les mots-clés bloquant les noms de boîtes sont vérifiés séparément lors de la création d’une adresse.

Enregistrer une liste non vide dans la console d’administration nécessite une liaison `KV`. Sans celle-ci, l’API renvoie HTTP 400. Sans KV, définissez les mots-clés séparés par des virgules dans la variable [`BLACK_LIST`](../worker-vars#email-reception-related-variables) du Worker. Les mêmes règles s’appliquent.

Mettez à jour tous les Workers qui partagent cette base D1 et toutes les interfaces associées. Pour conserver les messages correspondant à l’une ou l’autre liste, mettez D1 à niveau vers `v0.0.15` dans la console d’administration sous **Configuration rapide → Base de données → Migrer la base de données**. Après la migration, `GET /admin/account_settings` renvoie `junkFolderAvailable: true`.

Avec une base antérieure à `v0.0.4` sans colonne `metadata`, la réception reste possible. Jusqu’à la migration, le transfert conserve le message original, car le Worker ne peut pas l’identifier de façon fiable pour le supprimer.

Si une base existante n’a pas de `db_version`, suivez le [guide de mise à niveau de D1](../ui/d1#update-database-schema). Vérifiez le schéma, appliquez les correctifs manquants dans l’ordre des versions, puis exécutez `POST /admin/db_migration`. N’initialisez pas une base partiellement mise à niveau.

Si vous avez appliqué `db/2026-12-24-mail-junk.sql` manuellement sur `v0.0.14`, cliquez tout de même sur **Migrer la base de données** pour enregistrer la nouvelle version. Le fichier SQL met uniquement à jour le schéma.

Dans **Paramètres de la boîte aux lettres globale**, activez **Déplacer les messages bloqués vers Courrier indésirable** (`emailRuleSettings.moveBlockedToJunk`) puis cliquez sur **Enregistrer** en haut de la page.

Si les adresses inconnues sont autorisées, seuls les administrateurs peuvent lire les indésirables reçus avant l’inscription.

Pour effacer les mots-clés des expéditeurs, récupérez les paramètres avec `GET /admin/account_settings`. Conservez les autres valeurs, intégrez `{"fromBlockList": [], "clearFromBlockList": true}` aux paramètres complets et envoyez le tout avec `POST /admin/account_settings`. Un tableau vide seul conserve les mots-clés.

Omettez `emailRuleSettings.moveBlockedToJunk` si sa valeur est inchangée. Seule la valeur actuelle de cette option est préservée. Coordonnez les autres modifications entre administrateurs pour éviter de rétablir des valeurs obsolètes. Si `verifiedAddressList` contient des valeurs et que la liaison `SEND_MAIL` a été supprimée, rétablissez-la avant l’enregistrement pour éviter une erreur HTTP 400.

Les contrôles configurés des destinataires inconnus et de l’authentification de l’expéditeur restent actifs. Les messages classés dans **Courrier indésirable** ne déclenchent ni transfert, ni réponse automatique, ni extraction par IA, ni notification. Ce dossier est accessible dans la vue complète de la boîte, le centre utilisateur et la console d’administration. Le nettoyage planifié couvre la boîte de réception et le courrier indésirable.

::: warning Retour à une version sans dossier Courrier indésirable
Un ancien Worker peut afficher les indésirables dans la boîte de réception, les envoyer lors d’un test de webhook ou les supprimer lorsque vous videz la boîte de réception d’une adresse. Une ancienne interface peut ouvrir automatiquement l’aperçu et charger des images distantes.

Désactivez l’option, cliquez sur **Enregistrer** et attendez la fin des livraisons en cours. Conservez les nouvelles versions pendant que vous sauvegardez puis retirez de D1 tous les indésirables, y compris leurs fragments dans `raw_mail_chunks`. Ne revenez à l’ancienne version qu’après avoir vérifié qu’il ne reste aucune donnée de ces messages.
:::

## Si votre site Web est réservé à un accès privé, vous pouvez désactiver cette vérification {#if-your-website-is-for-private-access-only-you-can-disable-this-check}

`DISABLE_ADMIN_PASSWORD_CHECK = true`

Configurez des contrôles d'accès indépendants pour toutes les routes Admin avant d'activer ce paramètre. Il contourne la vérification de mot de passe Admin, de sorte que quiconque peut atteindre ces routes, y compris les utilisateurs ayant accès au mot de passe du site, puisse effectuer des opérations Admin.

## Liste noire IP / Liste blanche {#ip-blacklist-whitelist}

Configurer le contrôle d'accès dans la console Admin → **Paramètres de la liste noire IP**. S'applique à : créer l'adresse, envoyer le courrier, envoyer le courrier externe API, l'enregistrement des utilisateurs et vérifier les paramètres de code.

### Liste blanche IP (mode strict) {#ip-whitelist-strict-mode}

Lorsque activé, **seulement** les IPs de liste blanche peuvent accéder à des paramètres protégés; tous les autres reçoivent 403.

- Entrées simples: correspondance exacte (pas de sous-chaîne), par exemple `1.2.3.4`
- Entrées Regex: utiliser des motifs ancrés, par exemple `^192\.168\.1\.\d+$`
- Les IPs sur la liste blanche sautent les vérifications de la liste noire
- Si la liste blanche est activée mais que la liste est vide, le serveur ignore le commutateur (défaut d'ouverture pour empêcher le verrouillage)

### Liste noire IP {#ip-blacklist}

Lorsqu'il est activé, la correspondance IP reçoit 403.

### ASN Organisation Liste noire {#asn-organization-blacklist}

Bloquer par le nom de l'ISP/fournisseur, insensible aux cas. Prise en charge de la correspondance texte ou régex.

### Empreinte du navigateur Liste noire {#browser-fingerprint-blacklist}

Bloquer les requêtes par l'en-tête `x-fingerprint` en utilisant une sous-chaîne sensible à la casse ou une expression régulière.

### Limite quotidienne de la demande {#daily-request-limit}

Le compteur quotidien par IP nécessite une liaison `KV`. Il se réinitialise à minuit UTC et retourne 429 lorsque le nombre enregistré atteint la limite configurée (1–1 000 000). Les requêtes simultanées peuvent dépasser ce nombre.
