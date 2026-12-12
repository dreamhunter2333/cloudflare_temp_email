# Webhook の設定 {#configure-webhook}

> [!NOTE]
> Webhookを使用したい場合は、まず `KV` を結合し、`worker` 変数を `ENABLE_WEBHOOK = true` に設定してください。
>
> Webhookにより強力なメール解析機能を実装したい場合は、[ワーサムを使用してメール解析を行うWorkerの設定](./mail_parser_wasm_worker)を参照してください。

## Webhook URL の制限

Webhook URL は、認証情報を埋め込まない公開 `http`/`https` アドレスである必要があります。有効化、テスト、配信の際、localhost、プライベートアドレス、リンクローカルアドレス（クラウドメタデータを含む）、その他の特殊用途 IP は拒否されます。リダイレクトは追跡されません。既存の URL がリダイレクトに依存している場合は、最終的な宛先に置き換えてください。無効化された Webhook は、ブロックされる旧 URL のままでも保存（オフ）できますが、URL を修正するまで再有効化は拒否されます。1 つの配信が失敗しても、同じメールの他の Webhook の送信は妨げられません。

## 前提条件 {#prerequisites}

`webhook service`を設定したり、`third-party platform`を使用する必要があります。 このサービスは、`POST`リクエストを受信し、`json`データを解析できるようにする必要があります。

このプロジェクトでは、[songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher)をWebhookサービスの例として使用しています。

- [msgpusher.com](https://msgpusher.com)が提供するサービスを利用できます。
- `message-pusher`サービスを自前でホストすることも可能です。[songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher)を参照してください。

## 管理者 グローバルWebhookの設定 {#admin-configure-global-webhook}

![telegram](/feature/admin-mail-webhook.png)

## 管理者はWebhookの使用を許可する {#admin-allow-email-to-use-webhook}

![telegram](/feature/admin-webhook-settings.png)

## 特定のメール用のWebhookを設定する {#configure-webhook-for-a-specific-email}

![telegram](/feature/address-webhook.png)

## メールフィルター {#mail-filters}

![Webhookフィルターエディタ](/feature/webhook-filter.webp)

管理用メールWebhookまたはメールボックスWebhookの設定に条件を追加する。 各Webハックは、独自のフィルターを独立して評価します。 不一致が発生した場合、そのWebhookのみがスキップされます。メール保存、ブラックリスト、転送、Telegram通知には影響しません。 新しい環境変数やデータベースのマイグレーションは不要です。

この式は、`url`、`headers`、および`body`と共にオプションの`filter`プロパティに保存され、Bodyテンプレートの中には含まれません。欠落または`null`のフィルターは既存の動作を維持します：すべてのメッセージを送信します。ビジュアルエディタとJSONエディタは同じ構造を使用します。

```json
{
  "filter": {
    "operator": "and",
    "children": [
      { "field": "from", "operator": "regex", "value": "@example\\.com>$", "options": { "flags": "i" } },
      {
        "operator": "and",
        "children": [
          {
            "operator": "or",
            "children": [
              { "field": "subject", "operator": "contains", "value": "ALERT" },
              { "field": "subject", "operator": "regex", "value": "^DOWN\\b", "options": { "flags": "i" } }
            ]
          },
          {
            "operator": "not",
            "children": [{ "field": "text", "operator": "contains", "value": "maintenance" }]
          }
        ]
      }
    ]
  }
}
```

ページのJSONエディタで、`filter`内の式のみを入力し、外側の`filter`ラッパーは不要にします。

ルートとすべての子要素は、同じRuleタイプセレクターを共有します：Condition、AND、OR、NOT。 AND/ORは正確に2つのスロットを持ち、NOTは1つしか持たない。子要素はネスト可能である。 論理ノードは空のスロットから始まり、不完全なルールは保存できません。 子要素を削除するとそのスロットが空になり、ルートを削除するとフィルタリングが無効になります。 AND/ORに切り替えると子ノードが保持され、別のタイプに切り替えると新しいノードが作成されます。

Webhookを無効にすると、最後に保存されたフィルターが保持され、存在しない場合はフィルターは残らない。オンオフ操作では、現在のページ上のJSONデータやビジュアルドラフトは削除されない。ドラフトを修正し保存するには、再有効にする必要がある。

### フィールドと演算子 {#fields-and-operators}

| フィールド | 意味 |
| --- | --- |
| `from` | ボディの`${from}`と同一のパースされた送信機、例えば`GitHub <notifications@github.com>`;使用は名前か電子メールアドレスに一致するために含んでいます |
| `to` | 実際の配達先住所、Toヘッダーではない |
| `subject` | 解析された主題 |
| `text` / `html` | パースされたプレーンテキスト/HTML；存在しない内容は空文字列です。生のMIMEデータや添付ファイルの内容を検索しません。 |
| `header.List-ID`など | 名前付きヘッダーのすべての値。ヘッダー名は大文字小文字を区別しない。フィールドセレクターにカスタムフィールドを入力する |

- `and` / `or`は正確に2つの子を必要とします。`not`は正確に1つが必要です。子はネスト可能であり、ルートも単一のフィールド条件であることもあります。子は`null`になれません。3つ以上の条件を組み合わせるにはネストを利用してください。
- `regex`はネイティブJavaScriptの`RegExp`を使用し、デフォルトでは大文字小文字を区別します。 オプションの`options.flags`: `i` (大文字小文字を無視), `m` (マルチラインアンカー), `s` (ドットが新行をマッチする). JavaScriptのルックアヘッドとバックリファレンスがサポートされています。保存時にバックエンドが式をコンパイルし、検証します。 ユーザースクリプトは決して実行されません。
- ネイティブの正規表現は、線形の実行時間を保証しません。ルールの長さやノードの制限も、バックトラックのリスクを排除できません。単純な式を使用し、ネストされた繰り返しや、Worker CPUを消費する可能性のある他の高コストなパターンを避けてください。
- 繰り返しのヘッダーについては、どの一致する値も条件を満たします。`not`を使って囲むと、すべての値が一致しない必要があります。欠落したヘッダーは空のリストであり、値とは一致しません。フィルタリングは送信者認証ではなく、SPF/DKIM/DMARCの代わりにはなりません。
- 制限：8レベル、100ノード、フィールド名は100文字、値は500文字 フロントエンドは、エディタがサポートする構造、フィールド、オプションキーのみをチェックします。正規表現のコンパイルは行いません。 バックエンドは、ルールを保存またはチェックする際に、正しい正規表現の構文とフラグを検証します。 エラーはページ上に表示され、保存された設定は変更されません。 既存のTestアクションはフィルタードラフトの影響を受けません。
- パーサリング/評価の失敗はそのWebhookをスキップし、エラーをログに記録します。`not`は失敗をマッチに変換できません。フィルターのない設定では古いパスが保持されます。既存のBody変数やレンダリングは変更されません。

添付ファイルの削除では、既存のフローを使用してメールを再構築し、SMTPエンベディング送信者を置き換える代わりに、元のFromヘッダーを元の順序で復元します。 元メッセージにFromヘッダーがない場合、生成された行は削除されます。 欠落または無効なFromは、添付ファイルの削除を妨げません。また、配信フィルタリングや保存メールのチェックでは、同じ`from`と`header.From`が使用されます。 他のヘッダー、件名、本文のエンコーディングは、削除前後でバイト単位で同等であることを保証するものではなく、既存の処理方法を維持します。`to`は常に実際の配達先住所を意味します。

### テキスト演算子と大文字小文字の区別 {#text-operators-and-case-sensitivity}

フィルターのオペレーターセレクターから直接適切な動作を選択できます。ケースセンシティビティのチェックボックスはありません。

| 大文字小文字に関係なく（デフォルト） | ケースシステム | 意味 |
| --- | --- | --- |
| `equals`と同等 | 等しい（大文字小文字が重要） `equalsCaseSensitive` | フィールド全体を一致させる |
| `contains`を含む | `containsCaseSensitive`を含む（大文字小文字が区別される） | フィールド内のどこにでもテキストを探す |
| `startsWith`で始まります | `startsWithCaseSensitive`で開始する（大文字小文字が区別される） | フィールドの開始部分に合わせる |
| `endsWith`で終わる | `endsWithCaseSensitive`で終わる（大文字小文字が区別される） | フィールドの端に合わせる |

例えば、`DOWN service`の主題は`down`を**コンテンツ**と一致しますが、**含有量(感度が高い)**では一致しません。 値を`DOWN`に変更すると、両方に合致します。 Webhookリクエストを送信せずに確認するには、フィルターエリアで**Check only → Specify ID → Check only**を使用してください。

JSONとセレクターは同じ演算子を使用し、大文字小文字の区別はありません。この**含まれる（大文字小文字区別あり）**条件をJSONエディタに直接貼り付けしてください。

```json
{ "field": "subject", "operator": "containsCaseSensitive", "value": "DOWN" }
```

テキスト演算子は`options`を受け付けません。空値は許可されます。例えば、空文字列を使った**Equals**は空のボディと一致します。正規表現では`options.flags`を使用します。`i`を入力すると大文字小文字を区別しないようになります。

### テストと再利用 {#testing-and-reuse}

**Check only**はフィルターエリアに専用ダイアログを開き、ランダムなメールや指定されたIDを選択します。Webhookを送信せずに現在の草案を評価します。実際のメールが必要であり、選択されたIDにはメールボックスの所有権チェックが適用されます。

元の **試験結果** ボタンとダイアログは、その動作を保持します: 独自にメールを選択し、フィルタの不一致やそのドラフトが無効であっても、設定された webhook **フィルターを使わずに** を送信します。 接続性とボディレンダリングのテストに使用します。 2つの操作は、メールの選択と読み込み状態が独立しています。 実際の受信メールは、保存されたフィルターを使用して配信を決定しています。

専用のPOST `/api/webhook/check_filter` および `/admin/mail_webhook/check_filter` は `{ "filter": expression, "mail_id": optionalMailId }` のみを受け付け、 `{ "success": true, "matched": true/false }` を返します。 URL、ヘッダー、本文は不要です。リクエストは送信されず、添付ファイルのリンクも生成されません。 `filter`を省略すると、すべてのメールがマッチします。 実際のメールが必要であり、メールボックスのチェックはそのメールボックスのメールのみを読むことができます。

設定の保存、ルールチェック、配信テストでのJSONパーサーエラーは、既存のグローバルエラーハンドラーを使用し、500を返します。有効なJSONであってもリクエスト構造が不正な場合は400を返します。保存された設定を置き換えずに、不正なフィルターも保存やチェックで拒否されます。

既存の `/api/webhook/test` および `/admin/mail_webhook/test` は、設定情報に加えてオプションの `mail_id` を受け入れ、`filter` を読み取ったり検証したりすることなく、元のクエリや送信フローを維持します。 成功した場合は `{ "success": true }` が返され、配達失敗時の応答は変更されません。 `check_only`パラメータはありません。 メールのないランダムテストでは元のサンプル内容が保持される。adminテストにおける`${to}`は`admin@test.com`のままである。

汎用バックエンドモジュール `worker/src/utils/filter.ts` は、`compileFilter(expression, isFieldAllowed, operators)` を実装し、式を文字列や文字列配列のフィールドを受け取る関数に変換・コンパイルする検証機能を提供します。 演算子を拡張するためにパラメータコンパイラを登録する。 メール特有のマッピングや配信リストのフィルタリングは、`common.ts`内の既存のWebhook処理機能の隣に実行されます。ハンドラは既存のWebhook設定APIファイルに存在し、ルートから直接参照されます。 汎用的なフロントエンドコンポーネント `FilterEditor.vue` は、webhook APIに依存することなく、`v-model`、`fields`、`operators`（オプションエディタ定義を含む）を受け入れます。 既存の`WebhookComponent.vue`は、Webhook専用のFilterラッパーを使わずに、フィールド、演算、そして独立したチェックダイアログを直接設定します。 既存のdelivery-test関数とダイアログは変更なしです。 他の機能は、エディタを再利用するために独自の設定を提供できます。

## Webhookテンプレートの例 {#webhook-template-examples}

### Telegram Bot Push {#telegram-bot-push}

Webhookを通じて直接Telegram Bot APIを呼び出すことで、メール通知をプッシュします。完全なTelegram Bot統合を導入したくない、またはカスタムプッシュフォーマットが必要な場合に適しています。

- **URL**: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage`
- **方法**: `POST`
- **ヘッダー**:

```json
{
    "Content-Type": "application/json"
}
```

- **本文**:

```json
{
    "chat_id": "YOUR_CHAT_ID",
    "text": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

> [!TIP]
> `chat_id`を取得するには、Botにメッセージを送信し、その後 `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` にアクセスして、応答の中の`chat.id`フィールドを探すことです。

### WeChat Work Bot Push {#wechat-work-bot-push}

- **URL**: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY`
- **方法**: `POST`
- **ヘッダー**:

```json
{
    "Content-Type": "application/json"
}
```

- **本文**:

```json
{
    "msgtype": "text",
    "text": {
        "content": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
    }
}
```

### Discord Webhookのプッシュ {#discord-webhook-push}

- **URL**: `https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN`
- **方法**: `POST`
- **ヘッダー**:

```json
{
    "Content-Type": "application/json"
}
```

- **本文**:

```json
{
    "content": "**New Email**\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

## Webhookデータフォーマット {#webhook-data-format}

最終的な本文に添付ファイルのリンクを直接挿入する：

- `${attachmentLinks}`: すべての添付ファイルのプレーントゥルURL。行ごとに1つずつ、ファイルタイプのフィルタリングはなし。
- `${attachmentMarkdownLinks}`:Markdownは、ファイルタイプのフィルタリングなしで、すべての添付ファイル、1行につき`[filename](URL)`をリンクします。

たとえば、`{"content":"Attachments:\n${attachmentMarkdownLinks}"}`。 拡張リストは、添付ファイルやバックエンドURLがないと空になります。 リンクの表示は受信プラットフォームによって決定されます。 Webhookテストボタンも、選択したテストメールの添付ファイルを使用してこれらの変数をサポートします。

`${attachments}`は、`filename`、`mimeType`、`url`の各アタッチメントのJSON配列を提供します。このプレースホルダをJSON値、**引用なし**として直接入力します。

```json
{"attachments": ${attachments}}
```

出力例:`{"attachments":[{"filename":"a.png","mimeType":"image/png","url":"https://temp-email-api.example.com/open_api/a/123/0/..."}]}`. 添付ファイルのないメールは、`[]`を生成します。 添付 URL は BACKEND_URL を使用しており、直接使用できます。 添付文書は署名に含まれていますので、インデックスを変更すると、別の添付ファイルへのアクセスを許可できません。 リンクは一時的なアクセス資格情報です: HTTPS を使用して、それらを公に共有しないでください。

URLを取得するには、Workerの`FRONTEND_URL`をフロントエンドのアドレスに設定する必要があります。または、`id` = `FRONTEND_URL + "?mail_id=" + id`を使って自分でURLを構築することもできます。

```json
{
    "id": "${id}",
    "url": "${url}",
    "from": "${from}",
    "to": "${to}",
    "subject": "${subject}",
    "raw": "${raw}",
    "parsedText": "${parsedText}",
    "parsedHtml": "${parsedHtml}",
    "attachments": ${attachments},
    "aiExtractType": "${aiExtractType}",
    "aiExtractResult": "${aiExtractResult}",
    "aiExtractResultText": "${aiExtractResultText}"
}
```

AIメール抽出が有効になっている場合、Webhookテンプレートでは`aiExtractType`、`aiExtractResult`、`aiExtractResultText`のプレースホルダを使用できます。抽出結果がない場合は、これらのプレースホルダは空の文字列になります。

**Test**をクリックしてランダムなメールアドレス（デフォルト）を選択するか、メールIDを指定します。 指定されたメールが欠落している場合、ランダムなメールに切り替えることなくエラーが返される。 メールボックステストでは、そのメールボックスのメールのみを使用できます。管理者は任意のメールを選択できます。 既存の `/api/webhook/test` および `/admin/mail_webhook/test` エンドポイントでは、リクエストボディ内に正の整数 `mail_id` をオプションで受け付けます。 それを省略すると、ランダム選択が維持されます。 UIはこのフィールドをテスト目的のみで送信し、Webhook設定に保存することはありません。

各`url`は直接バックエンドのアタッチメントエンドポイントにアクセスします。 `JWT_SECRET`で署名され、24時間後に有効期限が切れます。 署名は、大文字小文字を問わない署名検証が可能で、HMAC-SHA256の切り捨て処理がない、52文字の小文字ベース32文字列を使用します。 PNG、JPEG、GIF、WebP画像以外のファイルはダウンロード形式で提供されます。 エンドポイントは、メールが削除された後や、設定によって保存前にアタッチメントが削除された場合、アタッチメントを取得できません。

Worker内で`BACKEND_URL = "https://temp-email-api.example.com"`を、公開用のベースURLとして設定します（末尾のスラッシュがサポートされます）。フロントエンドプロキシは不要です。アタッチメントURLが設定されていない場合は空のままです。メールページのリンクは引き続き`FRONTEND_URL`を使用します。

`ENABLE_WEBHOOK`が無効になっている場合、署名が有効でなくても添付ファイルのダウンロードは403を返します。 リクエストは、電子メールデータベースの照合や解析ステップには到達しません。 アップロードファイルのダウンロードにはKVは不要ですが、Webhook設定の保存や読み込みには依然としてKVが必要です。
