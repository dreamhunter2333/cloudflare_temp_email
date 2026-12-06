# Cloudflare Email Routing {#cloudflare-email-routing}

> [!IMPORTANT] ドメインはデプロイのための必須条件です
> このプロジェクトにおけるメール受信は、**完全に** Cloudflare Email Routingに依存しています。Worker / Pagesをデプロイする前に、既に以下のものが必要です。
>
> - CloudflareでDNSがホストされているドメイン。
> - Cloudflare ダッシュボードのドメインで、`Email DNS records` のプロビジョニングが有効になっているメールルーティング。
>
> Workerがデプロイされた後、そのWorkerにメールを配信するためのキャッチオールルーティングルールも設定する必要があります。 両方の段階を完了しない限り、**Worker / Pagesのデプロイが成功しても、インバウンドメールや検証コードは一切受け取れない**。

1. `Email Routing`の下にある対応するドメインのCFコンソールで、`Email DNS records`を設定します。複数のドメインがある場合は、各ドメインについて`Email DNS records`を設定する必要があります。

2. メールアドレスをWorkerに紐付ける前に、メールルーティングを有効にし、少なくとも1つの検証済みメールアドレス（宛先アドレス）を設定する必要があります。

3. ルートドメインの Catch-all をデプロイ済みの Worker に向けます。

![email](/readme_assets/email.png)

固定サブドメインは、そのサブドメインで Email Routing を有効にし、メールアドレスごとに完全一致のルールを作成します。Cloudflare の Catch-all はゾーンのルートにあります。ランダムなサブドメインは、[ワイルドカード MX とルートの Catch-all](./feature/subdomain) を参照してください。

[Cloudflare Email Routing](https://developers.cloudflare.com/email-service/configuration/subdomains/)
