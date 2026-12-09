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

## Liste de blocs de l'expéditeur d'emails reçus {#received-email-sender-blocklist}

Ouvrir **Gestion de la boîte aux lettres → Paramètres de la boîte aux lettres globale** et trouver **Bloquer les mots-clés pour recevoir les courriels**.

Le Worker vérifie chaque mot-clé comme une sous-chaîne sensible à la casse de l'expéditeur d'enveloppe SMTP et chaque adresse e-mail analysée à partir de l'en-tête `From`. Les noms d'affichage sont ignorés. Un match rejette le message avant l'analyse, le stockage ou la transmission du corps, de sorte qu'il n'entre jamais dans un dossier de poubelle ou de quarantaine.

**Mots-clés de bloc d'adresse pour les utilisateurs (l'administrateur peut sauter)** s'applique séparément aux noms d'adresses lors de la création des boîtes aux lettres.

L'enregistrement d'une liste de blocs d'expéditeurs non vide dans la console Admin nécessite une `KV` Sans elle, la API retourne HTTP 400. Pour un déploiement sans KV, définir le Worker variable environnementale [`BLACK_LIST`](../worker-vars#email-reception-related-variables) à une liste de mots-clés séparés par des virgules. Il utilise les mêmes règles d'appariement.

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
