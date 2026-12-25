
# メール送信の設定 {#configure-email-sending}

メールの受信には送信チャネルは必要ありません。このプロジェクトからメールを送信するには、以下の方法のいずれかを設定してください。これらの方法は併用可能です。システムは次節で説明する優先度を使用して、各要求に対して適切なチャネルを選択します。

| メソッド | 最適です | 必要な設定 | 特徴 |
|--------|----------|------------------------|-----------------|
| Cloudflare `send_email`バインディング | 既にCloudflare Email Serviceを使用している導入環境で、サードパーティの依存関係を減らしたい場合 | `SEND_MAIL`バインディングと、Email Serviceに登録された送信者ドメイン。空でない`SEND_MAIL_DOMAINS`は、フォールバックチャネルの送信者ドメインを制限する。 | 直接ワーカー連携；任意受信者送信にはWorkers Paidが必要 |
| APIの再送信 | 管理型送信サービスを迅速に導入する | `RESEND_TOKEN`、またはドメイン固有の`RESEND_TOKEN_<DOMAIN>`、およびResendで検証された送信ドメイン | 簡単な設定です。クォータや制限はResendプランに依存します |
| SMTP | 既存のSMTPサービスや自己管理型送信インフラ | `SMTP_CONFIG` | 最もカスタマイズ可能。サービス、認証情報、接続性を自分で管理できます。 |

::: tip 推奨
デフォルトの送信チャネルとしてCloudflareの`send_email`バインディングを使用します。 「Workers Paid」では、`SEND_MAIL`をバインドし、送信者ドメインをEmail Serviceに登録することで、送信者ドメインが任意の外部アドレスに直接送信できるようになります。 メールルーティング機能のみを使用する場合、アカウント内の認証された送付先アドレスに無料でメールを送信できます。

Workers Paidには月間3,000件のメッセージが含まれ、その後1,000件のメッセージあたり$0.35がかかります。
:::

## 送信チャンネル優先度 {#send-channel-priority}

各 `/api/send_mail` リクエストは順番にチャンネルにマッチします。**最初のハイトが送信されます**：

| 注文 | 状態 | チャンネル | 残高を差し引く |
|-------|-----------|---------|----------------|
| 1 | `SEND_MAIL`は`verifiedAddressList`内の**AND**受信者を結びつける | Cloudflareバインディング（互換モード） | 直接送信に成功した場合は消費しない |
| 2 | `RESEND_TOKEN` または `RESEND_TOKEN_<DOMAIN>` を設定する | APIの再送信 | はい |
| 3 | `SMTP_CONFIG`には現在のドメインに関する項目があります。 | worker-mailer SMTP | はい |
| 4 | `SEND_MAIL`がバインドされ、送信者ドメインが`SEND_MAIL_DOMAINS`で許可されている、またはリストが未設定/空の場合（上記のいずれでもない） | **Cloudflareバインディング（推奨の主要方法）** | はい |
| — | 上記のどれもない | 例外を発生させる | — |

> [!NOTE]
> Worker の Secret `SEND_MAIL_FALLBACK_PROVIDERS` に `[{"provider":"resend","resendToken":"re_..."},{"provider":"smtp","smtpConfig":{"example.com":{"host":"smtp.example.com","port":465,"secure":true,"authType":["plain","login"],"credentials":{"username":"...","password":"..."}}}}]` のような順序付き JSON 配列を指定します。各項目は専用の Resend トークン、または `SMTP_CONFIG` と同じ形式のドメイン別 SMTP 設定を使用します。送信に失敗すると、成功するまで順に次の経路を試します。受け付け後にタイムアウトすると、重複して届く場合があります。予備経路での送信に成功すると、通常の残高引き落としルールが適用されます。
>
> 予備の Resend 設定に `"domains":["example.com"]` を追加すると、大文字と小文字の違いや前後の空白を無視して送信元ドメインを完全一致で照合します。`domains` を省略するとすべてのドメインが対象になり、`[]` を指定するとその設定をスキップします。
>
> 管理画面のユーザー設定で主送信元を残し、**予備の確認メール送信元**に使用順でアドレスを追加します。各アドレスには送信設定済みのドメインを使用します。すべての試行で同じ確認コードを使います。実際に送信したメールボックスの送信済みフォルダーを閲覧できる人は、認証コードも確認できます。システムの確認メールは送信元アドレスの残高を消費せず、サイト全体の送信数に加算されます。

## Cloudflareの`send_email`バインディングを使用する（推奨） {#using-the-cloudflare-send-email-binding-recommended}

CLIを使ってデプロイする場合のみ利用可能。`wrangler.toml`に追加してください：

```toml
# Send emails via the Cloudflare send_email binding
send_email = [
   { name = "SEND_MAIL" },
]
```

> [!warning] 重要
> バインディング名は`SEND_MAIL`でなければなりません。これはCloudflareの公式な`SEND_EMAIL`の例とは異なります。

以下の手順を踏んだ後、直接任意の外部アドレスに送信できます：

1. CloudflareダッシュボードのEmail Serviceで送信者ドメインを接続する（任意の受信者からの送信にはWorkers Paidが必要）
2. 上記の`send_email`バインディングを`wrangler.toml`に追加する
3. Workerをデプロイする

デフォルトでは、追加の環境変数は必要ありません。 フォールバックチャンネルを制限するには、`SEND_MAIL_DOMAINS`を `["example.com"]`のような有効なJSON配列に設定してください。 空でない配列では、リストされた送信者ドメインのみが許可されます。設定を解除したり空の状態にしたりすると、すべてのドメインが許可されます。 有効でないJSON値は空リストとして解析されるため、すべてのドメインが許可されます。そのため、`example.com`のような単純な値は使用しないでください。

## Resendを使ったメール送信 {#send-emails-using-resend}

`https://resend.com/domains`で登録し、指示に従ってDNSレコードを追加してください。

> [!WARNING] CloudflareにおけるDNSレコードプロキシの状態
> ドメイン検証CNAMEレコードの再送信では、**DNSのみ**に設定する必要があります（灰色の雲）
> Cloudflare DNSダッシュボード。プロキシされた（オレンジ色のクラウド）レコードは、Resendを防ぐことになります。
> 検証が完了し、1回の失敗が起きても数時間かかることがある
> 再試行が利用可能になりました。 [#515](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/515)を参照してください。

DNS プロバイダーがゾーン名を自動で補う場合は、ゾーンからの相対名を入力します。たとえば `b.example.com` ゾーンで `a.b.example.com` を登録する場合は `a` と入力します。MX レコードを追加したら、公開された名前を確認できます。

```bash
nslookup -qt="mx" a.b.example.com 1.1.1.1
```

`API KEYS`ページで`api key`を作成します。

次に、以下のコマンドを実行してsecretsに`RESEND_TOKEN`を追加します：

> [!NOTE]
> 面倒に感じる場合は、`wrangler.toml`の`[vars]`の下にテキスト形式で直接記入することもできますが、これは推奨されません。

UIを通じてデプロイした場合、Cloudflare UIインターフェースの`Variables and Secrets`の下に追加できます。

```bash
# Switch to worker directory
cd worker
wrangler secret put RESEND_TOKEN
```

異なる`api keys`で複数のドメインを持っている場合は、`wrangler.toml`で複数のシークレットを追加することができます。たとえば、`RESEND_TOKEN_` + `<UPPERCASE DOMAIN WITH . REPLACED BY _>`という名前です。

```bash
wrangler secret put RESEND_TOKEN_XXX_COM
wrangler secret put RESEND_TOKEN_DREAMHUNTER2333_XYZ
```

## SMTPを使用したメールの送信 {#send-emails-using-smtp}

`SMTP_CONFIG`のフォーマットは以下の通りです。**キーは自分の送信ドメインでなければならず、値はSMTP設定です**。

SMTP設定形式の詳細については、[zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)を参照してください。

> [!warning] 重要
> JSONキー（下例の`your-domain.com`のように）は、**自分のドメイン**に置き換えなければなりません。これは`DOMAINS`変数で設定されたドメインです。
> これは最もよく見られる設定の間違いの一つです。例のドメインをそのままコピーしないでください。

```json
{
    "your-domain.com": {
        "host": "smtp.example.com",
        "port": 465,
        "secure": true,
        "authType": [
            "plain",
            "login"
        ],
        "credentials": {
            "username": "your-smtp-username",
            "password": "your-smtp-password"
        }
    }
}
```

**フィールド参照:**

| フィールド | 説明 |
|-------|-------------|
| キー（例：`your-domain.com`） | 送信用ドメインは、`DOMAINS`に設定されたドメインと一致する必要があります。 |
| `host` | SMTPサーバーアドレス、例：`smtp.mailgun.org`、`smtp.gmail.com`、または自社でホストしたSMTPサーバー |
| `port` | SMTPポートは、通常 `465` (SSL) または `587` (STARTTLS) です。 |
| `secure` | SSL/TLSを使用するかどうか。ポート465の場合は`true`、ポート587の場合は`false`に設定します。 |
| `authType` | 認証方法は、通常 `["plain", "login"]` です |
| `credentials.username` | SMTPサーバーログインユーザ名 |
| `credentials.password` | SMTPサーバーログインパスワード |

異なるSMTPサービスを使用する**複数のドメイン**がある場合は、同じJSON内に複数のキーを追加してください：

```json
{
    "domain-a.com": {
        "host": "smtp.mailgun.org",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@domain-a.com", "password": "xxx" }
    },
    "domain-b.com": {
        "host": "smtp.gmail.com",
        "port": 465,
        "secure": true,
        "authType": ["plain", "login"],
        "credentials": { "username": "user@gmail.com", "password": "app-password" }
    }
}
```

次に、以下のコマンドを実行して`SMTP_CONFIG`をsecretsに追加します：

> [!NOTE]
> 面倒に感じる場合は、`wrangler.toml`の`[vars]`の下にテキスト形式で直接記入することもできますが、これは推奨されません。

UIを通じてデプロイした場合、Cloudflare UIインターフェースの`Variables and Secrets`の下に追加できます。

```bash
# Switch to worker directory
cd worker
wrangler secret put SMTP_CONFIG
```

## ユーザーアカウント、メールボックス、メールアドレス、送信権限 {#user-accounts-mailboxes-email-addresses-and-send-permission}

これらの概念は関連していますが、異なるオブジェクトを指します。

| コンセプト | 説明 |
|---------|-------------|
| ユーザーアカウント | ユーザーセンターにログインし、複数のメールボックスをリンクや管理が可能です。アカウントのメールアドレスは自動的に送信先または受信先アドレスにはなりません。 |
| メールボックス | 受信トレイ、送信されたメール、送信機能、メールボックス設定を含む、ユーザー向けオブジェクト |
| メールアドレス | メールボックスを識別する具体的な値、例えば `name@example.com` のようなものです。現在のメールボックスは、そのアドレスJWTによって認証されます。 |
| 許可とバランスを送信する | `address_sender`内の許可とバランス記録は、**メールアドレスごとに**独立して管理されます。`NO_LIMIT_SEND_ROLE`で設定されたユーザーロールは、アドレスのバランスチェックを回避できます。 |

同じユーザーアカウントに複数のメールアドレスが割り当てられている場合、送信権限や残高は共有されません。アドレスでの送信許可を申請するには：

1. メールを送信する必要のあるメールボックスに切り替える
2. **メール送信**ページを開く
3. **Request Access**をクリック

このリクエストは、その時選択されたアドレスにのみ影響します。別のアドレスに切り替えた後は、そのアドレスの自己バランスを確認し、必要に応じて別途許可を取得してください。メールアドレスは、ユーザーアカウントに束縛されることなく送信許可を持つこともできます。

## 送金残高メカニズム {#send-balance-mechanism}

メールアドレスはメールを送信するために独自の送信残高が必要です。この残高機構の仕組みは次のようになります：

D1 `v0.0.14` · `DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE = true` · `DEFAULT_SEND_BALANCE = 5`

この設定では、送信権限の記録がないメールボックスに限り、連携後に一度だけ 5 通分の送信枠を付与します。審査待ちの申請がある場合も対象外です。自動付与は「審査済み」、手動申請は「審査待ち」です。メールボックスを削除すると既存の記録は「無効」として残り、送信が無効になり残高がゼロになります。同名で再作成後は残高ゼロで再審査を申請できます。初期枠の再付与には管理者による記録の削除が必要です。

1. **自動初期化デフォルト割当**: `DEFAULT_SEND_BALANCE > 0`の場合、ユーザーが送信ページを開いたり、初めてsend-mail APIを呼び出したりすると、システムが自動的にデフォルト割当を初期化します。
2. **マニュアルリクエスト**: `DEFAULT_SEND_BALANCE = 0`の場合、フロントエンドで対象のメールアドレスに切り替え、**Request Access**をクリックして、現在のアドレス用の保留中の送信アクセス記録を作成します。
3. **無制限送信**: 以下の方法で残高チェックを回避できます:
   - 管理コンソールの「無制限送信アドレスリスト」にアドレスを追加する
   - `NO_LIMIT_SEND_ROLE`環境変数を設定し、制限なく送信可能なロールを指定します。

> [!NOTE]
> コードを引き換えると対象のメールボックスの送信枠が増えます。記録がなく付与条件を満たす場合は、先に初期枠が付与されます。削除で既存の記録が無効になった場合、再作成後は引き換えた分だけ送信できます。管理者が停止した送信権限は管理者による再有効化が必要です。
>
> 互換モードでの送信に成功すると、送信数に計上されますが残高は減りません。残高チェックの対象となる送信者は、レイヤー 2～4 または予備経路で送信に成功すると残高を消費します。
>
> 送信制限は、管理用送信エンドポイントを含む、**すべて**の送信チャンネルに適用されます。
>
> 日次および月次のウィンドウは**UTC**で計算されます。
>
> 現在の制限実装は**ソフトガード**です。定期的なクォータ制御には適していますが、データベースエラーや高い並行性の場合には厳格なハードストップのコストゲートとして扱うべきではありません。

## Cloudflareの認証済み転送アドレスにメールを送信する {#send-emails-to-authenticated-forwarding-addresses-on-cloudflare}

一般的な使用例：オンボード化されていないドメインやWorkersのフリーティアユーザー。

この互換性モードでは、受信者が管理者`Verified Address List`にある場合にのみ、`SEND_MAIL`バインディングを介してメールが送信されます。
