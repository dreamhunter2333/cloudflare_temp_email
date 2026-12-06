# Cloudflare Workers バックエンド {#cloudflare-workers-backend}

> [!warning] 注意
> `worker.dev`ドメインは中国ではアクセスできません。カスタムドメインを使用してください。

1. `Compute (Workers)` -> `Workers & Pages` -> `Create`をクリック

    ![Workerの作成](/ui_install/worker_home.png)

2. `Worker`を選択し、`Create Worker`をクリックして名前を変更した後、`Deploy`をクリックします。

    ![worker1](/ui_install/worker-1.png)
    ![worker2](/ui_install/worker-2.png)

3. `Workers & Pages`に戻り、先ほど作成したWorkerを探し、`Settings` -> `Runtime`をクリックし、互換性日付を確認します。

    ![worker-runtime](/ui_install/worker-runtime.png)

    > [!NOTE]
    > `2026-08-04`以降の互換日付の場合、CloudflareはデフォルトでNode.jsの互換性を有効にしています。そのため、`nodejs_compat`を手動で追加する必要はありません。 既存のWorkerが以前の互換日付を使用している場合は、テスト後に日付を更新するか、手動で`nodejs_compat`を追加し続けてください。 既存の設定では、フラグを削除する必要はありません。
    >
    > 以前の互換日付であり、フラグがない場合、一般的なエラーには`No such module "path"`や`No such module "node:stream"`が含まれ、フロントエンドでは`Network Error`のみが表示される可能性があります。 [Cloudflare Node.jsの互換性](https://developers.cloudflare.com/workers/runtime-apis/nodejs/)をご覧ください。

4. [worker.js](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker.js)をダウンロードする

5. `Overview`に戻り、先ほど作成したWorkerを探し、`Edit Code`をクリックし、元のファイルを削除して`worker.js`をアップロードし、`Deploy`をクリックします。

    > [!NOTE]
    > アップロードするには、まず左メニューから「Explorer」をクリックしてください。
    > その後、ファイルリストウィンドウで右クリックし、コンテキストメニューの`Upload`を見つけます。
    > 下のスクリーンショットをご参照ください。 エディタで `\worker.js`のようなパスを手動で作成しないでください。 `No file system handle registered (\worker.js)`で保存が失敗した場合は、Explorerのファイルリストに戻り、右クリックでrootの`worker.js`をアップロードし、次に`Deploy`をクリックしてください。
    >
    > 参照: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker3](/ui_install/worker-3.png)

    ![worker-upload](/ui_install/worker-upload.png)

6. `Settings` -> `Variables and Secrets`をクリックし、画像のように変数を追加します。

    ![worker-var](/ui_install/worker-var.png)

    > [!NOTE] 注意
    > より多くの変数設定については、[Worker Variables Documentation](/ja/guide/worker-vars)をご覧ください。
    >
    > 文字列形式の変数には、最外側の引用符は不要であることに注意してください。
    >
    > `USER_ROLES`の場合、以下の形式で設定してください: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`

    推奨される変数一覧

    | 変数名              | タイプ        | 説明                                                            | 例                              |
    | -------------------------- | ----------- | ---------------------------------------------------------------------- | ------------------------------------ |
    | `PREFIX`                   | テキスト        | 新しいメール名のデフォルトプレフィス。プレフィスが不要な場合は省略可能 | `tmp`                                |
    | `DOMAINS`                  | JSON        | 一時的なメール用のドメインがすべて対応し、複数のドメインをサポート             | `["awsl.uk", "dreamhunter2333.xyz"]` |
    | `JWT_SECRET`               | テキスト/シークレット | JWTを生成する秘訣：JWTはログインや認証に使用されます    | `xxx`                                |
    | `ADMIN_PASSWORDS`          | JSON        | 管理コンソールのパスワード。設定されていない場合、コンソールへのアクセスは許可されません。   | `["123", "456"]`                     |
    | `ENABLE_USER_CREATE_EMAIL` | テキスト/JSON   | ユーザーがメールを作成できるかどうかを許可するか、設定されていない場合は許可しない | `true`                               |
    | `ENABLE_USER_DELETE_EMAIL` | テキスト/JSON   | ユーザーがメールを削除できるかどうかを指定するか | `true`                               |

    `openssl rand -hex 32` でランダムな `JWT_SECRET` を生成します。管理者パスワードでログインする場合は、`ADMIN_PASSWORDS` に独自の値を設定してください。

7. `Settings` -> `Bindings`をクリックし、`Add Binding`をクリックします。表示されている名前を入力し、先ほど作成したD1データベースを選択して、`Add Binding`をクリックします。

    > [!NOTE] 重要
    > ここでの`D1 Database`のバインディング名は大文字で`DB`でなければならないことに注意してください。 バインディングが`db`、`DATABASE`またはその他の名前である場合、`/open_api/settings`および `/admin/*`は動作しなくなります。一般的なフロントエンドの症状としては、`map`の初期化エラーや`Network Error`が発生します。

    ![worker-bindings](/ui_install/worker-bindings.png)

    ![worker-d1-1](/ui_install/worker-d1-1.png)

    ![worker-d1-2](/ui_install/worker-d1-2.png)

8. `Settings` -> `Triggers`をクリックすると、自分のドメインを追加するか、自動生成された`*.workers.dev`ドメインを使用できます。このドメインを記録しておくと、後でフロントエンドをデプロイする際に必要になります。

    > [!NOTE]
    > `worker`の`url`を開くと、もし`OK`が表示されれば、デプロイが成功したことになります。
    >
    > `/health_check`を開くと、もし`OK`が表示されれば、デプロイが成功したことになります。
    >
    > `/open_api/settings`を開く。JSONが返される場合、フロントエンドで必要な公開設定エンドポイントが正常に機能していることになります。Pagesをデプロイする前にこれを確認してください。

    ![worker3](/ui_install/worker-3.png)

9. ユーザ登録機能を有効にし、メール認証を送信する必要がある場合は、`KV`キャッシュを作成する必要があります。必要でない場合はこのステップを省略できます。

    > [!NOTE] 重要
    > ユーザ登録機能を有効にし、メール認証を送信する必要がある場合は、`KV`キャッシュを作成する必要があります。必要でない場合はこのステップを省略できます。
    >
    > ここでの`KV`のバインディング名は`KV`でなければならないことに注意してください。

    画像の通り、`Storage & Databases` -> `KV` -> `Create Namespace`をクリックし、`Create Namespace`をクリックします。

    ![worker-kv](/ui_install/worker-kv.png)

    ![worker-kv-0](/ui_install/worker-kv-0.png)

    それからクリックして下さい `Settings` -> `Bindings`, クリック `Add Binding`、表示されている名前を、選ぶために入れて下さい KV 作成し、クリックするだけで `Add Binding`

    ![worker-bindings](/ui_install/worker-bindings.png)

    ![worker-kv-1](/ui_install/worker-kv-1.png)

    ![worker-kv-2](/ui_install/worker-kv-2.png)

10. Telegram Botの設定

    > [!NOTE]
    > Telegram Botが必要でない場合は、このステップを飛ばすことができます。

    まずTelegram Botを作成し、`token`を取得してください。その後、`Variables and Secrets`に`token`を追加し、変数名を`TELEGRAM_BOT_TOKEN`と設定してください。

11. 管理ページでスケジュールタスクを使用してメールをクリーニングしたい場合は、`Settings` -> `Trigger Events` -> `Cron Triggers`でスケジュールタスクを追加する必要があります。

    > [!NOTE]
    > `cron`式を選択し、`0 0 * * *`と入力します（この式は深夜12時に実行することを意味します）。`Add`をクリックして追加します。この式はご自身のニーズに応じて調整してください。
    >
    > 管理ページで自動クリーンアップを有効にしても、それだけでは不十分です。 Workerの`scheduled`イベントが実際に実行されるように、Cron Triggerを追加する必要があります。 D1がサイズ制限に達すると、`D1_ERROR: Exceeded maximum DB size`で失敗すると、新しいメールは保存できませんし、symptomは「突然到着を中止します。 いくつかのメールを削除しても再び機能します。」

受信をテストする前に Email Routing を有効にし、Catch-all ルールをデプロイした Worker に向けます。[メールルーティングを設定する](../email-routing)
