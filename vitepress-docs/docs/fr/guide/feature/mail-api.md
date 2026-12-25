# Courriel API {#mail-api}

## Mailbox Mot de passe Validation et renouvellement JWT {#mailbox-password-jwt-validation-and-renewal}

Les API de boîte aux lettres acceptent les lettres d'identification et les sessions de mot de passe `type: "address_password_login"`, `address`, `address_id`, `iat`et `exp`. Le moteur vérifie les signatures et l'identité de la boîte aux lettres, et exige que les sessions de mot de passe soient inexpirées, publiées au plus tard à l'heure actuelle, et valides pendant au plus 30 jours.

- Les API Mailbox conservent `Authorization: Bearer <jwt>` sans migration de base de données.
- `GET /api/settings` retours `address`, `new_address_token`et le booléen `enableMailProcessing`, qui indique si la boîte aux lettres peut utiliser le service AI du site. JWT avec moins de sept jours restants reçoit un nouveau jeton de 30 jours; autrement `new_address_token` est `null`. Les lettres d'identité héritées ne sont pas renouvelées, et les sessions expirées doivent se connecter à nouveau.
- `GET /api/send_balance` renvoie `address`, `send_balance`. Champs facultatifs (`send_access_status`, `can_claim_send_balance`).
- Les clients ne doivent remplacer leur jeton actuel que lorsque `new_address_token` est non null; lorsqu'il s'agit de `null` , continuez à utiliser le jeton courant.

Le client web ne met à jour que le JWT actif d'une réponse de paramètres réussie. Le cache local conserve les chaînes de jetons et son comportement d'appendice et de lier, sans remplacer ou dédoubler les jetons historiques. Le passage à une session de cache expirée nécessite de se connecter à nouveau. Le décodage JWT est uniquement pour l'affichage de la boîte aux lettres, de la méthode de connexion et de l'expiration des jetons; l'autorisation reste sur le moteur.

Avec les deux `ENABLE_ADDRESS_PASSWORD=true` et `ADDRESS_PASSWORD_LOGIN_ONLY=true`, connexion par mot de passe, création de boîte aux lettres, et utilisateur autorisé, administrateur, et Telegram accès 30 jours de session de mot de passe JWT pour la boîte aux lettres API accès et renouvellement par des paramètres en dessous de sept jours. `ENABLE_ADDRESS_PASSWORD=false`, mot de passe login retourne 403. Avec les mots de passe boîte aux lettres activés et `ADDRESS_PASSWORD_LOGIN_ONLY=false`La création et d'autres points d'entrée autorisés délivrent des lettres d'identification legs chaque fois que le mode de mot de passe seulement est inefficace. Les sessions valides précédemment publiées restent utilisables et renouvelables. API l'accès demeure compatible. API les clients doivent remplacer leur jeton actuel seulement lorsque `new_address_token` n'est pas nul. Modifier le mot de passe de la boîte aux lettres ne révoque pas les JWT émises. Une session renouvelée avant chaque expiration n'a pas de date de fin fixe.

L'interface utilisateur conserve l'accès au jeton de session et affiche l'heure d'expiration du jeton. Les liens d'enregistrement automatique et les codes QR utilisant ce jeton expirent en même temps. Le mode mot de passe ne cache que les anciens éléments de signature, les détails de connexion et les anciennes options de commutation de boîte aux lettres. La table de gestion conserve les anciennes entrées de cache pour la suppression manuelle et cache leur action de commutation. Le sélecteur affiche toujours la boîte aux lettres courante connue.

Telegram conserve ses jetons de liaison internes permanents séparés. L'expiration n'est ignorée que pour les liaisons historiques stockées lues après l'authentification Telegram, avec signature et identité de boîte aux lettres encore cochées.

## Affichage des courriels via le courriel API {#viewing-emails-via-mail-api}

Il s'agit d'un exemple `python` utilisant la bibliothèque `requests` pour afficher les courriels.

```python
import requests

limit = 10
offset = 0
res = requests.get(
    f"https://<your-worker-address>/api/mails?limit={limit}&offset={offset}",
    headers={
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)
```

**Remarque**: `/api/mails` retourne les données RFC822 brutes par conception (par exemple `source`/`raw`) et ne garantit pas les champs parsés tels que `subject`, `text`ou `html`. Analyser la source brute du côté client (par exemple avec `mail-parser-wasm` ou `postal-mime`) si vous avez besoin de contenu de message lisible.

Pour les requêtes périodiques, utilisez `GET /api/mails?limit=20&offset=0&pagination=simple`. Le champ `results` contient au plus `limit` messages, sans calcul du total, et `hasMore` indique si une autre page est disponible. Omettez `pagination` pour recevoir le champ `count` habituel.

Les listes affichent par défaut la boîte de réception. Utilisez `GET /api/mails?limit=20&offset=0&folder=junk` pour consulter le courrier indésirable. Le paramètre `folder=junk` fonctionne aussi sur `/api/parsed_mails`, `/user_api/mails`, `/admin/mails` et `/admin/mails_unknow`. Les droits d’accès et de suppression restent inchangés. Après la migration, `is_junk` vaut `1` pour le courrier indésirable et `0` pour la boîte de réception.

[Pagination de la boîte de réception web](./mailbox#appearance-and-reading-layout)

## Résumer ou traduire un courriel {#summarize-or-translate-an-email}

Envoyer la boîte aux lettres JWT avec l'une ou l'autre demande ci-dessous. `enableMailProcessing` en `GET /api/settings` pour la disponibilité et `enableMailProcessingReadFromServer` pour le mode source. Par défaut envoyer JSON `{ "subject": "...", "text": "..." }`; les Worker vérifie la propriété du courrier sans lire ni analyser l'original.

- `POST /api/mails/:mail_id/summarize` retourne `{ "text": "..." }` .
- `POST /api/mails/:mail_id/translate` renvoie `{ "subject": "...", "text": "..." }`. Le paramètre facultatif `targetLanguage` accepte `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Sinon, la langue de `x-lang` est utilisée.

Pour HTML traduction en mode client, envoyer `html` au lieu de `text`. Lorsque la lecture du serveur est activée, envoyer `{}` pour les résumés ou `{ "format": "html" }` pour la traduction (utiliser `"text"` pour traduire seulement la partie en texte simple). Worker lit l'email stocké et ignore le sujet et le corps fournis par le client. Lire le retour `html` ou `text` champ: un HTML la demande revient à `text` si le courriel stocké n'a pas HTML partie. Le navigateur applique ses filtres de sécurité email habituels sans comparer la mise en page ou les liens avec l'original. **Afficher l'original** pour revenir.

Les résultats ne sont ni mis en cache ni maintenus. [configuration du service AI du site](./ai-extract#mail-processing).

Les résumés et les traductions partagent une limite de sortie de 8 192 jetons. Les requêtes du navigateur et celles du Worker vers les modèles externes ont chacune un délai maximal de 120 secondes. La limite d’entrée reste inchangée.

## Adresse de courrier d'administration API {#admin-mail-api}

Prise en charge du filtre `address`

```python
import requests

url = "https://<your-worker-address>/admin/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**Remarque**: `/admin/mails` suit la même conception que `/api/mails`: il retourne brut stocké MIME données. Si vous avez besoin d'un sujet/corps lisible, analysez le contenu brut du côté client.

**Remarque**: Le filtrage des mots clés a été supprimé du moteur API. Si vous avez besoin de filtrer les courriels par le contenu, veuillez utiliser l'entrée de filtre frontend dans l'interface utilisateur, qui filtre la page actuellement affichée.

## État de lecture du courriel API {#mail-read-status-api}

Activer `ENABLE_MAIL_READ_STATUS` et mettre à jour la base de données d'abord. Le courrier historique a `is_unread = NULL` et est traité comme lu; le nouveau courrier a `is_unread = 1` . Ouvrir le courrier non lu de la liste des courriels Web le marque comme lu, et sa vue de détail peut changer l'état manuellement.

- `PATCH /api/mails/:id/read` : définissez un message appartenant à l'adresse actuelle; utilisez `{ "isUnread": true }` pour non lu ou `{ "isUnread": false }` pour lire

## Admin Obtenir le courrier API {#admin-get-mail-api}

Récupérer un seul courriel par l'identifiant de courrier sans boîte aux lettres JWT . Authentifier avec `x-admin-auth` .
La réponse correspond à une entrée retournée par `/admin/mails` : le contenu brut compressé par gzip est décompressé dans `raw` , et `raw_blob` est exclu.

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers)

print(response.json())
```

## Admin Supprimer le courriel API {#admin-delete-mail-api}

Supprimer un seul courriel par l'identifiant de courrier.

```python
import requests

mail_id = 1
url = f"https://<your-worker-address>/admin/mails/{mail_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Admin Supprimer l'adresse API {#admin-delete-address-api}

Supprimer une adresse électronique par l'identifiant d'adresse (efface également les courriels associés, les permissions de l'expéditeur et les liaisons utilisateur).

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/delete_address/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Admin Effacer la boîte de réception API {#admin-clear-inbox-api}

Vide la boîte de réception de l’adresse désignée par son identifiant. Le courrier indésirable est conservé.

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_inbox/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Admin Effacer les éléments envoyés API {#admin-clear-sent-items-api}

Effacer tous les courriels envoyés pour une adresse par identifiant d'adresse.

```python
import requests

address_id = 1
url = f"https://<your-worker-address>/admin/clear_sent_items/{address_id}"

headers = {
        "x-admin-auth": "<your-Admin-password>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.delete(url, headers=headers)

print(response.json())
```

## Messagerie de l'utilisateur API {#user-mail-api}

::: warning Remarque : Utilisateur JWT vs Adresse JWT
Ces paramètres utilisent une **Utilisateur JWT** (obtenu par `/user_api/login` après enregistrement), avec `x-user-token` header. La liaison d'une adresse nécessite également une adresse JWT dans la même demande.

**Ne confondez pas avec l'adresse JWT**:
- Adresse JWT utilise `Authorization: Bearer <jwt>` pour accéder aux paramètres `/api/*`
- L'utilisateur JWT utilise `x-user-token: <jwt>` pour accéder aux paramètres `/user_api/*`
:::

### Reliure une adresse électronique à un compte utilisateur {#bind-an-email-address-to-a-user-account}

Le reliure associe une boîte aux lettres existante au compte utilisateur actuellement connecté afin qu'il puisse être géré dans le centre utilisateur. Telegram les fixations, voir [Telegram Bot](./telegram.md#per-user-mail-push).

`POST /user_api/bind_address` nécessite les deux identifiants :

| En-tête | Valeur |
| --- | --- |
| `x-user-token` | L'utilisateur du compte courant JWT , à partir du champ `jwt` retourné par `POST /user_api/login` |
| `Authorization` | `Bearer <Address-JWT>`, en utilisant `jwt` retournés lorsque [créer une boîte aux lettres](./new-address-api.md) ou l'adresse JWT obtenu après connexion à la boîte aux lettres |

Aucun organisme de demande n'est requis. L'identité de l'utilisateur et de la boîte aux lettres provient de ces deux JWT; `user_id`, `address_id`, et les adresses e-mail ne peuvent pas être fournies par l'organisme de demande . Inclure `x-custom-auth` si le site nécessite un mot de passe d'accès.

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/bind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        "Authorization": "Bearer <your-address-JWT>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"success": True}
```

Success retourne `{"success": true}` ; reliant la même adresse au même utilisateur réussit également. Une adresse déjà liée à un autre utilisateur ou à un utilisateur qui a atteint sa limite d'adresses se traduit par 400.

### Liste d'adresses solides {#bound-address-list}

`GET /user_api/bind_address` utilise la pagination côté serveur et accepte ces paramètres de requête :

Les requêtes sans paramètres de pagination retournent la première page par défaut. La saisie de toutes les adresses liées dans une seule requête n'est pas prise en charge.

| Paramètre | Par défaut | Désignation des marchandises |
| --- | --- | --- |
| `limit` | `20` | Taille des pages, de 1 à 100 |
| `offset` | `0` | Pagination offset |
| `query` | Vide | Filtre de mots-clés optionnel pour les adresses liées de l'utilisateur actuel; au plus 100 caractères, sans `%` ou `_` (les requêtes non valides retournent 400) |

Le tableau `results` ne contient que la page courante. Le total filtré n'est interrogé que lorsque `offset=0` ; les pages ultérieures renvoient `count: 0` , de sorte que les clients doivent conserver le total de la première page.

```python
import requests

url = "https://<your-worker-address>/user_api/bind_address"
headers = {
    "x-user-token": "<your-user-JWT-token>",
    # "x-custom-auth": "<your-site-password>",  # Only for password-protected sites.
}
querystring = {
    "limit": "20",
    "offset": "0",
}
response = requests.get(url, headers=headers, params=querystring)
print(response.json())
```

### Obtenir une adresse JWT pour une boîte aux lettres Bound {#get-an-address-jwt-for-a-bound-mailbox}

`GET /user_api/bind_address_jwt/:address_id` utilise l'utilisateur JWT et ne retourne que les identifiants pour les boîtes aux lettres liées à l'utilisateur actuel. Obtenir `address_id` de `results[].id` dans la liste d'adresses liée ci-dessus. Utilisez le retour `jwt` comme `Authorization: Bearer <jwt>` pour `/api/*` Les paramètres de la boîte aux lettres.

```python
import requests

address_id = 1
response = requests.get(
    f"https://<your-worker-address>/user_api/bind_address_jwt/{address_id}",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
)
print(response.json())  # {"jwt": "..."}
```

### Débrancher une adresse électronique {#unbind-an-email-address}

`POST /user_api/unbind_address` utilise l'utilisateur JWT avec un corps de `{"address_id": 1}` et renvoie `{"success": true}` en cas de succès. Il supprime seulement l'association de l'utilisateur actuel avec la boîte aux lettres, sans supprimer la boîte aux lettres ou ses messages ou révoquer les JWT d'adresse émises.

```python
import requests

response = requests.post(
    "https://<your-worker-address>/user_api/unbind_address",
    headers={
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-site-password>",
    },
    json={"address_id": 1},
)
print(response.json())  # {"success": True}
```

### Liste de courriels de l'utilisateur {#user-mail-list}

Prise en charge du filtre `address`

```python
import requests

url = "https://<your-worker-address>/user_api/mails"

querystring = {
    "limit":"20",
    "offset":"0",
    # address is optional parameter
    "address":"xxxx@awsl.uk"
}

headers = {
        "x-user-token": "<your-user-JWT-token>",
        # "x-custom-auth": "<your-website-password>", # If private site password is enabled
    }

response = requests.get(url, headers=headers, params=querystring)

print(response.json())
```

**Remarque**: `/user_api/mails` retourne également du contenu RFC822 brut de stockage; analysez-le dans votre client pour extraire `subject`, `text`et `html`.

**Remarque**: Le filtrage des mots clés a été supprimé du moteur API. Si vous avez besoin de filtrer les courriels par le contenu, veuillez utiliser l'entrée de filtre frontend dans l'interface utilisateur, qui filtre la page actuellement affichée.

## Obtenez un jeton avec une adresse de boîte aux lettres et un mot de passe {#get-a-token-with-a-mailbox-address-and-password}

Avec `ENABLE_ADDRESS_PASSWORD=true` , envoyez `POST /api/address_login` au Worker . Vous n'avez pas besoin d'un JWT existant pour cette requête.

```http
POST /api/address_login
Content-Type: application/json

{
  "email": "mailbox@example.com",
  "password": "<lowercase hexadecimal SHA-256 hash of the mailbox password>"
}
```

Utiliser l'adresse complète de la boîte aux lettres comme `email`. Hash le mot de passe UTF-8 une fois avec SHA-256 et envoyer le résultat hexadécimal 64 caractères `password`, pas le mot de passe en texte simple ou un hash du hash. Si global Turnstile est activé, aussi envoyer `cf_token` dans le JSON body. Si un mot de passe de site privé est configuré, inclure le `x-custom-auth` en-tête.

Une réponse réussie contient `{ "jwt": "...", "address": "mailbox@example.com" }`. Envoyer le retour `jwt` dans le `Authorization: Bearer <jwt>` en-tête de la boîte aux lettres suivante API les demandes, telles que `GET /api/settings`. Protégez le mot de passe hash et JWT comme vous le feriez un mot de passe.

Avec `ADDRESS_PASSWORD_LOGIN_ONLY=true` , le jeton est valide 30 jours après l'émission, et non 30 jours d'inactivité. Sinon, le mot de passe login retourne un titre de créance historique sans expiration fixe de 30 jours.
