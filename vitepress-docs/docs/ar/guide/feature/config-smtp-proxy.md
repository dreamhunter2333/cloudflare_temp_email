# وضع حد SMTP IMAP خدمات الادعاء {#setting-up-smtp-imap-proxy-service}

::: warning الإشعار
إذا كنت تحتاج فقط إلى إرسال البريد الإلكتروني، يمكنك استخدام [REST API](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) أو [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) من Cloudflare مباشرةً دون نشر وكيل SMTP الخاص بالمشروع.

إذا كنت تستخدم `resend`، يمكنك استخدام مباشرة `resend` 's `SMTP` الخدمة دون الحاجة إلى هذه الخدمة
:::

## لماذا تحتاج SMTP IMAP خدمات الادعاء {#why-do-you-need-smtp-imap-proxy-service}

`SMTP` and `IMAP` have a wider range of application scenarios

## How to Set up SMTP IMAP Proxy Service {#how-to-set-up-smtp-imap-proxy-service}

### الركض المحلي {#local-run}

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

تعديل المتغيرات البيئية في docker-compose.yaml، ملاحظة اختيار الرقم المختص `tag`

`proxy_url` is the URL address of the `worker`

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

## جيم - التغيرات البيئية {#environment-variables}

| الفرق | التقصير | الوصف |
|----------|---------|-------------|
| `proxy_url` | `http://localhost:8787` | Worker backend URL |
| `port` | `8025` | SMTP port |
| `imap_port` | `11143` | IMAP port |
| `smtp_tls_cert` | فارغ | SMTP TLS certificate file path (PEM), enables STARTTLS when configured |
| `smtp_tls_key` | فارغ | SMTP TLS private key file path (PEM) |
| `imap_tls_cert` | فارغ | IMAP TLS certificate file path (PEM), enables STARTTLS when configured |
| `imap_tls_key` | فارغ | IMAP TLS private key file path (PEM) |
| `imap_cache_size` | `500` | رسائل مكعبة ماكس لكل صندوق بريد |
| `imap_http_timeout` | `30.0` | دعم طلب تقديم طلبات الحصول على الوقت (الثانيات) |
| `imap_flag_db_path` | `data/imap_flags.db` | SQLite file storing IMAP flags (e.g. `\Seen`) so `STORE` (mark as read) survives client reconnects. Mount a volume over its parent directory so it persist across container restarts |

لموقع خاص `basic_password` في الوكيل إلى a كلمة سرّ موقعِ مُكَوّنَة في Worker’s `PASSWORDS`بالنسبة IMAP سجل كلمات المرور، يتوقع العميل أن يكون الـ (سي إيه) ذو الـ (سي إيه) الـ (سيه-إس-أ-256) مُضمّن كلمة سرّ صندوق البريد. JWT عندما تكون عالمية Turnstile مُتاح.

## Enabling STARTTLS {#enabling-starttls}

Conigure the TLS certificate environment variables for SMTP and/or IMAP to enable STARTTLS support. SMTP and IMAP can share the same certificate.

```bash
# .env example
smtp_tls_cert=/path/to/cert.pem
smtp_tls_key=/path/to/key.pem
imap_tls_cert=/path/to/cert.pem
imap_tls_key=/path/to/key.pem
```

In Docker Compose :

```yaml
environment:
  - smtp_tls_cert=/certs/cert.pem
  - smtp_tls_key=/certs/key.pem
  - imap_tls_cert=/certs/cert.pem
  - imap_tls_key=/certs/key.pem
volumes:
  - ./certs:/certs:ro
```

## IMAP Login Methods {#imap-login-methods}

وهناك طريقتان مدعمتان لقطع الأشجار:

| المنهجية | المستعمل | كلمة السر | الوصف |
|--------|----------|----------|-------------|
| JWT Credential | عنوان البريد الإلكتروني | JWT token | العنوان: الإبداع من الجبهة، التوثيق المباشر |
| عنوان + كلمة مرور | عنوان البريد الإلكتروني | تجزئة SHA-256 لكلمة مرور صندوق البريد بالصيغة الست عشرية وبحروف صغيرة | يتحقق الخادم عبر `/api/address_login` |

The system automatically detects the password format: a three-segment string starting with `eyJ` is treated as a JWT ; otherwise it is treated as a password and verified via the backend.

## استخدام "ثندربيرد" إلى "لوجين" {#using-thunderbird-to-login}

الحمولة [طائر الرعد](https://www.thunderbird.net/en-US/)

أدخل العنوان JWT أو الجزء السفلي من سداسي الصدر SHA-256

![بخار](/feature/imap.png)
