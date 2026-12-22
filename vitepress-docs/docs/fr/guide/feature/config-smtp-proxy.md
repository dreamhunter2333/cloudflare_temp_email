# Configuration du service proxy SMTP IMAP {#setting-up-smtp-imap-proxy-service}

::: warning Avis
Pour envoyer des e-mails uniquement, vous pouvez utiliser directement l’[API REST](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) ou le service [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) de Cloudflare sans déployer le proxy SMTP du projet.

Si vous utilisez `resend` , vous pouvez utiliser directement le service `resend` de `SMTP` sans avoir besoin de ce service
:::

## Pourquoi avez-vous besoin du service de proxy SMTP IMAP {#why-do-you-need-smtp-imap-proxy-service}

`SMTP` et `IMAP` ont une gamme plus large de scénarios d'application

## Comment configurer le service de proxy SMTP IMAP {#how-to-set-up-smtp-imap-proxy-service}

### Exécution locale {#local-run}

```bash
cd smtp_proxy_server/
# Copy configuration file and modify it
# Your worker address, proxy_url=https://temp-email-api.xxx.xxx
# Your SMTP service port, port=8025
cp .env.example .env
python3 -m venv venv
./venv/bin/python3 -m pip install -r requirements.txt
./venv/bin/python3 main.py
```

### Docker Exécuter {#docker-run}

```bash
cd smtp_proxy_server/
docker-compose up -d
```

Modifier les variables d'environnement dans docker-compose.yaml , notez pour choisir le `tag` approprié

`proxy_url` est l'adresse URL du `worker`

```yaml
services:
  smtp_proxy_server:
    image: ghcr.io/dreamhunter2333/cloudflare_temp_email/smtp_proxy_server:latest
    # build:
    #   context: .
    #   dockerfile: dockerfile
    container_name: "smtp_proxy_server"
    ports:
      - "8025:8025"
      - "11143:11143"
    environment:
      - proxy_url=https://temp-email-api.xxx.xxx
      - port=8025
      - imap_port=11143
```

## Variables d'environnement {#environment-variables}

| Variable | Par défaut | Désignation des marchandises |
|----------|---------|-------------|
| `proxy_url` | `http://localhost:8787` | URL du moteur Worker |
| `port` | `8025` | Port SMTP |
| `imap_port` | `11143` | Port IMAP |
| `smtp_tls_cert` | vide | Le chemin de fichier de certificat SMTP TLS (PEM), permet STARTTLS lors de la configuration |
| `smtp_tls_key` | vide | SMTP TLS chemin de fichier à clé privée (PEM) |
| `imap_tls_cert` | vide | Le chemin de fichier de certificat IMAP TLS (PEM), permet STARTTLS lors de la configuration |
| `imap_tls_key` | vide | IMAP TLS chemin de fichier à clé privée (PEM) |
| `imap_cache_size` | `500` | Max messages mis en cache par boîte aux lettres |
| `imap_http_timeout` | `30.0` | Délai d'exécution de la requête HTTP (secondes) |
| `imap_flag_db_path` | `data/imap_flags.db` | Fichier SQLite stockant les drapeaux IMAP (par exemple `\Seen` ) donc `STORE` (marque comme lue) survit à des reconnections client. Monter un volume sur son répertoire parent pour qu'il persiste à travers les redémarrages conteneur |

Pour un site privé, configurez `basic_password` dans le proxy avec un mot de passe défini dans `PASSWORDS`. Pour se connecter à IMAP avec une adresse et un mot de passe, utilisez le condensat SHA-256 du mot de passe, en hexadécimal minuscule. Si Turnstile est activé au niveau du site, utilisez le JWT de l’adresse à la place de ce mot de passe.

## Autoriser les STARTTLS {#enabling-starttls}

Configurez les variables d'environnement du certificat TLS pour SMTP et/ou IMAP pour activer la prise en charge de STARTTLS. SMTP et IMAP peuvent partager le même certificat.

```bash
# .env example
smtp_tls_cert=/path/to/cert.pem
smtp_tls_key=/path/to/key.pem
imap_tls_cert=/path/to/cert.pem
imap_tls_key=/path/to/key.pem
```

Dans Docker Compose :

```yaml
environment:
  - smtp_tls_cert=/certs/cert.pem
  - smtp_tls_key=/certs/key.pem
  - imap_tls_cert=/certs/cert.pem
  - imap_tls_key=/certs/key.pem
volumes:
  - ./certs:/certs:ro
```

## Méthodes de connexion IMAP {#imap-login-methods}

Deux méthodes de connexion sont prises en charge :

| Méthode | Nom d'utilisateur | Mot de passe | Désignation des marchandises |
|--------|----------|----------|-------------|
| JWT Crédentielle | Adresse électronique | Jeton JWT | Adresse de l'identifiant de frontend, authentification directe |
| Adresse+Mot de passe | Adresse électronique | Digest hexadécimal de basse caisse SHA-256 du mot de passe boîte aux lettres | Vérifié via le moteur `/api/address_login` |

Le système détecte automatiquement le format du mot de passe : une chaîne à trois segments commençant par `eyJ` est traitée comme un JWT ; sinon, elle est traitée comme un mot de passe et vérifiée via le moteur de recherche.

## Utilisation de Thunderbird pour se connecter {#using-thunderbird-to-login}

Télécharger [Oiseau-tonnerre](https://www.thunderbird.net/en-US/)

Saisissez l'adresse JWT ou le digesteur hexadécimal SHA-256 minuscule du mot de passe de la boîte aux lettres.

![Imap](/feature/imap.png)
