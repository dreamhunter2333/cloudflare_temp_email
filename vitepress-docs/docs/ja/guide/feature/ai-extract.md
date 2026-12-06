# AI によるメール認識 {#ai-email-recognition}

> [!NOTE]
> この機能はv1.1.0バージョンからサポートされています。
>
> この機能は[Alleプロジェクト](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54)からインスピレーションを得ています。

## 新機能 {#features}

メール認識機能は、受信するメールの内容を自動的に分析し、重要な情報を抽出します。2つの互いに排他的なモードをサポートしています。

| モード | 抽出内容 | プライバシー | 必要です |
| ---- | -------- | ------- | -------- |
| `local` (デフォルト) | **検証コード** (auth_code) のみ | 内蔵ルールはWorker内で実行され、メールの内容は**いかなるAIモデルにも送信されない** | 何も、費用はゼロ |
| `ai` | 確認コード、認証リンク、サービスリンク、サブスクリプションリンク、その他のリンク | メールの内容は、Cloudflareアカウント内のWorkers AIモデルに送信されます。 | ワーカーズAIバインド |

`ai`モードで認識されるタイプ：

- **検証コード** (auth_code) - OTP、セキュリティコード、確認コードなど
- **認証リンク** (auth_link) - ログイン、確認、アクティベーション、パスワードリセットリンク
- **サービスリンク** (service_link) - GitHub、GitLab、デプロイ通知、その他のサービス関連リンク
- **サブスクリプションリンク** (subscription_link) - 退会、サブスクリプションリンクの管理
- **その他のリンク** (other_link) - 他の貴重なリンク

抽出結果は自動的にデータベースの`metadata`フィールドに保存され、フロントエンドでは抽出した認証コードやリンクを直接表示でき、TelegramのプッシュやWebhookのプレースホルダも同じ結果を再利用します。

## 設定変数 {#configuration-variables}

| 変数名              | タイプ      | 説明                                                                                                                      | 例                          |
| -------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT`  | テキスト/JSON | メール認識を有効にするか（マスタースイッチ、両モードで必要）                                                        | `true`                           |
| `AI_EXTRACT_MODE`          | テキスト      | 認識モード：`local`は内蔵ルールのみを使用し、`ai`はWorkers AIを推奨します。設定されていない場合はデフォルトが`local`となり、他の値を指定するとエラーが発生し、認識がスキップされます。 | `local` |
| `AI_EXTRACT_MODEL`         | テキスト      | `ai`モードのみ。AIモデルの名前は、[JSONモードをサポートするモデル](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models)から選択可能 | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] 旧バージョンからのアップグレード
> 以前のバージョンでは、Workers AIバインディングが設定されると自動的にAI認識が使用されていました。現在は、`AI_EXTRACT_MODE`が設定されていない場合、デフォルトでローカルルールが使用されます。AI認識を引き続き使用したい場合は、`AI_EXTRACT_MODE = "ai"`を明示的に設定してください。

2つのモードは以下のように動作します：

- `local`モードでは、Workers AIバインドが設定されていても、AIを呼び出しません
- `ai`モードでは、Workers AIバインドがないかモデル呼び出しに失敗した場合、エラーを記録しそのメールの認識をスキップします。ローカルルールに切り替えることはありません。
- `ai`モードでは、アドレス許可リストはWorkers AI呼び出しのみをスキップします。ローカルルールは引き続き実行され、認証コードを抽出しようとします。

## ローカルルールモード（local） {#local-rule-mode-local}

- **認証コード**（`auth_code`）のみを抽出します。リンクは抽出されません。
- 依存関係なし、コストなし、Worker内でローカルに実行される。メール内容はWorkerから決して外れない。
- **subject**と本文の両方を読み取りますので、subject内のコード（例：`123456 is your verification code`）も抽出されます。
- 中国語、英語、日本語、韓語の一般的なフォーマットに加え、ロシア語、スペイン語、ポルトガル語、フランス語、ドイツ語、イタリア語、トルコ語、ヘブライ語もサポートしています。例：
  - キーワード最初に: `验证码：123456`、`Apple ID代码为：724818`、`認証コードは 123456 です`、`인증번호 [123456]`、`Ваш код: 123456`
  - コード最初に: `123456 是您的验证码`、`116352（动态验证码）`、`G-123456 is your Google verification code`、`123456 est votre code de sécurité`
  - キーワードとコードの間の単語: `Your OTP for payment of Rs 5000 is 482913`
- 区切り文字、スペース、ゼロ幅文字、または全幅数字を含むコードをサポートします（例：`123-456`、`8 4 9 2 0 1`、`K9X-4B2`、`１２３４５６`）。`G-`のような区切り文字や文字前綴は結果から削除されます。
- アルファベットと数字のコードには数字が含まれなければならず、文字のみのコード（例：`QGFDAE`）は認識されません。そのため、`EXPIRED`のような単語はコードとしては使用されません。
- 年や`YYYYMMDD`形式の日付、8桁を超える数字（例：電話番号）、小数、金額、時間、URLやメールアドレス内の数字、プロモーション/追跡/注文/参照/バウンチングコードは自動的に拒否される
- 明示的なキーワードがない場合、数字は検証に関するメールで**単独の行**に記載されているか、「use / enter / 输入」の直後に来る場合にのみ認識されます。そのため、注文番号、ホットライン、郵便番号はコードと混同されることはありません。
- 件名（最初の1000文字まで）と本文が結合され、結合されたテキストの最初の20000文字のみが分析され、大規模なメールの場合でもCPU時間が予測可能になる

## AIモード (ai) {#ai-mode-ai}

この機能で使用されるJSONモードをサポートしているため、`@cf/meta/llama-3.1-8b-instruct-fast`をデフォルトモデルとして推奨します。また、Cloudflareによると`-fast`バージョンは引き続き利用可能だそうです。 より安価な`@cf/meta/llama-3.1-8b-instruct-fp8-fast`は、現在JSONモード対応モデルとしてリストされていないため、この機能には使用しない方が良いです。 Cloudflareの新しい推奨モデル `@cf/zai-org/glm-4.7-flash`は多言語環境に適していますが、この機能を使用する前に、アカウント/地域での構造化JSON出力のサポートを確認してください。 以前のデフォルトモデル `@cf/meta/llama-3.1-8b-instruct` は2026-05-30にCloudflareによって廃止され、もはや推奨されない。

### コンテンツ長さの制限 {#content-length-limit}

AIモデルのトークン制限を回避するため、処理に使用できるメール内容の最大長は**4000文字**です。この制限を超えるメール内容は、AI分析前に切り捨てられます。

### ワーカーズAIバインディング {#workers-ai-binding}

`wrangler.toml`でWorkers AIのバインドを設定する：

```toml
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

またはCloudflare Dashboard Workerの設定で追加する：
- **変数名**: `AI`
- **タイプ**: Workers AI

## アドレス許可リスト（オプション） {#address-allowlist-optional}

コストとリソース使用量を管理するため、Adminコンソールの**AI Extract Settings**ページでアドレス許可リストを設定できます。 有効にすると、設定されたプロバイダーがOpenAIまたはClaudeであっても、一致するメールボックスアドレスのみがWorkers AIの検証コード抽出やサイトの[オンデマンド要約・翻訳](#mail-processing)を利用できる。 ローカル検証コードの規則は制限されていません。`ai`モードでは、許可リスト外のアドレスもローカル規則に従います。

### 設定 {#configuration}

- **許可リストの有効化を無効にした**: Workers AI抽出機能がすべてのメールアドレスを処理できる
- **許可リスト有効**: Workers AIは許可リスト内のアドレスに対してのみ呼び出され、許可リスト外のアドレスではWorkers AIは使用されず、ローカル検証コードの抽出に切り替わります。

### 許可リスト形式 {#allowlist-format}

各行に1つのアドレスを記載し、任意の文字をマッチさせるためのワイルドカード`*`を使用可能：

- **正確な一致**: `user@example.com` - この特定のメールアドレスのみ一致する
- **ドメインワイルドカード**: `*@example.com` - example.comドメイン下のすべてのメールにマッチする
- **ユーザーワイルドカード**: `admin*@example.com` - adminで始まるメールアドレスにマッチする
- **Wildcard Anywhere**: `*test*@example.com` - testを含むメールをマッチする
- **複数のワイルドカード**: `admin*@*.com` - .comドメインのどのドメインでもadminで始まるメールをマッチします

### 設定例 {#configuration-example}

```text
user@example.com
*@mydomain.com
admin*@company.com
```

この設定では、以下の場合にのみWorkers AIを呼び出します：
- `user@example.com`（完全一致）
- `@mydomain.com`下のすべてのメール（例：`test@mydomain.com`、`admin@mydomain.com`）
- `@company.com`の下で`admin`で始まるすべてのメール（例：`admin@company.com`、`admin123@company.com`）

## オンデマンドの要約と翻訳 {#mail-processing}

`ENABLE_MAIL_PROCESSING = true`を設定し、有効な`MAIL_PROCESSING_PROVIDER`を設定して、メール操作で**要約**と**翻訳**を表示させます。 要約は無視してもよい。 翻訳は、読者内の主題と本文を置き換えます。 モデルにはHTMLレイアウトとリンクを保持するよう要求されていますが、結果は異なる場合があります。 元の状態に戻すには、**Show original**を選択してください。 どちらもデフォルトでインターフェース言語に従っています。 **メールボックス設定**の下部で**Mail AI Assistant**を展開し、別の翻訳言語を選択してください。このブラウザのみが設定を保存します。 メッセージを開くことでモデルが呼び出されることはありません。 結果は保存されず、元のメッセージは変更されず、データベースの移行も不要です。

| プロバイダー | 値 | 設定 |
| --- | --- | --- |
| Workers AI | `workers-ai` | `AI`をワーカーにバインドします。デフォルトモデルは`@cf/meta/llama-3.1-8b-instruct-fast`です。 |
| OpenAI Chat Completions | `openai-chat` | `MAIL_PROCESSING_MODEL`と`MAIL_PROCESSING_API_KEY`のシークレットを設定します。 |
| OpenAIの回答 | `openai-responses` | `MAIL_PROCESSING_MODEL`と`MAIL_PROCESSING_API_KEY`のシークレットを設定します。 |
| Claudeメッセージ | `claude-messages` | `MAIL_PROCESSING_MODEL`と`MAIL_PROCESSING_API_KEY`のシークレットを設定します。 |

`ENABLE_MAIL_PROCESSING`は、サイトのAI要約および翻訳サービスのみを制御します。 デフォルトでは無効であり、`ENABLE_AI_EMAIL_EXTRACT`には影響しません。 外部プロバイダーの場合、`MAIL_PROCESSING_BASE_URL`をHTTPS APIのプレフィックス、例えば`https://api.openai.com/v1`に設定することができます。Workerはプロトコルに応じたパスを追加します。

Worker内で`MAIL_PROCESSING_SUMMARY_PROMPT`および`MAIL_PROCESSING_TRANSLATION_PROMPT`を設定することで、各アクションのデフォルトスタイルの指示を置き換えることができます。アクションと対象言語は依然としてリクエストから決定されます。

デフォルトでは、ブラウザが件名と本文を提供します。 メールボックスの所有権を確認した後、Workerが元のメッセージを読み取り解析するように、`ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true`を設定します。 モデルは、元のメッセージや別途の添付ファイルではなく、そのアクションに必要な内容のみを受け取ります。 HTMLにはリンクやインラインコンテンツが含まれることができます。 両モードともに`MAIL_PROCESSING_MAX_INPUT_LENGTH`（デフォルトでは24,000文字）を使用します。モデルのコンテキストと出力の制限は依然として適用されます。 公開デプロイメントでは、アドレス許可リストとWorkerのレート制限器を使用してください。 AIのリクエストは、既存の共有日次IP制限には含まれません。

サイトモデルでは、**AI Extract Settings**の下にある既存のアドレス許可リストを使用します。 有効にすると、一致するメールボックスのみがAIの操作を利用でき、サイトモデルを使用できる。そうでない場合は、すべてのメールボックスで利用可能である。 Worker内のサイトモデルとプロンプトを設定する。
