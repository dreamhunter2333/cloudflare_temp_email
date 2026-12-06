# mail-parser-wasm-worker {#mail-parser-wasm-worker}

> [!NOTE]
> Wenn Sie Webhook-Fernleitung oder einen Telegram-Bot verwenden, um E-Mails zu erhalten, aber der E-Mail-Inhalt unklar ist oder nicht parsen kann, und Sie höhere Anforderungen an die Parsing haben, können Sie diese Funktion nutzen.

## UI-Deployment {#ui-deployment}

1. Laden Sie [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip) herunter

2. Gehen Sie zurück zu `Overview`, finden Sie den Arbeiter, den Sie gerade erstellt haben, klicken Sie auf `Edit Code`, löschen Sie die ursprünglichen Dateien, übertragen Sie `worker.js` und Dateien mit der `wasm`-Erweiterung und klicken Sie auf `Deploy`.

    > [!NOTE]
    > Um hochzuladen, klicken Sie zuerst auf Explorer im linken Menü.
    > Klicken Sie mit der rechten Maustaste in das Dateilistenfenster und finden Sie `Upload` im Kontextmenü,
    > Bitte besuchen Sie das untenstehende Screenshot.
    >
    > Referenz: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker2](/ui_install/worker-2.png)
    ![worker-upload](/ui_install/worker-upload.png)

## CLI-Deployment {#cli-deployment}

### Code ändern {#modify-code}

```bash
cd worker
pnpm add mail-parser-wasm-worker
```

Editieren Sie `worker/src/utils/mail_parser.ts`, kommentieren Sie diesen Code, um den mail-parser-wasm-worker zur Parsierung von E-Mails zu verwenden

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

### Deplizieren {#deploy}

```bash
cd worker
pnpm run deploy
```
