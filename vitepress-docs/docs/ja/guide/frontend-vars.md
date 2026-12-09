# フロントエンド変数 {#frontend-variables}

フロントエンドの設定はブラウザ上で公開されます。パスワード、APIキー、その他の秘密情報をこれらの値に入れないでください。

## 設定方法 {#configuration-methods}

### ENV {#env}

CLIでのデプロイには、`frontend/.env.prod`に変数を追加してください。 ワーカーアセットやページ関数のデプロイには、`frontend/.env.pages.local`を使用してください。 GitHub Actions の`Deploy Frontend`ワークフローについては、同じ内容を`FRONTEND_ENV`リポジトリのシークレットに設定してください。 `Deploy Frontend with page function`ワークフローはこの秘密を読み取りません。

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

完全な手順については、[CLIデプロイメント](/ja/guide/cli/pages)と[GitHub Actions デプロイメント](/ja/guide/actions/github-action)を参照してください。

### index.html {#index-html}

事前に作られたフロントエンドZIPを使用する場合は、`index.html`内の`app-config`を編集してください。フィールド名には`VITE_`のプレフィックスは使用されません。

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

`app-config`に設定されたフィールドはENVのビルド値を上書きします。省略されたフィールドや`app-config`タグがない場合は、ENVのビルド値が引き続き使用されます。完全な手順については[Manual ZIP Deployment](/ja/guide/ui/pages)を参照してください。

## 変数参照 {#variable-reference}

すべてのデプロイメント方法において、フロントエンド変数は必要ありません。`VITE_API_BASE`は、フロントエンドとバックエンドが別々にデプロイされ、ブラウザが直接Workerドメインをリクエストする必要がある場合にのみ必要です。 Worker AssetsやPage Functionsのような同じオリジンでのデプロイメントの場合は、空のままにします。

| ENV変数 | `app-config` フィールド | 必要です | タイプ | デフォルト | 説明 |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | デプロイに依存する | テキスト | 空 | `https://`で始まり、末尾に`/`がないバックエンドAPIのルートURL；空値の場合は同じオリジンAPIを使用する |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | いいえ | テキスト | `zh` | デフォルト言語： `zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | いいえ | テキスト | 空 | Cloudflare Web Analyticsトークン |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | いいえ | ブール値 | `false` | Telegram Mini Appを有効にするかどうか；[Telegramの設定](/ja/guide/feature/telegram)を参照 |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | いいえ | テキスト | 空 | Google AdSenseクライアントID；[Google Ads設定](/ja/guide/feature/google-ads)を参照 |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | いいえ | テキスト | 空 | Google AdSenseスロットID；[Google Ads設定](/ja/guide/feature/google-ads)を参照 |
