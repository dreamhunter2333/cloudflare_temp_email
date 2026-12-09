# Codes de révocation {#redemption-codes}

Définissez `ENABLE_REDEEM_CODE = true` pour activer la page autonome `/redeem` pour la validation de code et l'exécution des prestations. Les paiements, les commandes, les stocks et les cartes émettrices restent en dehors de ce projet. Les codes générés dans Admin peuvent être exportés vers une plateforme de vente externe. Lorsque la page est désactivée, l'entrée, le menu Admin et les API connexes ne sont pas disponibles.

En option, définissez `REDEEM_CODE_URL` sur la page externe où les utilisateurs obtiennent des codes. La page de rachat masque ce lien lorsque la variable est déconnectée.

## Récupérer un code {#redeem-a-code}

- Ouvrez la page de rédemption du site, entrez le code et cherchez-le.
- Examiner l'avantage et la destination avant de confirmer.
- Un code peut accorder un rôle, des crédits d'envoi de boîte aux lettres ou une boîte aux lettres personnalisée.

[![Formulaire de remboursement indiquant les trois types de prestations disponibles](/screenshots/redeem-user-en.webp)](/screenshots/redeem-user-en.webp)

## Base de données {#database}

Exécutez la migration de la base de données à partir de la page de la base de données Admin après la mise à jour. Les fichiers de migration et `db/schema.sql` sont la source de vérité pour la structure de la table.

Lorsque Admin crée des codes, Worker Utilisations `crypto.randomUUID()` pour générer des codes UUID v4 sans préfixe fixe. `code` stocke le code de rachat en texte clair sensible à la casse afin que les exportations Admin puissent contenir des codes utilisables. `redeem_type` sélectionne le gestionnaire d'entreprise, et `value` est une chaîne de caractères simple analysée par ce gestionnaire. `redeemed`, `result`, et l'horodatage de la rédemption. `result` stocke les JSON résultat de rachat crypté avec AES-256-GCM en utilisant une clé dérivée de `JWT_SECRET`. Chaque code nécessite un futur `expires_at`; arrêt du rachat et de la récupération des résultats après son expiration. `JWT_SECRET` invalide à la fois les identifiants d'adresse existants et les résultats de rachat enregistrés.

La plate-forme externe ne vend et distribue que les codes exportés d'Admin. Ce projet ne traite pas les paiements, les commandes ou les stocks.

## Avantages sociaux {#supported-benefits}

### Avantages liés au rôle {#role-benefits}

```text
redeem_type = role
value = vip
```

Le rôle doit exister dans `USER_ROLES` et ne peut pas égaler `ADMIN_USER_ROLE`. Redemption applique tous les préfixes, domaines, adresses-comptes et privilèges d'envoi configurés pour ce rôle. Configurer un rôle avec `prefix: ""` pour les adresses permanentes sans préfixes.

La rédemption refuse d'écraser un rôle existant qui diffère à la fois des rôles par défaut et des rôles cibles, laissant le code inutilisé. Cette vérification s'applique également aux rédemptions simultanées de différents rôles. Lorsque les utilisateurs connectés se rachètent, la page rafraîchit leur configuration de rôle et leur jeton d'accès.

### Envoi de crédits {#sending-credits}

```text
redeem_type = send_balance
value = 100
```

Cela ajoute à `address_sender.balance` pour l'adresse cible inscrite sur la page de rachat. Les boîtes aux lettres sans enregistrement d'expéditeur reçoivent d'abord `DEFAULT_SEND_BALANCE` , puis les crédits rachetés ; les enregistrements existants ne reçoivent pas de crédits par défaut à nouveau. Les crédits appartiennent à une adresse email.

### Boîte aux lettres personnalisée {#custom-mailbox}

```text
redeem_type = address_prefix_once
value = vip
```

`value` accepte les lettres et les chiffres minuscules, ou il peut être vide, et doit laisser au moins un caractère sous `MAX_ADDRESS_LEN` pour l'entrée de l'utilisateur. Le module de rachat le prépend directement à l'entrée de l'utilisateur, puis crée l'adresse avec le préfixe système désactivé; le nom d'adresse configuré régex et la liste de blocs s'appliquent toujours. Une valeur vide crée donc une adresse sans préfixe. Le premier rachat crée une adresse et écrit la réponse complète à `result` sous forme chiffrée. La page affiche uniquement l'adresse et les justificatifs; elle ne change pas ou ne lie pas automatiquement la boîte aux lettres. D'autres rachats avant expiration renvoient le même résultat complet. Si le nettoyage de l'adresse temporaire supprime sa ligne, le résultat n'est plus disponible et le système ne recrée pas l'adresse.

## Administrateur {#admin}

La page de code de rachat Admin filtre par un type à la fois et affiche les colonnes d'affaires spécifiques au type. La génération et l'exportation des lots utilisent tous les deux le type actuellement sélectionné. Les codes d'un lot partagent leur valeur de bénéfice, l'état activé et l'expiration, avec une limite de 500 codes UUID v4 par lot.

L'exportation CSV est également limitée à un type par opération et contient des codes en texte simple utilisables. La boîte de dialogue d'exportation nécessite une limite de ligne, plafonnée à 10 000.

L'exportation CSV ordinaire peut inclure une boîte aux lettres rachetée , JWT ou mot de passe.

## API {#api}

| Point d'arrivée | Objet |
| --- | --- |
| `POST /redeem_api/query` | Demander le type, la valeur et l'état d'un code |
| `POST /redeem_api/result` | Récupérer le résultat d'un code racheté non expiré |
| `POST /redeem_api/redeem` | Créer une adresse, mettre à jour un rôle ou ajouter des crédits d'envoi |

Un mot de passe d'accès au site configuré prend toujours la priorité. Les paramètres utilisent également des contrôles de limitation du taux d'IP et d'accès. Les écritures des entreprises de rôles et de crédit sont consommées atomiquement une fois. La première demande d'adresse spéciale réussie corrige son résultat complet, qui reste récupérable jusqu'à l'expiration.

La limitation du taux IP s'applique lorsque la liaison `RATE_LIMITER` est configurée et que Cloudflare fournit l'IP client.

Les résultats de requêtes avec `POST /redeem_api/result` sont activés et inexpirés. Chaque réponse contient `type` et les champs ci-dessous.

- `role`: `user_email`, `role`.
- `send_balance`: `address`, `amount`.
- `address_prefix_once` : `address` , `jwt` , `password` (facultatif). La boîte aux lettres doit toujours exister. Si elle a été supprimée, le paramètre résultat retourne HTTP 400.

Une nouvelle requête `POST /redeem_api/redeem` ne renvoie la réponse complète enregistrée que pour une boîte mail personnalisée qui existe toujours. Si un code de rôle ou de crédits d’envoi a déjà été utilisé, une nouvelle tentative renvoie HTTP 400.

## Ajout de types de prestations {#adding-benefit-types}

Pour ajouter un avantage, enregistrez un nouveau gestionnaire `redeem_type` avec une validation stricte `value`, un aperçu sécurisé et sa logique d'affaires. La table `redeem_codes` n'a pas besoin de changer.
