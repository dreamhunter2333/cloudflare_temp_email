# Impostazione del servizio proxy SMTP IMAP {#setting-up-smtp-imap-proxy-service}

::: warning Avviso
Se devi solo inviare email, puoi usare direttamente l’[API REST](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) o il servizio [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) di Cloudflare senza installare il proxy SMTP del progetto.

Se si utilizza `resend` , è possibile utilizzare direttamente il servizio `resend` `SMTP` senza bisogno di questo servizio
:::

## Perché hai bisogno di SMTP IMAP Proxy Service {#why-do-you-need-smtp-imap-proxy-service}

`SMTP` e `IMAP` hanno una gamma più ampia di scenari applicativi

## Come configurare il servizio proxy SMTP IMAP {#how-to-set-up-smtp-imap-proxy-service}

### Correre locale {#local-run}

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

### Correre Docker {#docker-run}

```bash
cd smtp_proxy_server/
docker-compose up -d
```

Modificare le variabili di ambiente in docker-compose.yaml , nota per scegliere la `tag` appropriata

`proxy_url` è l'indirizzo URL dello `worker`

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

## Variabili dell'ambiente {#environment-variables}

| Variabile | Predefinito | Designazione |
|----------|---------|-------------|
| `proxy_url` | `http://localhost:8787` | URL di backend Worker |
| `port` | `8025` | Porta SMTP |
| `imap_port` | `11143` | Porta IMAP |
| `smtp_tls_cert` | vuoto | Il percorso del file di certificato SMTP TLS (PEM), consente STARTTLS quando configurato |
| `smtp_tls_key` | vuoto | SMTP TLS percorso di file chiave privata (PEM) |
| `imap_tls_cert` | vuoto | Il percorso del file di certificato IMAP TLS (PEM), consente STARTTLS quando configurato |
| `imap_tls_key` | vuoto | IMAP TLS percorso di file chiave privata (PEM) |
| `imap_cache_size` | `500` | Max messaggi memorizzati nella cache per casella di posta |
| `imap_http_timeout` | `30.0` | Indietro richiesta HTTP timeout (secondi) |
| `imap_flag_db_path` | `data/imap_flags.db` | File SQLite che memorizza le bandiere IMAP (ad esempio `\Seen`) così `STORE` (mark as read) sopravvive alle ricollegamenti dei clienti. |

Per un sito privato, imposta `basic_password` nel proxy su una password configurata in `PASSWORDS` nel Worker. Per l’accesso IMAP con indirizzo e password, usa l’hash SHA-256 in esadecimale minuscolo della password della casella. Se Turnstile è attivo a livello di sito, usa invece il JWT dell’indirizzo.

## Abilitare le STARTTLS {#enabling-starttls}

Configurare le variabili di ambiente del certificato TLS per SMTP e/o IMAP per abilitare il supporto STARTTLS. SMTP e IMAP possono condividere lo stesso certificato.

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

## Metodi di accesso IMAP {#imap-login-methods}

Sono supportati due metodi di login:

| Metodo | Nome utente | Password | Designazione |
|--------|----------|----------|-------------|
| Credenziali JWT | Indirizzo email | Token JWT | Indirizzo credenzialial da frontend, autenticazione diretta |
| Indirizzo+Password | Indirizzo email | minuscolo esadecimale SHA-256 digest della password della casella di posta | Verificato tramite backend `/api/address_login` |

Il sistema rileva automaticamente il formato password: una stringa a tre segmenti che inizia con `eyJ` viene trattata come JWT; altrimenti viene trattata come password e verificata tramite il backend.

## Usare Thunderbird per accedere {#using-thunderbird-to-login}

Scarica [Thunderbird](https://www.thunderbird.net/en-US/)

Inserisci l'indirizzo JWT o il minuscolo esadecimale SHA-256 digest della password della casella di posta.

![IMMAGINE](/feature/imap.png)
