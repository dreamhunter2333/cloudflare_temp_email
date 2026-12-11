# クイックスタート {#quick-start}

## AI エージェントでデプロイ {#deploy-with-an-ai-agent}

次のプロンプトを AI エージェントに貼り付けてください。

```text
公式のデプロイガイドに従って dreamhunter2333/cloudflare_temp_email のデプロイを手伝ってください。
https://temp-mail-docs.awsl.uk/ja/guide/quick-start
まず、Cloudflare アカウント、受信用のドメイン、新規デプロイかアップグレードかを確認してください。
計画と変更対象のリソースを提示し、私が確認してから実行してください。チャットや Git のコミットに機密情報を含めないでください。
デプロイ後にフロントエンドとバックエンドの動作を確認し、URL を教えてください。
```

## 始める前に {#before-you-begin}

> [!IMPORTANT] ドメインが必要です
> このプロジェクトはメールを受信するためにCloudflare Email Routingを利用しているため、**ドメインが導入のための必須条件です**。
> Cloudflare Email Routing を有効にし、必要な DNS レコードを設定します。デプロイ後は Worker にメールを転送します。ルートドメインとサブドメインの手順は [Email Routing](./email-routing) を参照してください。
> 完全な設定については、[Cloudflare Email Routing](/ja/guide/email-routing)を参照してください。

`good network environment`と`Cloudflare account`が必要です。 [Cloudflare Dashboard](https://dash.cloudflare.com/)を開きます

以下の3つのデプロイメント方法のうち、1つを選択してください：

- [コマンドラインでのデプロイ](/ja/guide/cli/pre-requisite)
- [ユーザーインターフェースを通じてデプロイする](/ja/guide/ui/d1)
- [Github Actionsを通じてデプロイする](/ja/guide/actions/pre-requisite)

### コミュニティが提供する詳細なチュートリアルも参照できます {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- [【チュートリアル】自分でCloudflareの一時的なメール（ドメインメール）を作成する初心者向けガイド](https://linux.do/t/topic/316819/1)

## アップグレードプロセス {#upgrade-process}

まず、現在のバージョンを確認し、次に[リリースページ](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/)および[CHANGELOGページ](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md)を訪れて現在のバージョンを確認してください。

> [!WARNING] 警告
> `database SQL execution`や`configuration changes`が必要な`Breaking Changes`に注意してください。

その後、現在のバージョンからすべての変更を確認します。 `Breaking Changes` は `database SQL execution` または `configuration changes` が必要ですが、その他の機能の更新は必要に応じて設定できます。

その場合、以下のドキュメントを参照して、`CLI`または`UI`を使用し、以前のデプロイング時の`worker`と`pages`を再デプロイしてください。

アップグレードとは、Cloudflareコンソール上で既に実行されている古いコードを編集することを意味しません。新しいバージョンのアーチファクトを、既存のWorkerやPagesのデプロイメント上に再デプロイすることを意味します。

- UIデプロイメントを使用する場合は、最新のリリースである`worker.js`と`frontend.zip`をダウンロードし、同じデプロイメント方法で再度アップロードしてください。
- GitHub Actions を使用する場合は、まずフォークを同期し、対応するワークフローを再実行してください。
- 変更履歴にデータベースの変更が記載されている場合は、`Admin -> Quick Setup -> Database`でアップグレードを実行するか、D1ガイドに従って対応するSQLを実行してください。
- アップグレード後でもフロントエンドが古いエラーを表示する場合は、インクゴニトウウィンドウでテストするか、ブラウザのキャッシュをクリアして、古いフロントエンドアセットの読み込みを止めましょう。

### CLI展開 {#cli-deployment}

- [コマンドラインでD1を更新する](/ja/guide/cli/d1)
- [コマンドラインでWorkerをデプロイする](/ja/guide/cli/worker)
- [コマンドラインを使ってページをデプロイする](/ja/guide/cli/pages)

### UI展開 {#ui-deployment}

- [ユーザーインターフェースを通じてD1を更新する](/ja/guide/ui/d1)
- [ユーザーインターフェースを通じてWorkerをデプロイする](/ja/guide/ui/worker)
- [ユーザーインターフェースを通じてページをデプロイする](/ja/guide/ui/pages)

### Github Actionsのデプロイメント {#github-actions-deployment}

- [Github Actionsを使った自動更新の設定方法](/ja/guide/actions/auto-update)
