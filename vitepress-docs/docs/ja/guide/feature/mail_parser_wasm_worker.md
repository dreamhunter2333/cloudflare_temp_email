# mail-parser-wasm-worker {#mail-parser-wasm-worker}

> [!NOTE]
> Webhook転送やTelegramボットを使ってメールを受信しているが、メールの内容が乱れたり解析できない場合、解析に関してより高い要求がある場合は、この機能を利用できます。

## UI展開 {#ui-deployment}

1. [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)をダウンロードする

2. `Overview`に戻り、先ほど作成したWorkerを探し、`Edit Code`をクリックし、元のファイルを削除して、`worker.js`および`wasm`拡張子のファイルをアップロードし、`Deploy`をクリックします。

    > [!NOTE]
    > アップロードするには、まず左メニューから「Explorer」をクリックしてください。
    > ファイルリストウィンドウで右クリックし、コンテキストメニューで`Upload`を探す。
    > 下のスクリーンショットをご参照ください
    >
    > 参照: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker2](/ui_install/worker-2.png)
    ![worker-upload](/ui_install/worker-upload.png)

## CLI展開 {#cli-deployment}

### コードの修正 {#modify-code}

リポジトリのルートから、リリースワークフローと同じメール解析パッチを適用します。

```bash
git apply .github/config/mail-parser-wasm-worker.patch &&
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
```

パッチの適用と依存関係のインストールに成功してからデプロイに進みます。

### デプロイ {#deploy}

```bash
pnpm run deploy
```
