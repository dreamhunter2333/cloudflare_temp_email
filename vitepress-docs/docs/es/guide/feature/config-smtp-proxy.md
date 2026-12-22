# Configurar el proxy SMTP/IMAP {#setting-up-smtp-imap-proxy-service}

::: warning Atención
Si solo necesitas enviar correo, puedes usar la [API REST](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) o el servicio [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) de Cloudflare sin desplegar el proxy SMTP del proyecto.

Si está utilizando `resend`, puede usar directamente el servicio `SMTP` de `resend` sin necesidad de este servicio.
:::

## ¿Por qué necesita el servicio de proxy SMTP IMAP? {#why-do-you-need-smtp-imap-proxy-service}

`SMTP` y `IMAP` tienen un rango más amplio de escenarios de aplicación

## Cómo configurar el servicio de proxy SMTP IMAP {#how-to-set-up-smtp-imap-proxy-service}

### Ejecución local {#local-run}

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

Modifique las variables de entorno en docker-compose.yaml, tenga en cuenta elegir el `tag` adecuado.

`proxy_url` es la dirección URL del `worker`.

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

## Variables de entorno {#environment-variables}

| Variable | Predeterminado | Descripción |
|----------|---------|-------------|
| `proxy_url` | `http://localhost:8787` | URL del backend API del Worker |
| `port` | `8025` | Puerto SMTP |
| `imap_port` | `11143` | Puerto IMAP |
| `smtp_tls_cert` | vacío | Ruta del archivo de certificado SMTP TLS (PEM), habilita STARTTLS cuando está configurado |
| `smtp_tls_key` | vacío | Ruta del archivo de clave privada SMTP TLS (PEM) |
| `imap_tls_cert` | vacío | Ruta del archivo de certificado IMAP TLS (PEM), habilita STARTTLS cuando está configurado |
| `imap_tls_key` | vacío | Ruta del archivo de clave privada IMAP TLS (PEM) |
| `imap_cache_size` | `500` | Máximo de mensajes almacenados por buzón |
| `imap_http_timeout` | `30.0` | Tiempo de espera de la solicitud HTTP en el backend (segundos) |
| `imap_flag_db_path` | `data/imap_flags.db` | Archivo SQLite que almacena los flags de IMAP (por ejemplo, `\Seen`), de modo que `STORE` (marcar como leído) sigue funcionando después de reconexiones del cliente. Montar un volumen sobre su directorio padre para que persista después de reinicios de contenedor. |

En sitios privados, configura `basic_password` en el proxy con una contraseña de `PASSWORDS` del Worker. Para entrar en IMAP con contraseña del buzón, introduce su resumen SHA-256 en hexadecimal minúsculo. Si Turnstile está activado en todo el sitio, usa el JWT de dirección.

## Activar STARTTLS {#enabling-starttls}

Configurar las variables de entorno del certificado TLS para SMTP y/o IMAP para habilitar el soporte de STARTTLS. SMTP y IMAP pueden compartir el mismo certificado.

```bash
# .env example
smtp_tls_cert=/path/to/cert.pem
smtp_tls_key=/path/to/key.pem
imap_tls_cert=/path/to/cert.pem
imap_tls_key=/path/to/key.pem
```

En Docker Compose:

```yaml
environment:
  - smtp_tls_cert=/certs/cert.pem
  - smtp_tls_key=/certs/key.pem
  - imap_tls_cert=/certs/cert.pem
  - imap_tls_key=/certs/key.pem
volumes:
  - ./certs:/certs:ro
```

## Métodos de inicio de sesión IMAP {#imap-login-methods}

Se soportan dos métodos de inicio de sesión:

| Método | Nombre de usuario | Contraseña | Descripción |
|--------|----------|----------|-------------|
| Credencial JWT | Dirección de correo electrónico | Token JWT | Recibir credenciales desde el frontend, autenticación directa |
| Dirección y contraseña | Dirección de correo | Resumen SHA-256 en hexadecimal minúsculo de la contraseña del buzón | Verificado a través del backend `/api/address_login` |

El sistema detecta automáticamente el formato de la contraseña: una cadena de tres segmentos que comienza con `eyJ` se trata como un JWT; de lo contrario, se trata como una contraseña y se verifica a través del backend.

## Usar Thunderbird para iniciar sesión {#using-thunderbird-to-login}

Descarga [Thunderbird](https://www.thunderbird.net/en-US/)

Introduce el JWT de la dirección o el resumen SHA-256 en hexadecimal minúsculo de la contraseña del buzón.

![imap](/feature/imap.png)
