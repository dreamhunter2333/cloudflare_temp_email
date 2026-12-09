# Telegram Bot の設定 {#configure-telegram-bot}

ここで試す：[@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning 注意
Workerのデフォルトの`worker.dev`ドメイン証明書はTelegramではサポートされていません。Telegram Botを設定する際は、カスタムドメインを使用してください。
:::

> [!NOTE]
> Telegram Botを使用したい場合は、先に`KV`を結合してください
>
> Telegram Botが必要でない場合は、このステップを飛ばすことができます。
>
> Telegramの電子メール解析機能をより強化したい場合は、[ワーサムを使用して電子メール解析を行うWorkerの設定](./mail_parser_wasm_worker)を参照してください。

## Telegram Botの設定 {#telegram-bot-configuration}

まずTelegram Botを作成し、`token`を取得した後、以下のコマンドを実行して`token`をセキュリティ設定に追加してください。

> [!NOTE]
> 面倒に感じる場合は、`wrangler.toml`の`[vars]`の下にテキスト形式で記述してもよいが、これは推奨されない。

UIを通じてデプロイした場合、Cloudflare UIインターフェースの`Variables and Secrets`の下に追加できます。

```bash
# Switch to worker directory
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### Webhook の認証 {#webhook-authentication}

専用の `TELEGRAM_WEBHOOK_SECRET` を Worker Secret として保存します。英数字、アンダースコア、ハイフンのみを使い、1～256 文字にしてください。32 バイトの乱数を 16 進数にした値が適しています。新しいボットでは、シークレットを設定してから **初期化** をクリックします。

シークレットが未設定または空の場合、既存のボットは従来どおり動作します。認証を有効にするには、Worker Secret を設定してから **初期化** をクリックします。先に Telegram の `setWebhook` で現在の URL を同じ `secret_token` とともに再登録し、その後で Worker Secret を設定する方法もあります。保留中の更新を残すため、`drop_pending_updates` は指定しません。切り替え中は、シークレットが一致しない配信で HTTP 401 が返ることがあります。Telegram は配信に失敗した更新の送信を再試行し、未配信の更新を最大 24 時間保持します。

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## ボット {#bot}

- ホワイトリストユーザーを設定できます
- `Initialize`をクリックして設定を完了します。
- 現在の設定状況を確認するには、`View Status`をクリックしてください。

![telegram](/feature/telegram.png)

## 言語切替 {#language-switching}

> [!NOTE]
> この機能はv1.2.0以降で利用可能です。

`/lang <言語コード>` で表示言語を設定できます。 `zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`.

### 言語切替を有効にする {#enable-language-switching}

この機能を有効にするには、Worker変数で`TG_ALLOW_USER_LANG = true`を設定する必要があります。

### 使用法 {#usage}

- `/lang zh` - 中国語に切り替え
- `/lang en` - 英語に切り替え
- `/lang` - 現在の言語設定を表示する

言語設定はKVに保存され、各ユーザーが独自に設定できます。

## ユーザーごとのメールプッシュ {#per-user-mail-push}

Telegram Botは**ユーザーごとのプッシュ通知**をサポートします。ユーザーがアドレスを登録すると、そのアドレスで受信したメールは自動的に該当するユーザーにプッシュされます。

### ユーザーワークフロー {#user-workflow}

1. TelegramでデプロイされたBotを探す
2. 新しいアドレスを作成するには `/new [name@domain]` を、既存のアドレスをバインドするには `/bind <credential>` を使用してください。
3. 接続が完了すると、アドレスに郵便物が届いた際に**自動的にプッシュ通知が届きます**
4. `/address`を使用して、自分の登録された住所を確認します
5. `/unbind <address>`を使用してアドレスを解除します。

> [!TIP]
> 各ユーザーは最大 `TG_MAX_ADDRESS` 個（デフォルトは5）のアドレスを割り当てることができます。

### グローバルプッシュ {#global-push}

管理者は、管理パネルの`Settings` -> `Telegram`で**グローバルメールプッシュ**を有効にでき、すべてのメールを指定されたTelegramユーザーIDのリストにプッシュできます。

- `enableGlobalMailPush`: グローバルプッシュを有効にする
- `globalMailPushList`: グローバルプッシュを受信するTelegramユーザーIDのリスト

> [!NOTE]
> グローバルプッシュとユーザーごとのプッシュは同時に機能できます。グローバルプッシュリストに含まれるユーザーにアドレスが割り当てられている場合、2つの通知が届きます。

### アタッチメント・プッシュ {#attachment-push}

> [!NOTE]
> この機能はv1.5.0以降で利用可能です。

`ENABLE_TG_PUSH_ATTACHMENT = true` を設定すると、添付ファイルを Telegram のメディアグループとして送信します。グループには 2 件以上が必要なため、添付が 1 件だけの場合や最後のグループが 1 件だけの場合は送信されません。

- 単一ファイルのサイズ制限は50MBです（Telegram Bot APIの制限）。過大な添付ファイルはスキップされます。
- `sendMediaGroup`を通じて、最大6個までの複数の添付ファイルを一括で送信されます。
- 最初の添付ファイルには、送信者と件名がキャプションとして含まれています

## ミニアプリ {#mini-app}

コマンドラインまたはUIインターフェースを通じて展開可能

### UI展開 {#ui-deployment}

下記の `telegram-frontend.zip` を編集し、[Pages ダッシュボードの手順](/ja/guide/ui/pages) に沿ってアップロードします。

> [!NOTE]
> ここからzipファイルをダウンロードしてください。[telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> zipファイル内のindex-xxx.jsファイルを修正する。ここでxxはランダムな文字列です。
>
> `https://temp-email-api.xxx.xxx`を検索し、自分のWorkerドメインに置き換えて、新しいzipファイルをデプロイします。

### コマンドラインでのデプロイ {#command-line-deployment}

```bash
cd frontend
pnpm install
```

初回デプロイでは `frontend` で `.env.example` から `.env.prod` を作成します。使用するシェルに合わせて実行してください。

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

ビルド前に `.env.prod` を編集します。`VITE_IS_TELEGRAM=true` を設定し、`VITE_API_BASE` の例をデプロイ済み Worker の HTTPS URL に置き換えます。末尾のスラッシュは省きます。

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

`YOUR_TELEGRAM_PAGES_PROJECT` はミニアプリ専用の Pages プロジェクト名に置き換えます。 ミニアプリ専用の Pages プロジェクトで本番ブランチを `production` に設定します。以下のデプロイコマンドは両方ともこのブランチを使用します。

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Windowsユーザー向け：npmスクリプトにおけるインラインの`VITE_IS_TELEGRAM=true`環境変数はWindowsでは動作しません。
> `.env.prod`ファイルに`VITE_IS_TELEGRAM=true`を手動で設定し、その後通常のビルドコマンドを使用してください。
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- デプロイ後、管理画面の`Settings` -> `Telegram Mini App`ページの`Telegram Mini App URL`にウェブURLを入力してください。
- `@BotFather`で `/setmenubutton`を実行し、ウェブアドレスを入力して、左下隅の`Open App`ボタンを設定してください。
- 新しいアプリを作成し、ミニアプリを登録するには、`@BotFather`で `/newapp` を実行してください。
