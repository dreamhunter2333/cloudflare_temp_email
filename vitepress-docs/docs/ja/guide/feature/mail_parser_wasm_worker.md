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

```bash
cd worker
pnpm add mail-parser-wasm-worker
```

`worker/src/utils/mail_parser.ts`を編集し、mail-parser-wasm-workerを使ってメールを解析するためにこのコードをコメント解除してください。

```ts
export const commonParseMail = async (raw_mail: string | undefined | null): Promise<{
    sender: string,
    subject: string,
    text: string,
    html: string
} | undefined> => {
    if (!raw_mail) {
        return undefined;
    }
    // Uncomment this code to use mail-parser-wasm-worker to parse emails start
    // TODO: WASM parse email
    try {
        const { parse_message_wrapper } = await import('mail-parser-wasm-worker');

        const parsedEmail = parse_message_wrapper(raw_mail);
        return {
            sender: parsedEmail.sender || "",
            subject: parsedEmail.subject || "",
            text: parsedEmail.text || "",
            headers: parsedEmail.headers || [],
            html: parsedEmail.body_html || "",
        };
    } catch (e) {
        console.error("Failed use mail-parser-wasm-worker to parse email", e);
    }
    // Uncomment this code to use mail-parser-wasm-worker to parse emails end
    try {
        const { default: PostalMime } = await import('postal-mime');
        const parsedEmail = await PostalMime.parse(raw_mail);
        return {
            sender: parsedEmail.from ? `${parsedEmail.from.name} <${parsedEmail.from.address}>` : "",
            subject: parsedEmail.subject || "",
            text: parsedEmail.text || "",
            html: parsedEmail.html || "",
        };
    }
    catch (e) {
        console.error("Failed use PostalMime to parse email", e);
    }
    return undefined;
}
```

### デプロイ {#deploy}

```bash
cd worker
pnpm run deploy
```
