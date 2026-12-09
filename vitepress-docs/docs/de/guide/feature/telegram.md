# Telegram-Bot einrichten {#configure-telegram-bot}

Versuchen Sie es hier: [@cf_temp_mail_bot](https://t.me/cf_temp_mail_bot)

::: warning Hinweis
Das Standard-`worker.dev`-Domain-Zertifikat für Worker wird von Telegram nicht unterstützt. Bitte verwenden Sie ein benutzerdefiniertes Domainnamen, wenn Sie den Telegram-Bot konfigurieren.
:::

> [!NOTE]
> Wenn Sie einen Telegram-Bot verwenden möchten, verbinden Sie bitte zuerst `KV`.
>
> Falls Sie keinen Telegram-Bot benötigen, können Sie diesen Schritt überspringen.
>
> Wenn Sie möchten, dass Telegram bessere E-Mail-Parsing-Fähigkeiten hat, besuchen Sie [Configure worker to use wasm for email parsing](./mail_parser_wasm_worker).

## Telegram-Bot-Konfiguration {#telegram-bot-configuration}

Erstellen Sie bitte einen Telegram-Bot, erhalten Sie den `token` und führen Sie anschließend den folgenden Befehl aus, um den `token` in die Geheimnisse hinzuzufügen.

> [!NOTE]
> Falls es Ihnen schwierig ist, können Sie es auch in Plain Text unter `[vars]` in `wrangler.toml` speichern – aber das wird nicht empfohlen.

Wenn Sie über die Benutzeroberfläche bereitgestellt werden, können Sie diese unter `Variables and Secrets` in der Cloudflare Benutzeroberfläche hinzufügen.

```bash
# Switch to worker directory
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

### Webhook-Authentifizierung {#webhook-authentication}

Speichere ein eigenes `TELEGRAM_WEBHOOK_SECRET` als Worker-Secret. Erlaubt sind 1–256 ASCII-Buchstaben, Ziffern, Unterstriche oder Bindestriche. Ein hexadezimal codierter Zufallswert aus 32 Byte ist geeignet. Lege das Secret für einen neuen Bot vor dem Klick auf **Initialisieren** fest.

Bestehende Bots laufen bei nicht gesetztem oder leerem Secret wie gewohnt weiter. Um die Prüfung zu aktivieren, setze das Worker-Secret und klicke erneut auf **Initialisieren**. Alternativ kannst du zuerst die bisherige URL über Telegrams `setWebhook` mit demselben `secret_token` registrieren und anschließend das Worker-Secret setzen. Lasse `drop_pending_updates` weg, um ausstehende Updates zu behalten. Bei der Umstellung können Zustellungen ohne passendes Secret HTTP 401 erhalten. Telegram wiederholt fehlgeschlagene Zustellungen und speichert nicht zugestellte Updates bis zu 24 Stunden.

[Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)

## Bot {#bot}

- Kann Benutzer in eine Whitelist setzen
- Klicken Sie auf `Initialize`, um die Konfiguration abzuschließen.
- Klicken Sie auf `View Status`, um den aktuellen Konfigurationsstatus zu überprüfen.

![Telegram](/feature/telegram.png)

## Sprache wechseln {#language-switching}

> [!NOTE]
> Diese Funktion ist seit v1.2.0 verfügbar.

Mit `/lang <Sprachcode>` lässt sich die Sprache einstellen. `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`.

### Sprachwechsel aktivieren {#enable-language-switching}

Sie müssen `TG_ALLOW_USER_LANG = true` in den Arbeitswerkzeugen konfigurieren, um diese Funktion zu aktivieren.

### Verwendung {#usage}

- `/lang zh` – Wechseln auf Chinesisch
- `/lang en` – Wechseln auf Englisch
- `/lang` – Sehen Sie die aktuelle Sprachanweisung an

Sprachvorlieben werden in KV gespeichert, und jeder Benutzer kann seine Vorlieben unabhängig setzen.

## Benutzer-eigenes E-Mail-Push {#per-user-mail-push}

Der Telegram-Bot unterstützt **per-User-Push-Notifications**. Nachdem ein Benutzer eine Adresse festgelegt hat, werden die an diese Adresse gesendeten E-Mails automatisch an den entsprechenden Benutzer gesendet.

### Benutzerworkflow {#user-workflow}

1. Finden Sie Ihren ausgelieferten Bot in Telegram
2. Verwenden Sie `/new [name@domain]` zur Erstellung einer neuen Adresse oder `/bind <credential>` zur Bindung einer bestehenden Adresse.
3. Sobald es gebunden ist, erhalten Sie **automatisch Push-Benachrichtigungen**, wenn die Adresse Post erhält.
4. Verwenden Sie `/address`, um Ihre eingebundenen Adressen anzusehen
5. Verwenden Sie `/unbind <address>`, um eine Adresse zu entbinden

> [!TIP]
> Jeder Benutzer kann bis zu `TG_MAX_ADDRESS` (Standardwert: 5) Adressen binden.

### Global Push {#global-push}

Administratoren können die **globale E-Mail-Push-Funktion** im Admin-Panel unter `Settings` -> `Telegram` aktivieren, um alle E-Mails an eine vorgegebene Liste von Telegram-Benutzer-IDn zu senden.

- `enableGlobalMailPush`: Globaler Push aktivieren
- `globalMailPushList`: Liste der Telegram-Benutzer-IDn, die globale Push-Meldungen erhalten sollen

> [!NOTE]
> Globale Push und per-User-Push können gleichzeitig funktionieren. Wenn eine Adresse an einen Benutzer gebunden ist, der auch in der globalen Push-Liste ist, erhält dieser zwei Benachrichtigungen.

### Anhänge Push {#attachment-push}

> [!NOTE]
> Diese Funktion ist seit v1.5.0 verfügbar.

Setze `ENABLE_TG_PUSH_ATTACHMENT = true`, um Anhänge als Telegram-Mediengruppen zu senden. Gruppen benötigen mindestens zwei Dateien. Ein einzelner Anhang oder eine letzte Gruppe mit nur einer Datei wird derzeit nicht zugestellt.

- Die maximale Größe eines einzelnen Dateis ist 50 MB (Grenze der Telegram-Bot-API), überlange Anhänge werden übersprungen.
- Mehrere Anhänge werden in Batches über `sendMediaGroup` gesendet, bis zu 6 pro Batch.
- Die erste Anhangin enthält den Absender und den Thema als Bildunterschrift

## Mini App {#mini-app}

Kann über die Kommandozeile oder die Benutzeroberfläche ausgeführt werden

### UI-Deployment {#ui-deployment}

[DE · Cloudflare Pages](/de/guide/ui/pages)

> [!NOTE]
> Laden Sie das ZIP-Archiv hier herunter, [telegram-frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/telegram-frontend.zip)
>
> Ändern Sie das index-xxx.js-File im ZIP-Archiv, wobei xx eine zufällige Zeichenkette ist.
>
> Suchen Sie nach `https://temp-email-api.xxx.xxx`, ersetzen Sie es mit Ihrem Arbeitsbereich-Domain und setzen Sie dann die neue ZIP-Datei ein.

### Bereitstellung per Kommandozeile {#command-line-deployment}

```bash
cd frontend
pnpm install
```

Erstellen Sie bei der ersten Bereitstellung in `frontend` die Datei `.env.prod` aus `.env.example`. Verwenden Sie den Befehl für Ihre Shell.

```bash
# macOS, Linux, Git Bash
test -e .env.prod || cp .env.example .env.prod
```

```powershell
# Windows PowerShell
if (-not (Test-Path -LiteralPath .env.prod)) {
    Copy-Item -LiteralPath .env.example -Destination .env.prod
}
```

Bearbeiten Sie vor dem Build die Datei `.env.prod`. Setzen Sie `VITE_IS_TELEGRAM=true` und ersetzen Sie die Beispiel-URL in `VITE_API_BASE` durch die HTTPS-URL des bereitgestellten Workers ohne abschließenden Schrägstrich.

```dotenv
VITE_IS_TELEGRAM=true
VITE_API_BASE=https://temp-email-api.example.com
```

Ersetzen Sie `YOUR_TELEGRAM_PAGES_PROJECT` durch den Namen des Pages-Projekts für die Mini-App. Legen Sie `production` als Produktionsbranch des Pages-Projekts für die Mini-App fest. Beide Bereitstellungsbefehle verwenden diesen Branch.

```bash
pnpm run deploy:telegram --project-name=YOUR_TELEGRAM_PAGES_PROJECT
```

> [!WARNING]
> Windows-Benutzer: Die eingebundene Umgebungsvariable `VITE_IS_TELEGRAM=true` in npm-Skripten funktioniert auf Windows nicht.
> Setzen Sie bitte `VITE_IS_TELEGRAM=true` manuell in Ihren `.env.prod`-File, und verwenden Sie anschließend den normalen Build-Befehl:
> ```bash
> pnpm run build
> pnpm exec wrangler pages deploy ./dist --branch production --project-name=YOUR_TELEGRAM_PAGES_PROJECT
> ```

- Nach dem Deployment füllen Sie bitte das Web URL in der `Settings`-> `Telegram Mini App`-Seite `Telegram Mini App URL` im Admin-Backend aus.
- Führen Sie `/setmenubutton` bei `@BotFather` aus und geben Sie anschließend Ihre Webadresse ein, um den `Open App`-Button im unteren linken Bereich zu setzen.
- Führen Sie `/newapp` bei `@BotFather` aus, um eine neue App zu erstellen und die Mini-App zu registrieren.
