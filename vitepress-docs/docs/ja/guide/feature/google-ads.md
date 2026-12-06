# ウェブサイトにGoogle Adsを追加する {#adding-google-ads-to-your-website}

Google Adsは以下の2つの変数を使用します。値については[Google AdSense](https://www.google.com/adsense/start/)をご覧ください。

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

どちらかの変数が空の場合、広告は読み込まれません。その種類とデフォルト値については[Frontend Variables](/ja/guide/frontend-vars)を参照してください。

## CLI展開 {#cli-deployment}

`frontend/.env.prod`に両方の変数を追加した後、再構築してデプロイします：

```bash
pnpm build --emptyOutDir
# For first deployment, you'll be prompted to create a project, fill in production for the production branch
pnpm run deploy
```

完全な手順については、[CLIフロントエンドデプロイメント](/ja/guide/cli/pages)を参照してください。

## GitHub Actions デプロイ {#github-actions-deployment}

既存の`FRONTEND_ENV`シークレットに両方の変数を追加した後、再び`Deploy Frontend`ワークフローを実行します。

完全な手順については、[GitHub Actions Deployment](/ja/guide/actions/github-action)を参照してください。

## マニュアルZIP配布 {#manual-zip-deployment}

アーカイブの`index.html`内の`app-config`を編集し、`VITE_`のプレフィックスを除いたフィールド名を使用してください。

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

完全な手順については、[Manual ZIP Deployment](/ja/guide/ui/pages)を参照してください。
