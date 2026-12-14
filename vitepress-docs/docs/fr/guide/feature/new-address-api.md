# Créer une nouvelle adresse e-mail API {#create-new-email-address-api}

::: warning Remarque : Adresse JWT vs utilisateur JWT
Cette page décrit **Adresse JWT**, qui est différent de **Utilisateur JWT**:

- **Adresse JWT**: Renvoyé lors de la création d'une boîte aux lettres via `/api/new_address` ou `/admin/new_address`
  - Utiliser l'en-tête `Authorization: Bearer <jwt>`
  - Accédez aux paramètres `/api/*` (voir les mails, supprimer les mails, etc.)

- **Utilisateur JWT**: Obtenu par `/user_api/login` ou `/user_api/register`
  - Utiliser l'en-tête `x-user-token: <jwt>`
  - Accès aux paramètres `/user_api/*` (gestion du compte utilisateur)

**Ne confondez pas ces deux-là JWT Des types !**
:::

## Créer une adresse e-mail via Admin API {#create-email-address-via-admin-api}

C'est un exemple de `python` utilisant la bibliothèque `requests` pour envoyer des courriels.

```python
import requests

res = requests.post(
    # Replace xxxx.xxxx with your worker domain
    "https://xxxx.xxxx/admin/new_address",
    json={
        # Enable prefix (True/False)
        "enablePrefix": True,
        "name": "<email_name>",
        "domain": "<email_domain>",
        # Optional: ISO 8601 string or epoch ms; omit or null for never expiring
        # "expiresAt": "2030-12-31T23:59:59Z",  # Replace with a future date when using expiry.
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        # "x-custom-auth": "<your_website_password>", # If private site password is enabled
        "Content-Type": "application/json"
    }
)

# Returns {"jwt": "<Jwt>", "address": "<email_address>", "address_id": 123}
print(res.json())
```

### Noms aléatoires et préfixes personnalisés

- Envoyez `randomNameLength` sous forme d’entier de 1 à 30 à la place de `name`. La partie générée contient exactement ce nombre de lettres minuscules. Le Worker réessaie si l’adresse existe déjà.
- Définissez `enablePrefix` à `true` et envoyez `customPrefix` pour remplacer le préfixe du site pour cette requête. Le préfixe accepte 1 à 34 lettres ASCII, chiffres, tirets ou tirets bas. Il est débarrassé des espaces extérieurs, converti en minuscules et accolé au nom.

### Temps d'expiration optionnel ( `expiresAt` ) {#optional-expiration-time-expiresat}

Cette fonction est contrôlée par `ENABLE_ADDRESS_EXPIRY` (par défaut `false` ) :
- **Migrer avant de permettre**: Les déploiements existants doivent `v0.0.11` la migration des bases de données (`Admin -> Quick Setup -> Database -> Migrate Database`, `POST /admin/db_migration`ou `db/2026-11-18-address-expires-at.sql`) **avant** réglage `ENABLE_ADDRESS_EXPIRY = true`. Pour une base de données existante sans enregistrement de version, vérifiez son schéma réel et appliquez l'ancien manquant SQL patchs avant l'exécution `POST /admin/db_migration`. Appliquer la migration complète pour votre Worker libération avant d'autoriser l'expiration. SQL fichier `db/2026-11-18-address-expires-at.sql` est seulement le correctif d'expiration pour `v0.0.10` et n'enregistre pas une nouvelle version de schéma.
- **Lorsque la fonction est désactivée** : si `ENABLE_ADDRESS_EXPIRY` vaut `false` (par défaut), les contrôles d’expiration sont masqués et la vérification et le nettoyage sont suspendus, sans effacer les valeurs `expires_at` déjà enregistrées. Dans ce cas, ce contrôle renvoie `403` si `expiresAt` est fourni avec une valeur autre que `null`.

Lorsque `ENABLE_ADDRESS_EXPIRY = true` , `/api/new_address` et `/admin/new_address` acceptent le champ optionnel `expiresAt` :
- Omettre ou passer `null` (par défaut) de sorte que l'adresse n'expire jamais.
- `expiresAt` : indiquez une date future en millisecondes depuis l’époque Unix ou au format ISO 8601 étendu avec un fuseau horaire explicite (par exemple `"2030-12-31T23:59:59Z"`). Le format de base de données `YYYY-MM-DD HH:mm:ss` est également accepté et interprété en UTC. La date doit précéder `2100-01-01T00:00:00Z`. L’interface convertit la durée sélectionnée dans ce champ lors de l’envoi.
- À l’expiration, la connexion et les opérations authentifiées sur la boîte sont immédiatement refusées. L’expiration seule ne bloque pas la réception ; `blockReceiveUnknowAddressEmail` ne considère pas l’adresse comme inconnue avant sa suppression par le nettoyage.
- La suppression effective des adresses expirées et leurs mails se produisent dans des lots délimités pendant la cron programmée (`expiredAddress`) lorsque `[triggers]` `crons` est activé dans `wrangler.toml` (commenté par défaut dans `wrangler.toml.template`), donc le délai exact de retrait dépend de votre calendrier de cron et de l'état d'avancement de l'arriéré.

### Créer une adresse de boîte aux lettres sous-domaine {#create-a-subdomain-mailbox-address}

Si votre domaine de base est déjà configuré dans `DOMAINS` / `DEFAULT_DOMAINS` / `USER_ROLES` , et
`ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` est activé (il peut également être toggled dans le panneau d'administration),
les API create-address peuvent accepter les sous-domaines directement :

```python
import requests

res = requests.post(
    "https://xxxx.xxxx/admin/new_address",
    json={
        "enablePrefix": True,
        "name": "project001",
        "domain": "team.example.com",
    },
    headers={
        'x-admin-auth': "<your_website_admin_password>",
        # "x-custom-auth": "<your-site-password>",  # Only for password-protected sites.
        "Content-Type": "application/json"
    }
)
```

- Si `example.com` est un domaine de base autorisé, `team.example.com` et `dev.team.example.com` peuvent correspondre avec succès
- Des domaines similaires comme `badexample.com` sera **pas** être traités comme suit: `example.com`
- C'est différent de `RANDOM_SUBDOMAIN_DOMAINS`: voici l'appelant **précise explicitement** le sous-domaine, au lieu du système générant un aléatoire
- Dans le panneau d'administration, ceci peut être défini à **Suivre l'environnement Variable / Force Activer / Force Désactiver**. Choisir **Suivre la variable d'environnement** efface la redéfinition admin et retourne au comportement de repli env.

Un `false` explicite dans `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` désactive cette fonctionnalité même lorsque le réglage Admin est activé.

## Lot Créer un nom d'utilisateur aléatoire Adresses électroniques Exemple API {#batch-create-random-username-email-addresses-api-example}

### Lot Créer des adresses électroniques via Admin API {#batch-create-email-addresses-via-admin-api}

C'est un exemple de `python` utilisant la bibliothèque `requests` pour envoyer des courriels.

```python
import os
import requests
import random
import string
from concurrent.futures import ThreadPoolExecutor, as_completed


def generate_random_name():
    # Generate 5 lowercase letters
    letters1 = ''.join(random.choices(string.ascii_lowercase, k=5))
    # Generate 1-3 digits
    numbers = ''.join(random.choices(string.digits, k=random.randint(1, 3)))
    # Generate 1-3 lowercase letters
    letters2 = ''.join(random.choices(string.ascii_lowercase, k=random.randint(1, 3)))
    # Combine into final name
    return letters1 + numbers + letters2


def fetch_email_data(name):
    try:
        res = requests.post(
            "https://<worker_domain>/admin/new_address",
            json={
                "enablePrefix": True,
                "name": name,
                "domain": "<email_domain>",
            },
            headers={
                'x-admin-auth': "<your_website_admin_password>",
                # "x-custom-auth": "<your_website_password>", # If private site password is enabled
                "Content-Type": "application/json"
            }
        )

        if res.status_code == 200:
            response_data = res.json()
            email = response_data.get("address", "no address")
            jwt = response_data.get("jwt", "no jwt")
            return f"{email}----{jwt}\n"
        else:
            print(f"Request failed, status code: {res.status_code}")
            return None
    except requests.RequestException as e:
        print(f"Request error: {e}")
        return None


def generate_and_save_emails(num_emails, output_file):
    def open_private(path, flags):
        return os.open(path, flags, 0o600)

    with ThreadPoolExecutor(max_workers=30) as executor, open(output_file, 'x', encoding='utf-8', opener=open_private) as file:
        futures = [executor.submit(fetch_email_data, generate_random_name()) for _ in range(num_emails)]

        for future in as_completed(futures):
            result = future.result()
            if result:
                file.write(result)


# Choose a new filename for each run. Existing files are left intact.
generate_and_save_emails(10, 'email.txt')

```
