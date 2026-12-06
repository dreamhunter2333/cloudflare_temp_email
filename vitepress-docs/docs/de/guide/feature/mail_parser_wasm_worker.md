# mail-parser-wasm-worker {#mail-parser-wasm-worker}

> [!NOTE]
> Wenn Sie Webhook-Fernleitung oder einen Telegram-Bot verwenden, um E-Mails zu erhalten, aber der E-Mail-Inhalt unklar ist oder nicht parsen kann, und Sie höhere Anforderungen an die Parsing haben, können Sie diese Funktion nutzen.

## UI-Deployment {#ui-deployment}

1. Laden Sie [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip) herunter

2. Gehen Sie zurück zu `Overview`, finden Sie den Worker, den Sie gerade erstellt haben, klicken Sie auf `Edit Code`, löschen Sie die ursprünglichen Dateien, übertragen Sie `worker.js` und Dateien mit der `wasm`-Erweiterung und klicken Sie auf `Deploy`.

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

Wenden Sie im Stammverzeichnis des Repositorys denselben Parser-Patch wie im Release-Workflow an.

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

Wenden Sie den Patch einmal pro Checkout an. Führen Sie den zweiten Block im Stammverzeichnis aus, um die Abhängigkeiten zu installieren. Falls die Installation nach erfolgreichem Patch fehlschlägt, wiederholen Sie nur den zweiten Block.

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### Bereitstellen {#deploy}

```bash
cd worker && pnpm run deploy
```
