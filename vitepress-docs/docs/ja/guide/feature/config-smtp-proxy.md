# SMTP・IMAP プロキシを設定する {#setting-up-smtp-imap-proxy-service}

::: warning 注意
メールの送信だけなら、本プロジェクトの SMTP プロキシをデプロイせずに、Cloudflare 公式の [REST API](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) または [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/) を利用できます。

`resend`を使用している場合、このサービスは不要で、`resend`の`SMTP`サービスを直接利用できます。
:::

## なぜSMTP IMAPプロキシサービスが必要なのか {#why-do-you-need-smtp-imap-proxy-service}

`SMTP`と`IMAP`は、より多様な応用シナリオに対応しています。

## SMTP IMAPプロキシサービスの設定方法 {#how-to-set-up-smtp-imap-proxy-service}

### ローカル実行 {#local-run}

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

docker-compose.yamlの環境変数を変更してください。適切な`tag`を選択することに注意してください。

`proxy_url`は`worker`のURLアドレスです。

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

## 環境変数 {#environment-variables}

| 変数 | デフォルト | 説明 |
|----------|---------|-------------|
| `proxy_url` | `http://localhost:8787` | Worker バックエンドURL |
| `port` | `8025` | SMTPポート |
| `imap_port` | `11143` | IMAPポート |
| `smtp_tls_cert` | 空 | SMTP TLS証明書ファイルパス（PEM）、STARTTLSを設定時有効 |
| `smtp_tls_key` | 空 | SMTP TLSプライベートキーファイルのパス（PEM） |
| `imap_tls_cert` | 空 | IMAP TLS証明書ファイルパス（PEM）、設定時にSTARTTLSを有効にする |
| `imap_tls_key` | 空 | IMAP TLSプライベートキーファイルのパス（PEM） |
| `imap_cache_size` | `500` | メールボックスあたりの最大キャッシュメッセージ数 |
| `imap_http_timeout` | `30.0` | バックエンド HTTPリクエストタイムアウト（秒） |
| `imap_flag_db_path` | `data/imap_flags.db` | IMAP フラグ (例: `\Seen`) を格納する SQLite ファイルで、 `STORE` はクライアントのリコネクトを存続させます。 親ディレクトリにボリュームをマウントして、コンテナ全体が再起動します。 |

非公開サイトでは、プロキシの `basic_password` に Worker の `PASSWORDS` に登録した値を設定します。IMAP でアドレスとパスワードを使う場合は、パスワードの SHA-256 ダイジェストを小文字の 16 進数で入力します。サイト全体で Turnstile を有効にする場合はアドレス JWT を使います。

## STARTTLSの有効化 {#enabling-starttls}

STARTTLSサポートを有効にするために、SMTPおよび/またはIMAP用のTLS証明書環境変数を設定します。SMTPとIMAPは同じ証明書を共有することができます。

```bash
# .env example
smtp_tls_cert=/path/to/cert.pem
smtp_tls_key=/path/to/key.pem
imap_tls_cert=/path/to/cert.pem
imap_tls_key=/path/to/key.pem
```

Docker Composeでは：

```yaml
environment:
  - smtp_tls_cert=/certs/cert.pem
  - smtp_tls_key=/certs/key.pem
  - imap_tls_cert=/certs/cert.pem
  - imap_tls_key=/certs/key.pem
volumes:
  - ./certs:/certs:ro
```

## IMAPログイン方法 {#imap-login-methods}

2つのログイン方法がサポートされています：

| メソッド | ユーザー名 | パスワード | 説明 |
|--------|----------|----------|-------------|
| JWT認証情報 | メールアドレス | JWTトークン | フロントエンドからアドレス認証情報を取得し、直接認証を行う |
| アドレスとパスワード | メールアドレス | メールボックスパスワードの SHA-256 ダイジェスト（小文字の 16 進数） | バックエンド `/api/address_login` を通じて確認されました |

システムは自動的にパスワードの形式を検出します：`eyJ`で始まる3つのセグメントからなる文字列はJWTとして扱われ、そうでない場合はパスワードとして扱われ、バックエンドを通じて認証されます。

## Thunderbirdを使ってログインする {#using-thunderbird-to-login}

[Thunderbird](https://www.thunderbird.net/en-US/)をダウンロードする

アドレス JWT、またはメールボックスパスワードの SHA-256 ダイジェスト（小文字の 16 進数）を入力します。

![imap](/feature/imap.png)
