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

3. 各ドメインの`Email Routing`のルーティングルールにおける`Catch-all address`を設定し、`worker`に送信するようにする。

![email](/readme_assets/email.png)

> [!WARNING] サブドメインは別途設定する必要があります
> **サブドメイン**（`mail.example.com`など）でメールを受信したい場合は、CFダッシュボードで**そのサブドメイン**で`Email Routing`を有効にし、そのメールDNSレコードとCatch-allルールを別途設定する必要があります。 アペックスドメインのみに電子メールルーティングを有効にしても**サブドメインには適用されず**、サブドメインは**親ドメインの電子メールルーティング設定を継承しない** — 個別に有効化されていないサブドメインへのメールは**配信に失敗する**。
