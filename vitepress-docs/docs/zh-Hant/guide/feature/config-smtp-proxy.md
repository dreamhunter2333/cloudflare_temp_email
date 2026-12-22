# 搭建 SMTP IMAP 代理服務

::: warning 注意
如果只需寄信，可以直接使用 Cloudflare 官方的 [REST API](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/) 或 [SMTP](https://developers.cloudflare.com/email-service/api/send-emails/smtp/)，無需部署本專案的 SMTP 代理。

如果你使用了 `resend`, 可直接使用 `resend` 的 `SMTP` 服務，不需要使用此服務
:::

## 為什麼需要 SMTP IMAP 代理服務

`SMTP` `IMAP` 的應用場景更加廣泛

## 如何搭建 SMTP IMAP 代理服務

### Local Run

```bash
cd smtp_proxy_server/
# 复制配置文件, 并修改配置文件
# 你的 worker 地址，proxy_url=https://temp-email-api.xxx.xxx
# 你的 SMTP 服务端口，port=8025
cp .env.example .env
python3 -m venv venv
./venv/bin/python3 -m pip install -r requirements.txt
./venv/bin/python3 main.py
```

### 透過 Docker 執行

```bash
cd smtp_proxy_server/
# 先修改 docker-compose.yaml 的環境變數，再啟動容器
```

請在啟動前設定 `docker-compose.yaml` 中的環境變數，並選擇合適的映像 `tag`。

`proxy_url` 為 Worker 的 URL。完成設定後，在 `smtp_proxy_server/` 執行 `docker-compose up -d`；若已啟動過，也需重新執行此命令套用設定。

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

## 環境變數

| 變數 | 預設值 | 說明 |
|------|--------|------|
| `proxy_url` | `http://localhost:8787` | Worker 後端 URL |
| `port` | `8025` | SMTP 埠 |
| `imap_port` | `11143` | IMAP 埠 |
| `smtp_tls_cert` | 空 | SMTP TLS 證書檔案路徑（PEM），配置後啟用 STARTTLS |
| `smtp_tls_key` | 空 | SMTP TLS 私鑰檔案路徑（PEM） |
| `imap_tls_cert` | 空 | IMAP TLS 證書檔案路徑（PEM），配置後啟用 STARTTLS |
| `imap_tls_key` | 空 | IMAP TLS 私鑰檔案路徑（PEM） |
| `imap_cache_size` | `500` | 每個郵箱的訊息快取上限 |
| `imap_http_timeout` | `30.0` | 後端 HTTP 請求超時時間（秒） |
| `imap_flag_db_path` | `data/imap_flags.db` | 儲存 IMAP 標誌（如 `\Seen`）的 SQLite 檔案路徑，使 `STORE`（標記已讀）在客戶端斷線重連後依然生效。建議掛載捲到其所在目錄以在容器重啟後保留 |

私有站點應將代理的 `basic_password` 設為 Worker 的 `PASSWORDS` 中的某個站點密碼。IMAP 用郵箱密碼登入時，代理需要郵箱密碼的 SHA-256 小寫十六進位制摘要。啟用全域性 Turnstile 時使用地址 JWT。

## 啟用 STARTTLS

分別配置 SMTP 和 IMAP 的 TLS 證書環境變數後，對應服務會自動支援 STARTTLS。SMTP 和 IMAP 可以使用同一套證書。

```bash
# .env 示例
smtp_tls_cert=/path/to/cert.pem
smtp_tls_key=/path/to/key.pem
imap_tls_cert=/path/to/cert.pem
imap_tls_key=/path/to/key.pem
```

Docker Compose 中配置：

```yaml
environment:
  - smtp_tls_cert=/certs/cert.pem
  - smtp_tls_key=/certs/key.pem
  - imap_tls_cert=/certs/cert.pem
  - imap_tls_key=/certs/key.pem
volumes:
  - ./certs:/certs:ro
```

## IMAP 登入方式

支援兩種登入方式：

| 方式 | 使用者名稱 | 密碼 | 說明 |
|------|--------|------|------|
| JWT 憑證 | 郵箱地址 | JWT token | 從前端獲取的地址憑證，直接認證 |
| 地址和密碼 | 郵箱地址 | 郵箱密碼的 SHA-256 小寫十六進位制摘要 | 透過後端 `/api/address_login` 驗證 |

系統會自動識別密碼格式：以 `eyJ` 開頭的三段式字串視為 JWT，其他視為密碼並呼叫後端驗證。

## 使用 Thunderbird 登入

下載 [Thunderbird](https://www.thunderbird.net/en-US/)

填寫郵箱地址 JWT 或郵箱密碼的 SHA-256 小寫十六進位制摘要。

![imap](/feature/imap.png)
