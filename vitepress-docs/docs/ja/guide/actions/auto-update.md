# GitHub Actions デプロイメントの自動更新の設定方法 {#how-to-configure-auto-update-for-github-actions-deployment}

::: warning 注意
何か問題が発生した場合は、`GitHub Issues`を通じて報告してください。ありがとうございます。
自動更新ではD1データベースのSQLファイルは実行されません。データベースのスキーマが変更された場合は、手動で実行する必要があります。
:::

1. リポジトリの`Actions`ページを開き、`Upstream Sync`を探し、`enable workflow`をクリックして`workflow`を有効にします。
2. (オプション) `.github/workflows/*`を変更するコミットを自動的に同期させるには、`Contents: Read and write`および`Workflows: Read and write`の権限を持つ、自分のフォークに限定された細かい個人アクセストークンを作成してください。 フォークの`Settings → Secrets and variables → Actions`の下に、`UPSTREAM_SYNC_TOKEN`という名前のリポジトリシークレットとして追加してください。 トークンを設定ファイルに記載したり、リポジトリにコミットしたりしないでください。
3. 設定されていない場合、ワークフローはデフォルトの `GITHUB_TOKEN` を使用し、通常のコミットを同期するために `contents: write` を明示的に要求します。 `workflow scope or permission to merge`を報告すると、ワークフローの変更を同期させることはできません。 上記の手順に従って`UPSTREAM_SYNC_TOKEN`を設定するか、リポジトリのホームページで`Sync fork`を使用して手動で同期することができます。
4. `Upstream Sync`の`schedule`設定を変更することで、更新間隔をカスタマイズできます。[cron expressions](https://crontab.guru/)を参照してください。

GitHub の `Sync fork` で手動同期した場合は、バックエンドと利用中のフロントエンドのデプロイワークフローを手動で実行します。
