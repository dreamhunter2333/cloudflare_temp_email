# Cloudflare Email Routing

> [!IMPORTANT] 域名是部署的前提條件
> 本專案的收件能力**完全依賴** Cloudflare Email Routing。開始部署 Worker / Pages 之前，你必須先準備好域名並完成 Email Routing 的基礎配置：
>
> - 域名 DNS 已託管在 Cloudflare。
> - 已在 Cloudflare 控制檯為該域名啟用 Email Routing，並完成 `电子邮件 DNS 记录` 的下發。
>
> Worker 部署完成後，你還必須配置 Catch-all 路由規則，把郵件投遞到這個 Worker。沒有完成這兩個階段的配置，即使 Worker / Pages 部署成功，也**收不到郵件、無法接收任何驗證碼**。

1. 在 CF 控制檯網頁的對應域名的 `Email Routing` 下，配置 `电子邮件 DNS 记录`, 如果是多個域名，需要配置多個域名的 `电子邮件 DNS 记录`

2. 在將電子郵件地址繫結到您的 Worker 之前，您需要啟用電子郵件路由並擁有至少一個經過驗證的電子郵件地址(目標地址)。

3. 在根域名的郵件路由中，將 Catch-all 地址指向已部署的 Worker。

![email](/readme_assets/email.png)

固定子域名需要單獨啟用 Email Routing，併為具體郵箱地址建立路由。Cloudflare 的 Catch-all 只在根域名提供。隨機子域名請參考專案的[通配 MX 與根域名 Catch-all 配置](./feature/subdomain)。

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
