# Cloudflare Pages フロントエンド {#cloudflare-pages-frontend}

コミュニティが開発した [Miuix の 3 ペイン式フロントエンド](../miuix_frontend)もお試しください。

> [!warning] 注意
> 以下の方法のいずれかを選択してください

Pages の手順は、どちらもリポジトリのルートで始めます。

## フロントエンドアセットを使用したWorkerのデプロイ {#deploy-worker-with-frontend-assets}

フロントエンドを Worker に含める場合は、[Worker のデプロイ手順](./worker)を最初から進め、オプションのフロントエンドビルドを行います。その後 `worker` ディレクトリからデプロイします。

## フロントエンドとバックエンドのデプロイを分離する {#separate-frontend-and-backend-deployment}

> [!NOTE] SPA
> `/admin` など、対応する静的ファイルやカスタム 404 ページがないパスには、Pages がルートの `index.html` を返します。ルートに `404.html` があるとこのフォールバックは無効になります。 [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

最初のデプロイでは、プロジェクトを作成するよう求められます。`production`ブランチの場合は、`production`と入力してください。

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

`.env.prod`ファイルを修正してください。

`VITE_API_BASE`を、前のステップで作成した`worker` `url`に変更してください。末尾に`/`を追加しないでください。

例: `VITE_API_BASE=https://xxx.xxx.workers.dev`

`VITE_DEFAULT_LANG`を使用してフロントエンドのデフォルト言語を設定します。サポートされる値は`zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`です。設定されていないまたは有効でない値の場合は`zh`にフォールバックされます。

例: `VITE_DEFAULT_LANG=en`

その他の設定については、[Frontend Variables](/ja/guide/frontend-vars)を参照してください。

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

デプロイ後、Cloudflareコンソールでプロジェクトを確認できます。`pages`用にカスタムドメインを設定することができます。

![pages](/readme_assets/pages.png)

## ページ機能を通じてフロントエンドリクエストを転送する {#forward-backend-requests-through-page-functions}

ページ関数からWorker バックエンドへのリクエスト転送により、応答時間が短縮されます。

最初のデプロイでは、プロジェクトを作成するよう求められます。`production`ブランチの場合は、`production`と入力してください。

Worker バックエンド名が`cloudflare_temp_email`でない場合は、`pages/wrangler.toml`を修正してください。

デフォルト言語を設定するには、`frontend/.env.pages.local`に`VITE_DEFAULT_LANG=en`を追加してください。同じオリジンリクエストでは`VITE_API_BASE`は不要です。その他の設定については[Frontend Variables](/ja/guide/frontend-vars)を参照してください。

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
