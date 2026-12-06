# サブドメインのメール設定 {#configure-subdomain-email}

::: warning 注意
サブドメインのメールはメールを送信できない場合があります。送信にはメインドメインのメールを、受信にはサブドメインのメールのみを使用することを推奨します。

メールチャンネルはもはやサポートされていません。以下の参照は受信側のみに限られます。
:::

参照

- [サブドメインメールの設定](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/164#issuecomment-2082612710)

## ランダムな第二レベルのサブドメインアドレスを作成する {#create-random-second-level-subdomain-addresses}

基本ドメインのメールルーティングが既に設定されている場合、ユーザーがメールボックスを作成することも可能です。
自動生成されたランダムな第二レベルのサブドメインを持つアドレス、例えば：

- 基本ドメイン：`abc.com`
- 作成されたアドレス: `name@x7k2p9q1.abc.com`

メールボックスの隔離や、同じアドレスへの繰り返し届くアクセスを減らすのに役立ちます。

以下のWorker変数を追加する：

```toml
RANDOM_SUBDOMAIN_DOMAINS = ["abc.com"]
RANDOM_SUBDOMAIN_LENGTH = 8
```

- `RANDOM_SUBDOMAIN_DOMAINS`: ランダムまたは手動で入力されたサブドメインを許可する基本ドメイン
- `RANDOM_SUBDOMAIN_LENGTH`: ランダム文字列の長さ、範囲は `1-63`、`8`がデフォルト

create-address APIは、要求が明示的に指定されている場合にのみランダムなサブドメインを生成します
`enableRandomSubdomain: true`。「random subdomainの有効化」が有効な場合、フロントエンドがこのフィールドを送信する。
オプションがチェックされている。自分で `/api/new_address` または `/admin/new_address` を呼び出す場合、含めてください。
リクエストボディ：

```json
{
  "name": "test",
  "domain": "abc.com",
  "enableRandomSubdomain": true
}
```

`domain`は、`RANDOM_SUBDOMAIN_DOMAINS`で設定された基本ドメインでなければなりません。例えば`abc.com`のようなものです。
`team.abc.com`のような特定のサブドメイン下でアドレスを作成したい場合は、渡さないでください。
`enableRandomSubdomain: true`; 代わりに下記の直接サブドメイン方式を使用してください。

`RANDOM_SUBDOMAIN_DOMAINS`内のベースドメインについては、ウェブページと管理ページで**Normal Domain**が提供されます。
**ランダムサブドメインを使用**、および**カスタムサブドメインを使用**を単一選択モードとして使用します。カスタムモードでは、
`team`のみを入力し、フロントエンドはそれを `team.abc.com`として結合します。

> [!NOTE]
> この機能は、メールボックスが作成される際にランダムな第二レベルのサブドメインを追加するだけです。
>
> 現在、ランダムなサブドメインを全体的に強制するバックエンドスイッチはありません。API呼び出しは
> `enableRandomSubdomain: true`を指定しない場合、自動的にランダム化されません。

> [!IMPORTANT] ランダムなサブドメインに対してはワイルドカードMX DNSレコードが必要です
> ワーカーは `name@<random>.abc.com` のようなアドレスのみを生成する — **実際にメールが送信されるかどうか
> 到着は、`*.abc.com`のためのDNS/メールルーティングが設定されているかどうかに完全に依存します**。
> Cloudflare Email Routing は、 **コメントはありません。** ベースドメインの設定をサブドメインへ転送します。
> Cloudflareの[メールルーティング — サブドメイン](https://developers.cloudflare.com/email-routing/setup/subdomains/)を参照してください
> ドキュメント。
>
> `*.abc.com`を利用可能にする方法は2つあります：
>
> 1. **DNSのみワイルドカードMX(最も簡単な回避策)** — DNS で、既存の MX をコピーします。
>    `abc.com`上のレコード**をホストする際に`*`を使用し、各レコードの**優先度とターゲット値**を保持する。
>    これにより、`*.abc.com`はアペックスと同じMXターゲットに解決されるため、メールは正常に送信される。
>    同じCloudflareメールルーティングゾーンであり、apex Catch-allルールによって処理される
>    ワーカー側で。Cloudflare側の追加操作は不要です。
> 2. **Cloudflareダッシュボード「サブドメインの追加」** — メールルーティングで特定のサブドメインを追加する
>    ダッシュボードと、そのDNSおよびCatch-allルーティングルールを別途設定する。これは単に…
>    追加するサブドメインが特定されているため、任意のランダムなサブドメインには適していません。
>
> ランダムなサブドメインのメールボックスについては、**(1)**のオプションが推奨される。それがない場合は、
> ランダムサブドメイン機能はUIでは動作するように見えますが、受信メールは決して届きません
> ワーカー。
>
> 参照問題： [#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035)

## APIを使用して他のサブドメインを直接指定する {#let-apis-specify-other-subdomains-directly}

基準ドメインが`RANDOM_SUBDOMAIN_DOMAINS`に含まれていない場合でも、API呼び出し者は作成する必要があります
`team.abc.com`のようなアドレスを直接利用可能、有効化：

```toml
ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH = true
```

この機能が有効になった場合、`abc.com`が許可された基本ドメインリストに含まれている限り、以下のようになります。
アドレスは `/api/new_address` または `/admin/new_address` を通じて作成できます。

- `name@team.abc.com`
- `name@dev.team.abc.com`

> [!NOTE]
> このスイッチは、create-address APIのドメイン検証を緩和するだけです。フロントエンドは変更されません。
> ドメイン範囲を設定するか、Cloudflare側のサブドメインメールルートを自動で作成します。
>
> 管理パネルで既にオーバーライドが保存されている場合、**環境変数に従う**に切り替えることでオーバーライドを解除し、環境のフォールバック動作に戻ることができます。
