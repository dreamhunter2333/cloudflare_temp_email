
# Configurer l'envoi d'email {#configure-email-sending}

Pour envoyer des messages depuis ce projet, configurez au moins une des méthodes suivantes. Les méthodes peuvent coexister; le système sélectionne un canal pour chaque requête en utilisant la priorité dans la section suivante.

| Méthode | Meilleur pour | Configuration requise | Caractéristiques |
|--------|----------|------------------------|-----------------|
| Raccordement Cloudflare `send_email` | Déploiements utilisant déjà le service d'email Cloudflare qui veulent moins de dépendances tierces | La liaison `SEND_MAIL` et un domaine expéditeur à bord du service de messagerie; un `SEND_MAIL_DOMAINS` non vide restreint les domaines expéditeurs uniquement pour le canal de repli | Intégration directe Worker; l'envoi arbitraire-bénéficiaire nécessite les travailleurs payés |
| Resend API | Adopter rapidement un service d'envoi géré | `RESEND_TOKEN` ou un domaine spécifique `RESEND_TOKEN_<DOMAIN>` , plus un domaine d'envoi vérifié dans Resend | Configuration simple; les quotas et les restrictions dépendent du plan Resend |
| SMTP | Services SMTP existants ou infrastructure d'envoi autogérée | `SMTP_CONFIG` | Le plus personnalisable ; vous maintenez le service, les références et la connectivité |

::: tip Recommandation
Utilisez la liaison Cloudflare `send_email` comme canal d'envoi par défaut. Sur Workers Paid, liez `SEND_MAIL` et à bord du domaine de l'expéditeur au service de messagerie, puis les domaines de l'expéditeur autorisés peuvent envoyer directement à n'importe quelle adresse externe. Avec l'envoi de courrier électronique seulement, vous pouvez envoyer gratuitement uniquement aux adresses de destination vérifiées dans le compte.

Les travailleurs rémunérés comprennent 3 000 messages par mois, puis 0,35 $ par 1 000 messages.
:::

## Priorité d'envoi du canal {#send-channel-priority}

Chaque `/api/send_mail` demander des canaux de correspondance en ordre; **le premier coup envoie**:

| Ordre | État | Chaîne | Solde des retenues |
|-------|-----------|---------|----------------|
| 1 | `SEND_MAIL` liée **PAYS** receveur en `verifiedAddressList` | Reliure Cloudflare (mode compatible) | Non en cas de succès direct |
| 2 | Jeu `RESEND_TOKEN` ou `RESEND_TOKEN_<DOMAIN>` | Resend API | Oui |
| 3 | `SMTP_CONFIG` a une entrée pour le domaine courant | expéditeur-travailleur SMTP | Oui |
| 4 | `SEND_MAIL` domaine lié et expéditeur autorisé par `SEND_MAIL_DOMAINS` , ou la liste est non définie/vide (aucun de ces éléments) | **Cloudflare liant (primaire recommandé)** | Oui |
| — | Aucune de ces mesures | Jetons | — |

> [!NOTE]
> Renseignez dans le secret Worker `SEND_MAIL_FALLBACK_PROVIDERS` un tableau JSON ordonné, par exemple `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]`. Chaque entrée contient son propre jeton Resend ou une configuration SMTP par domaine au format `SMTP_CONFIG`. En cas d’échec, les entrées suivantes sont essayées dans l’ordre jusqu’au premier succès. Un délai de réponse dépassé après acceptation peut entraîner un double envoi. Les envois de secours réussis suivent les règles habituelles de débit du solde.
>
> Ajoutez `"domains":["example.com"]` à une entrée Resend de secours pour exiger une correspondance exacte du domaine de l’expéditeur, sans tenir compte de la casse ni des espaces en début et fin de chaîne. Sans `domains`, tous les domaines sont acceptés. Avec `[]`, cette entrée est ignorée.
>
> Dans les paramètres utilisateur de l’administration, conservez l’expéditeur principal et ajoutez les adresses de secours dans l’ordre sous **Expéditeurs de vérification de secours**. Utilisez un domaine d’envoi configuré pour chaque adresse. Chaque tentative utilise le même code de vérification. Toute personne ayant accès aux messages envoyés de la boîte utilisée peut lire le code. Les e-mails de vérification du système comptent dans le quota global sans débiter le solde de l’adresse d’envoi.

## Utilisation de la liaison Cloudflare `send_email` (Recommandé) {#using-the-cloudflare-send-email-binding-recommended}

Disponible uniquement lors du déploiement via CLI . Ajouter à `wrangler.toml` :

```toml
# Send emails via the Cloudflare send_email binding
send_email = [
   { name = "SEND_MAIL" },
]
```

> [! Avertissement] Important
> La dénomination de liaison doit être: `SEND_MAIL` — différents de Cloudflare's officiel `SEND_EMAIL` exemple.

Après les étapes suivantes, vous pouvez envoyer directement à n'importe quelle adresse externe :

1. À bord du domaine de l'expéditeur dans le service d'email dans le tableau de bord Cloudflare (l'envoi arbitraire-bénéficiaire nécessite des travailleurs payés)
2. Ajouter la liaison `send_email` ci-dessus à `wrangler.toml`
3. Déployer le Worker

Aucune valeur supplémentaire n'est requise par défaut. Pour limiter le canal de repli, définissez `SEND_MAIL_DOMAINS` à une valeur valide JSON tableau tel que `["example.com"]`. Un tableau non vide n'autorise que les domaines de l'expéditeur répertoriés ; le laisser déréglé ou vide permet tous les domaines. JSON valeur est analysée comme une liste vide et permet donc également tous les domaines, donc n'utilisez pas une valeur nue comme `example.com`.

## Envoyer des courriels en utilisant Resend {#send-emails-using-resend}

Inscrivez-vous à `https://resend.com/domains` et ajoutez les enregistrements DNS selon les instructions.

> [!WARNING] DNS enregistrer le statut de mandataire sur Cloudflare
> Resend Vérification du domaine Enregistrements CNAME **doit être fixé à DNS- seulement** (nuage gris) dans
> le tableau de bord Cloudflare DNS. Les enregistrements proxiés (nuage orange) empêcheront Resend de
> la vérification complète, et une seule tentative ratée peut prendre plusieurs heures avant
> Reessayer devient disponible. Voir [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515).

Si votre fournisseur DNS ajoute automatiquement la zone pour enregistrer des noms, entrez le nom relatif à la zone. Par exemple, utilisez `a` dans la zone `b.example.com` pour un enregistrement nommé `a.b.example.com` . Après avoir ajouté un enregistrement MX, vérifiez le nom publié :

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

Créez un `api key` sur la page `API KEYS`.

Ensuite, exécutez la commande suivante pour ajouter `RESEND_TOKEN` à des secrets :

> [!NOTE]
> Si vous trouvez cela gênant, vous pouvez aussi le mettre directement en texte simple sous `[vars]` dans `wrangler.toml` , mais ce n'est pas recommandé

Si vous avez déployé via l'interface utilisateur, vous pouvez l'ajouter sous `Variables and Secrets` dans l'interface interface utilisateur Cloudflare.

```bash
# Switch to worker directory
cd worker
wrangler secret put RESEND_TOKEN
```

Si vous avez plusieurs domaines avec différents `api keys` , vous pouvez ajouter plusieurs secrets dans `wrangler.toml` , nommé `RESEND_TOKEN_` + `<UPPERCASE DOMAIN WITH . REPLACED BY _>` , par exemple:

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## Envoyer des courriels en utilisant SMTP {#send-emails-using-smtp}

Le format de l'information `SMTP_CONFIG` est la suivante. **La clé doit être votre propre domaine d'envoi**, et la valeur est SMTP La configuration.

Pour SMTP détails du format de configuration, se référer à [zou-yu/travailleur-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

> [! Avertissement] Important
> Les JSON clé (par exemple: `your-domain.com` dans l'exemple ci-dessous) doit être remplacé par **votre propre domaine** — le domaine configuré dans `DOMAINS` variable.
> C'est l'une des erreurs de configuration les plus courantes. Ne copiez pas directement le domaine exemple.

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

**Référence du champ :**

| Champ | Désignation des marchandises |
|-------|-------------|
| clé (par exemple `your-domain.com`) | Votre domaine d'envoi doit correspondre à un domaine configuré dans `DOMAINS` |
| `host` | Adresse du serveur SMTP, par exemple `smtp.mailgun.org` , `smtp.gmail.com` , ou votre serveur SMTP auto-organisé |
| `port` | Port SMTP, typiquement `465` (SSL) ou `587` (STARTTLS) |
| `secure` | Indique s'il faut utiliser SSL/TLS. Régler à `true` pour le port 465, `false` pour le port 587 |
| `authType` | Méthode d'authentification, typiquement `["plain", "login"]` |
| `credentials.username` | Nom d'utilisateur de connexion du serveur SMTP |
| `credentials.password` | Mot de passe de connexion du serveur SMTP |

Si vous avez **plusieurs domaines** utilisant différents SMTP services, ajouter plusieurs clés dans la même JSON:

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

Ensuite, exécutez la commande suivante pour ajouter `SMTP_CONFIG` à des secrets :

> [!NOTE]
> Si vous trouvez cela gênant, vous pouvez aussi le mettre directement en texte simple sous `[vars]` dans `wrangler.toml` , mais ce n'est pas recommandé

Si vous avez déployé via l'interface utilisateur, vous pouvez l'ajouter sous `Variables and Secrets` dans l'interface interface utilisateur Cloudflare.

```bash
# Switch to worker directory
cd worker
wrangler secret put SMTP_CONFIG
```

## Comptes d'utilisateur, boîtes aux lettres, adresses électroniques et autorisation d'envoi {#user-accounts-mailboxes-email-addresses-and-send-permission}

Ces concepts sont liés, mais ils identifient différents objets:

| Concept | Désignation des marchandises |
|---------|-------------|
| Compte utilisateur | Se connecter au centre utilisateur et peut relier et gérer plusieurs boîtes aux lettres. L'e-mail de compte n'est pas automatiquement une adresse d'envoi ou de réception |
| Boîte aux lettres | L'objet orienté vers l'utilisateur qui contient une boîte de réception, un courriel envoyé, une capacité d'envoi et des paramètres de boîte aux lettres |
| Adresse électronique | La valeur concrète qui identifie une boîte aux lettres, comme `name@example.com` . La boîte aux lettres actuelle est authentifiée par son Adresse JWT |
| Envoyer l'autorisation et l'équilibre | Comptabilisation des autorisations et des soldes en `address_sender` sont gérées de manière indépendante **par adresse électronique**; rôles d'utilisateur configurés par `NO_LIMIT_SEND_ROLE` peut contourner les contrôles de balance des adresses |

Plusieurs adresses e-mail liées au même compte utilisateur ne partagent donc pas la permission ou l'équilibre d'envoyer. Pour demander la permission d'une adresse:

1. Passez à la boîte aux lettres qui doit envoyer des courriels
2. Ouvrir la **Envoyer un courriel** page
3. Cliquez sur **Demander l'accès**

La requête n'affecte que l'adresse sélectionnée à ce moment-là. Après avoir passé à une autre adresse, vérifiez son propre solde et demandez l'autorisation séparément si nécessaire. Une adresse e-mail peut également contenir l'autorisation d'envoyer sans être liée à un compte utilisateur.

## Mécanisme d'équilibre des envois {#send-balance-mechanism}

Une adresse e-mail a besoin de son propre solde d'envoi pour envoyer des emails. Le mécanisme d'équilibre fonctionne comme suit:

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

Avec ces paramètres, une boîte associée reçoit 5 crédits une seule fois si elle ne possède aucune fiche d’autorisation d’envoi. Une demande en attente bloque aussi cette attribution. Les attributions automatiques sont validées et les demandes manuelles restent en attente. Supprimer la boîte conserve la fiche existante comme révoquée, désactive l’envoi et remet le solde à zéro. Une boîte recréée peut demander une nouvelle validation avec un solde nul. Seule la suppression de la fiche par un administrateur rétablit le droit aux crédits initiaux.

1. **Auto-initialisation du quota par défaut**: Quand `DEFAULT_SEND_BALANCE > 0`, le système initialise automatiquement le quota par défaut lorsque l'utilisateur ouvre la page d'envoi ou appelle le send-mail API pour la première fois
2. **Demande manuelle**: Si `DEFAULT_SEND_BALANCE = 0`, passer à l'adresse e-mail cible dans la façade et cliquer **Demander l'accès** pour créer un enregistrement en attente d'accès à l'adresse actuelle
3. **Envoi illimité**: Les méthodes suivantes peuvent contourner les contrôles de balance :
   - Ajouter l'adresse à la "liste d'adresses sans limite d'envoi" dans la console d'administration
   - Configurer la variable d'environnement `NO_LIMIT_SEND_ROLE` pour spécifier les rôles qui peuvent être envoyés sans limites

> [!NOTE]
> Le code ajoute des crédits à la boîte cible. Une boîte admissible sans fiche reçoit d’abord les crédits initiaux. Si la suppression a révoqué une fiche existante, seuls les crédits échangés sont activés après recréation. Seul un administrateur peut lever une suspension administrative.
>
> Un envoi direct réussi en mode de compatibilité compte dans les limites d’envoi sans débiter le solde. Pour les expéditeurs soumis au contrôle du solde, les envois réussis via les niveaux 2 à 4 ou un canal de secours sont débités.
>
> Les limites d'envoi s'appliquent à **Tous** envoyer des canaux, y compris admin envoyer des paramètres.
>
> Les fenêtres quotidiennes et mensuelles sont calculées en **UTC**.
>
> La mise en œuvre actuelle des limites est la suivante : **Garde souple**. Il convient pour le contrôle régulier des quotas, mais il ne doit pas être traité comme un seuil strict de coûts d'arrêt difficile en cas d'erreurs de base de données ou de degré élevé de concordance.

## Envoyer des courriels à des adresses de transfert certifiées sur Cloudflare {#send-emails-to-authenticated-forwarding-addresses-on-cloudflare}

Cas d'utilisation typique : domaines non embarqués ou utilisateurs de travailleurs de plain-pied.

Dans ce mode de compatibilité, le courrier est envoyé via la liaison `SEND_MAIL` uniquement lorsque le destinataire est dans l'admin `Verified Address List` .
