# Configurar o proxy SMTP/IMAP {#setting-up-smtp-imap-proxy-service}

::: warning Atenção
Se você só precisa enviar e-mails, pode usar a [API REST](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) ou o serviço [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) da Cloudflare sem implantar o proxy SMTP do projeto.

Se você estiver usando `resend`, pode usar diretamente o serviço `SMTP` do `resend` sem precisar desse serviço
:::

## Por que você precisa do serviço de proxy SMTP IMAP? {#why-do-you-need-smtp-imap-proxy-service}

`SMTP` e `IMAP` têm uma gama mais ampla de cenários de aplicação

## Como configurar o serviço de proxy SMTP IMAP {#how-to-set-up-smtp-imap-proxy-service}

### Execução Local {#local-run}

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

Modifique as variáveis de ambiente em docker-compose.yaml, note para escolher o `tag` apropriado.

`proxy_url` é o endereço URL do `worker`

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

## Variáveis de Ambiente {#environment-variables}

| Variável | Padrão | Descrição |
|----------|---------|-------------|
| `proxy_url` | `http://localhost:8787` | URL do backend do Worker |
| `port` | `8025` | Porta SMTP |
| `imap_port` | `11143` | Porta IMAP |
| `smtp_tls_cert` | vazio | Caminho do arquivo de certificado SMTP TLS (PEM), habilita STARTTLS quando configurado |
| `smtp_tls_key` | vazio | Caminho do arquivo chave privada SMTP TLS (PEM) |
| `imap_tls_cert` | vazio | Caminho do arquivo de certificado IMAP TLS (PEM), habilita STARTTLS quando configurado |
| `imap_tls_key` | vazio | Caminho do arquivo chave privada IMAP TLS (PEM) |
| `imap_cache_size` | `500` | Máximo de mensagens armazenadas em cache por caixa postal |
| `imap_http_timeout` | `30.0` | Tempo limite da solicitação HTTP de backend (segundos) |
| `imap_flag_db_path` | `data/imap_flags.db` | Arquivo SQLite que armazena flags IMAP (por exemplo, `\Seen`), para que `STORE` (marcar como lido) continue funcionando após reconexões do cliente. Monte um volume sobre a pasta pai, para que persista após reinicializações do container. |

Em um site privado, configure `basic_password` no proxy com uma senha do `PASSWORDS` do Worker. Para entrar no IMAP com senha da caixa postal, use o resumo SHA-256 da senha em hexadecimal minúsculo. Com Turnstile global ativado, use o JWT do endereço.

## Ativar STARTTLS {#enabling-starttls}

Configure as variáveis de ambiente do certificado TLS para SMTP e/ou IMAP para habilitar o suporte a STARTTLS. SMTP e IMAP podem usar o mesmo certificado.

```bash
# .env example
smtp_tls_cert=/path/to/cert.pem
smtp_tls_key=/path/to/key.pem
imap_tls_cert=/path/to/cert.pem
imap_tls_key=/path/to/key.pem
```

No Docker Compose:

```yaml
environment:
  - smtp_tls_cert=/certs/cert.pem
  - smtp_tls_key=/certs/key.pem
  - imap_tls_cert=/certs/cert.pem
  - imap_tls_key=/certs/key.pem
volumes:
  - ./certs:/certs:ro
```

## Métodos de Login IMAP {#imap-login-methods}

Dois métodos de login são suportados:

| Método | Nome de usuário | Senha | Descrição |
|--------|----------|----------|-------------|
| Credencial JWT | Endereço de e-mail | Token JWT | Obter credenciais do frontend, autenticação direta |
| Endereço e senha | Endereço de e-mail | Resumo SHA-256 em hexadecimal minúsculo da senha da caixa postal | Verificado via backend `/api/address_login` |

O sistema detecta automaticamente o formato da senha: uma string de três segmentos começando com `eyJ` é tratada como JWT; caso contrário, é tratada como senha e verificada pelo backend.

## Usar o Thunderbird para fazer login {#using-thunderbird-to-login}

Baixe [Thunderbird](https://www.thunderbird.net/en-US/)

Informe o JWT do endereço ou o resumo SHA-256 em hexadecimal minúsculo da senha da caixa postal.

![imap](/feature/imap.png)
