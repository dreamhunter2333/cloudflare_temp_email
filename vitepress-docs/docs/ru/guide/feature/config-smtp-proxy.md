# Настройка SMTP IMAP Proxy Service {#setting-up-smtp-imap-proxy-service}

::: warning Уведомление
Если вам нужна только отправка писем, можно использовать [REST API](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) или [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) Cloudflare напрямую без развёртывания SMTP-прокси проекта.

Если вы используете `resend`, вы можете напрямую использовать `resend` `SMTP` без необходимости использования этой услуги.
:::

## Зачем нужен прокси-сервис SMTP IMAP {#why-do-you-need-smtp-imap-proxy-service}

`SMTP` и `IMAP` имеют более широкий спектр сценариев применения.

## Как настроить SMTP IMAP Proxy Service {#how-to-set-up-smtp-imap-proxy-service}

### Местный бег {#local-run}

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

### Docker скачать {#docker-run}

```bash
cd smtp_proxy_server/
docker-compose up -d
```

Измените переменные среды в docker-compose.yaml, обратите внимание, чтобы выбрать подходящий `tag`

`proxy_url` - это URL-адрес `worker`.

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

## Переменные среды {#environment-variables}

| переменный | по умолчанию | Описание |
|----------|---------|-------------|
| `proxy_url` | `http://localhost:8787` | Worker URL-адрес |
| `port` | `8025` | SMTP порт |
| `imap_port` | `11143` | IMAP порт |
| `smtp_tls_cert` | пустой | SMTP TLS файл путь (PEM), позволяет STARTTLS при настройке |
| `smtp_tls_key` | пустой | SMTP TLS Private Key File Path (PEM) |
| `imap_tls_cert` | пустой | IMAP TLS файл путь (PEM), позволяет STARTTLS при настройке |
| `imap_tls_key` | пустой | IMAP TLS Private Key File Path (PEM) |
| `imap_cache_size` | `500` | Макс кэшировал сообщения на почтовый ящик |
| `imap_http_timeout` | `30.0` | Backend HTTP-запрос тайм-аут (секунды) |
| `imap_flag_db_path` | `data/imap_flags.db` | Файл SQLite, хранящий флаги IMAP (например, `\Seen`), поэтому `STORE` (отметка в виде чтения) выживает при повторном подключении клиента. |

Для закрытого сайта задайте в прокси `basic_password` из списка `PASSWORDS` в Worker. При входе в IMAP с адресом и паролем используйте SHA-256 пароля почтового ящика в нижнем регистре шестнадцатеричного формата. Если на сайте включён глобальный Turnstile, используйте JWT адреса.

## Включая договоры {#enabling-starttls}

Настройка переменных среды сертификата TLS для SMTP и/или IMAP для обеспечения поддержки STARTTLS. SMTP и IMAP могут совместно использовать один и тот же сертификат.

```bash
# .env example
smtp_tls_cert=/path/to/cert.pem
smtp_tls_key=/path/to/key.pem
imap_tls_cert=/path/to/cert.pem
imap_tls_key=/path/to/key.pem
```

В Docker Compose:

```yaml
environment:
  - smtp_tls_cert=/certs/cert.pem
  - smtp_tls_key=/certs/key.pem
  - imap_tls_cert=/certs/cert.pem
  - imap_tls_key=/certs/key.pem
volumes:
  - ./certs:/certs:ro
```

## Методы входа IMAP {#imap-login-methods}

Поддерживаются два метода входа:

| метод | Имя пользователя | Пароль | Описание |
|--------|----------|----------|-------------|
| Сертификат JWT | Адрес электронной почты | JWT токен | Адресные учетные данные Frontend, прямая аутентификация |
| Адрес + Пароль | Адрес электронной почты | Нижний регистр шестнадцатеричного SHA-256 дайджеста пароля почтового ящика | Проверено через backend `/api/address_login` |

Система автоматически обнаруживает формат пароля: строка из трех сегментов, начинающаяся с `eyJ`, обрабатывается как JWT; в противном случае она обрабатывается как пароль и проверяется через бэкэнд.

## Использование Thunderbird для входа {#using-thunderbird-to-login}

скачать [Громовая птица](https://www.thunderbird.net/en-US/)

Введите адрес JWT или шестидесятичный SHA-256 дайджест пароля почтового ящика.

![мазь](/feature/imap.png)
