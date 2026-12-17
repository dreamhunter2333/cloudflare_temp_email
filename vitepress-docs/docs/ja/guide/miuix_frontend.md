# Miuix の 3 ペイン式メール画面

Miuix はメールボックスのナビゲーション、メール一覧、本文を横に並べて表示します。統合受信トレイと管理画面（`/admin`）があり、表示言語は簡体字中国語と英語です。

[![Miuix の 3 ペイン式メール画面](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

既存の Worker を使うか、[クイックスタート](./quick-start)に従ってバックエンドをデプロイします。Cloudflare Pages の新規プロジェクトにリポジトリをインポートし、以下を設定します。

- ルートディレクトリ：`miuix_frontend`
- ビルドコマンド：`npm run build`
- 出力ディレクトリ：`dist`
- 環境変数：`VITE_API_BASE=https://your-backend.example.com`

例の URL はバックエンドの HTTPS アドレス（`/api` なし）に置き換えてください。デプロイ後、ブラウザーの開発者ツールで「ネットワーク」タブを開き、トップページを再読み込みします。バックエンドの `/open_api/settings` へのリクエストに対して HTTP 200 と JSON データが返ることを確認します。
