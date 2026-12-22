# SMTP/IMAP-Proxy einrichten {#setting-up-smtp-imap-proxy-service}

::: warning Hinweis
Wenn Sie nur E-Mails versenden möchten, können Sie direkt die [REST API](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) oder den [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/)-Dienst von Cloudflare nutzen, ohne den SMTP-Proxy des Projekts einzurichten.

Wenn Sie `resend` verwenden, können Sie direkt den `SMTP`-Dienst von `resend` nutzen, ohne diesen Dienst erforderlich zu haben.
:::

## Warum benötigen Sie den SMTP-IMAP-Proxy-Dienst? {#why-do-you-need-smtp-imap-proxy-service}

`SMTP` und `IMAP` bieten ein breiteres Anwendungsspektrum.

## Wie das SMTP-IMAP-Proxy-Dienst einrichten {#how-to-set-up-smtp-imap-proxy-service}

### Lokale Ausführung {#local-run}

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

### Docker Run {#docker-run}

```bash
cd smtp_proxy_server/
docker-compose up -d
```

Ändern Sie die Umgebungsvariablen in docker-compose.yaml – beachten Sie, dass Sie das passende `tag` auswählen müssen.

`proxy_url` ist die URL-Adresse des `worker`.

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

## Umgebungsvariablen {#environment-variables}

| Variablen | Standardeinstellungen | Beschreibung |
|----------|---------|-------------|
| `proxy_url` | `http://localhost:8787` | URL des Arbeitsdienst-Backends |
| `port` | `8025` | SMTP-Port |
| `imap_port` | `11143` | IMAP-Port |
| `smtp_tls_cert` | leer | Pfad zum SMTP-TLS-Zertifikat-File (PEM), STARTTLS aktiviert, wenn konfiguriert |
| `smtp_tls_key` | leer | SMTP TLS privateschlüssel-Dateipfad (PEM) |
| `imap_tls_cert` | leer | Pfad zum IMAP-TLS-Zertifikat-File (PEM), STARTTLS wird aktiviert, wenn konfiguriert |
| `imap_tls_key` | leer | IMAP TLS privateschlüssel-Dateipfad (PEM) |
| `imap_cache_size` | `500` | Max gespeicherte Nachrichten pro Postfach |
| `imap_http_timeout` | `30.0` | Backend-HTTP-Anfrage-Timerückschlag (Sekunden) |
| `imap_flag_db_path` | `data/imap_flags.db` | SQLite-Datei, die IMAP-Flaggen speichert (z. B. `\Seen`), sodass `STORE` (markieren als gelesen) bei Neustarts des Clients erhalten bleibt. Ein Volume wird über seine Elternverzeichnis montiert, damit es bei Neustarts der Container erhalten bleibt. |

Setzen Sie für eine private Website `basic_password` im Proxy auf ein unter `PASSWORDS` konfiguriertes Passwort. Für eine IMAP-Anmeldung mit Postfachpasswort erwartet der Proxy den SHA-256-Hash des Passworts als Hexadezimalwert in Kleinbuchstaben. Bei global aktiviertem Turnstile verwenden Sie das Adress-JWT.

## STARTTLS aktivieren {#enabling-starttls}

Konfigurieren Sie die TLS-Zertifikats-Umgebungsvariablen für SMTP und/oder IMAP, um die STARTTLS-Unterstützung zu aktivieren. SMTP und IMAP können denselben Zertifikat nutzen.

```bash
# .env example
smtp_tls_cert=/path/to/cert.pem
smtp_tls_key=/path/to/key.pem
imap_tls_cert=/path/to/cert.pem
imap_tls_key=/path/to/key.pem
```

In Docker Compose:

```yaml
environment:
  - smtp_tls_cert=/certs/cert.pem
  - smtp_tls_key=/certs/key.pem
  - imap_tls_cert=/certs/cert.pem
  - imap_tls_key=/certs/key.pem
volumes:
  - ./certs:/certs:ro
```

## IMAP-Anmeldemethoden {#imap-login-methods}

Zwei Anmeldefunktionen sind unterstützt:

| Methode | Benutzername | Passwort | Beschreibung |
|--------|----------|----------|-------------|
| JWT Credential | E-Mail-Adresse | JWT-Token | Anmeldeinformationen vom Frontend abrufen, direkte Authentifizierung |
| Adresse und Passwort | E-Mail-Adresse | SHA-256-Hash des Postfachpassworts in hexadezimalen Kleinbuchstaben | Überprüft über das Backend `/api/address_login` |

Das System erkennt automatisch die Passwortformatierung: Eine dreiteilige Zeichenkette, die mit `eyJ` beginnt, wird als JWT behandelt; ansonsten wird sie als Passwort verwendet und über das Backend verifiziert.

## Thunderbird verwenden, um sich anzumelden {#using-thunderbird-to-login}

Laden Sie [Thunderbird](https://www.thunderbird.net/en-US/) herunter

Geben Sie das Adress-JWT oder den SHA-256-Hash des Postfachpassworts in hexadezimalen Kleinbuchstaben ein.

![imap](/feature/imap.png)
