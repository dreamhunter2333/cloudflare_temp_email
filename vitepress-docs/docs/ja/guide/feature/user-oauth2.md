# OAuth2 サードパーティーログイン {#oauth2-third-party-login}

> [!WARNING] 注意
> サードパーティのログインでは、ユーザーのメールを使用して自動的にアカウントが登録されます（同じアドレスを持つメールは同一のアカウントとみなされます）。
>
> このアカウントは登録済みアカウントと同じで、パスワード忘れ機能を通じてパスワードを設定することもできます。

## サードパーティプラットフォームでOAuth2を登録する {#register-oauth2-on-third-party-platforms}

### GitHub {#github}

- まずOAuthアプリを作成し、その後`Client ID`と`Client Secret`を取得してください。
- デフォルトのGitHubテンプレートでは、`https://api.github.com/user`をユーザー情報エンドポイントとして使用し、読み取りを行う。
  返されるJSONからの`email`フィールド。GitHubアカウントが公開用メールアドレスを隠している場合、このフィールド
  `null` で、ログインすると `[400]: Failed to get user email from OAuth2 provider` を返します。
- GitHubプロフィールでメールを公開するか、返信するプロバイダ/APIを使用することで修正できます。
  メールフィールドです。返される値が標準のメール形式でない場合は、「メール形式」を使用してください。
  下の「変換」セクション。

公開されたGitHubメールアドレスを表示したくない場合は、GitHubメールリストAPIを使用してください。

| フィールド | 値 |
|-------|-------|
| ユーザー情報URL | `https://api.github.com/user/emails` |
| ユーザーメールキー | `$[?(@.primary==true)].email` |
| 範囲 | `user:email` |

GitHub プロファイルで `Public email` を選択すると、デフォルト `https://api.github.com/user`
`User Email Key = email`のエンドポイントは引き続き使用可能です。メールアドレスをプライベートから変更するだけです。
`/user` API が `email: null` を返すため、パブリックメールとして選択せずに表示できます。

参照: [OAuthアプリの作成](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Linux Do {#linux-do}

- [Linux Do Connect](https://connect.linux.do/)でアプリケーションを作成し、`Client ID`と`Client Secret`を取得する
- Linux DoはメールではなくユーザーIDを返すため、メール形式機能を有効にする必要があります

### Authentik {#authentik}

- [Authentik OAuth2プロバイダー](https://docs.goauthentik.io/docs/providers/oauth2/)

## Admin BackendでのOAuth2の設定 {#configure-oauth2-in-admin-backend}

![oauth2](/feature/oauth2.png)

### 設定フィールド {#configuration-fields}

| フィールド | 説明 |
|-------|-------------|
| 名前 | OAuth2プロバイダーの名前、ログインページに表示される |
| クライアントID | OAuth2アプリケーションID |
| クライアントシークレット | OAuth2アプリケーションシークレット |
| 認可URL | OAuth2認可エンドポイント |
| アクセストークンURL | アクセストークンを取得するエンドポイント |
| アクセストークンパラメータ形式 | トークンリクエスト形式：`json` または `urlencoded` |
| ユーザー情報URL | ユーザー情報を取得するエンドポイント |
| ユーザーメールキー | ユーザー情報のメールフィールド用キー。JSONPathをサポート（例: `$[0].email`） |
| リダイレクトURL | OAuth2コールバックURL |
| 範囲 | OAuth2権限範囲 |

`Redirect URL`は、サードパーティのOAuthアプリで設定されたコールバックURLと正確に一致する必要があります。
デフォルトのフロントエンドコールバックパスは：

```text
https://your-frontend-domain/user/oauth2/callback
```

サイトがlocale-prefixedルートを使用していても、OAuthの設定を行うことを推奨します。
ロケールプレフィスを省略したコールバックURLを持つプロバイダーで、コールバックの不一致を避ける
言語。

### メール形式の変換 {#email-format-transformation}

OAuth2が非標準のメール形式を返す場合（例：ユーザーIDを返すなど）、Email Format機能を有効にできます。

| フィールド | 説明 |
|-------|-------------|
| メール形式を有効にする | メール形式の変換を有効にする |
| メールの正規表現パターン | 元の値をマッチする正規表現。キャプチャグループ `()` を使用する。 |
| テンプレートを置き換える | 代替テンプレートでは、`$1`、`$2`などを使ってキャプチャグループを参照します。 |

**例:**

| シナリオ | 元の値 | 正規表現パターン | テンプレートを置き換える | 結果 |
|----------|---------------|---------------|------------------|--------|
| IDからメールへ | `12345` | `^(.+)$` | `linux_do_$1@oauth.linux.do` | `linux_do_12345@oauth.linux.do` |
| ドメインの変更 | `john@old.com` | `^(.+)@old\.com$` | `$1@new.com` | `john@new.com` |
| ユーザー名を抽出する | `john@corp.com` | `^(.+)@.*$` | `$1@mymail.com` | `john@mymail.com` |

### メールアドレス許可リスト {#email-address-allow-list}

有効にすると、指定されたドメインからのメールのみがログイン可能になります。

## テストユーザーログインページ {#test-user-login-page}

![oauth2ログイン](/feature/oauth2-login.png)
