# Backend auf Cloudflare Workers {#cloudflare-workers-backend}

> [!warning] Hinweis
> Der Domainname `worker.dev` ist in China nicht zugänglich – verwenden Sie bitte einen benutzerdefinierten Domainnamen.

1. Klicken Sie auf `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![Worker erstellen](/ui_install/worker_home.png)

2. Wählen Sie `Worker`, klicken Sie auf `Create Worker`, ändern Sie den Namen und klicken Sie anschließend auf `Deploy`.

    ![worker1](/ui_install/worker-1.png)
    ![worker2](/ui_install/worker-2.png)

3. Gehen Sie zurück zu `Workers & Pages`, finden Sie den Worker, den Sie gerade erstellt haben, klicken Sie auf `Settings` -> `Runtime` und überprüfen Sie das Kompatibilitätsdatum.

    ![worker-runtime](/ui_install/worker-runtime.png)

    > [!NOTE]
    > Für eine Kompatibilitätsterminierung von `2026-08-04` oder später ermöglicht Cloudflare die Node.js-Kompatibilität standardmäßig – daher müssen Sie `nodejs_compat` nicht manuell hinzufügen. Falls ein bestehender Worker eine ältere Kompatibilitätsterminierung verwendet, aktualisieren Sie die Terminierung nach dem Testen oder fügen Sie `nodejs_compat` weiterhin manuell hinzu. Die bestehenden Konfigurationen müssen das Flag nicht entfernen.
    >
    > Mit einer früheren Kompatibilitätsterminierung und ohne Flag ergeben sich häufige Fehler wie `No such module "path"` und `No such module "node:stream"`, und die Frontend-Seite zeigt nur `Network Error` an. Siehe [Cloudflare Node.js-Kompatibilität](https://developers.cloudflare.com/workers/runtime-apis/nodejs/).

4. Laden Sie [worker.js](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker.js) herunter

5. Gehen Sie zurück zu `Overview`, finden Sie den Worker, den Sie gerade erstellt haben, klicken Sie auf `Edit Code`, löschen Sie das ursprüngliche File, übertragen Sie `worker.js` und klicken Sie auf `Deploy`.

    > [!NOTE]
    > Um hochzuladen, klicken Sie zuerst auf Explorer im linken Menü.
    > Klicken Sie dann mit der rechten Maustaste in das Dateilistenfenster und finden Sie `Upload` im Kontextmenü,
    > Bitte verweisen Sie auf die Screenshots unten. Erstellen Sie nicht manuell einen Pfad wie `\worker.js` im Editor. Wenn das Speichern mit `No file system handle registered (\worker.js)` fehlschlägt, kehren Sie zur Explorer-Dateiliste zurück, klicken Sie mit der rechten Maustaste auf den Root `worker.js` hoch und klicken Sie dann auf `Deploy`.
    >
    > Referenz: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker3](/ui_install/worker-3.png)

    ![worker-upload](/ui_install/worker-upload.png)

6. Klicken Sie auf `Settings` -> `Variables and Secrets`, fügen Sie Variablen wie in dem Bild angezeigt hinzu.

    ![worker-var](/ui_install/worker-var.png)

    > [!NOTE] Hinweis
    > Für eine umfassendere Variablenkonfiguration siehe [Worker Variables Documentation](/de/guide/worker-vars)
    >
    > Bitte beachten Sie, dass die äußersten Anführungszeichen für String-Format-Variablen nicht erforderlich sind.
    >
    > Für `USER_ROLES` bitte konfigurieren Sie es in diesem Format: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`

    Empfohlene Variablenliste

    | Variablenname              | Typ        | Beschreibung                                                            | Beispiel                              |
    | -------------------------- | ----------- | ---------------------------------------------------------------------- | ------------------------------------ |
    | `PREFIX`                   | Text        | Standardpräfix für neue E-Mail-Namen – kann weggelassen werden, wenn kein Präfix benötigt wird | `tmp`                                |
    | `DOMAINS`                  | JSON        | Alle Domains für temporäres E-Mail, unterstützt mehrere Domains             | `["awsl.uk", "dreamhunter2333.xyz"]` |
    | `JWT_SECRET`               | Text/Geheimnis | Geheimnis zur Erzeugung von JWT – JWT wird für Anmeldung und Authentifizierung verwendet    | `xxx`                                |
    | `ADMIN_PASSWORDS`          | JSON        | Passwort für den Admin-Console – Zugriff auf den Console ist nicht möglich, wenn nicht konfiguriert.   | `["123", "456"]`                     |
    | `ENABLE_USER_CREATE_EMAIL` | Text/JSON   | Ob Benutzer E-Mails erstellen dürfen – nicht erlaubt, wenn nicht konfiguriert. | `true`                               |
    | `ENABLE_USER_DELETE_EMAIL` | Text/JSON   | Ob Benutzer E-Mails löschen dürfen – nicht erlaubt, wenn nicht konfiguriert | `true`                               |

    Generieren Sie mit `openssl rand -hex 32` einen zufälligen `JWT_SECRET`. Wenn Sie die Anmeldung mit Admin-Passwort aktivieren, setzen Sie einen eigenen Wert für `ADMIN_PASSWORDS`.

7. Klicken Sie auf `Settings` -> `Bindings`, klicken Sie auf `Add Binding`, geben Sie den Namen ein, wie gezeigt, wählen Sie die D1-Datenbank aus, die Sie gerade erstellt haben, und klicken Sie auf `Add Binding`.

    > [!NOTE] Wichtig
    > Bitte beachten Sie, dass der Name der Bindung für `D1 Database` hier in Großbuchstaben `DB` sein muss. Wenn die Bindung `db`, `DATABASE` oder etwas anderes genannt wird, werden `/open_api/settings` und `/admin/*` fehlschlagen; häufige Symptome am Frontend sind der `map`-Initialisierungsfehler oder ein `Network Error`.

    ![Worker-Bindings](/ui_install/worker-bindings.png)

    ![worker-d1-1](/ui_install/worker-d1-1.png)

    ![worker-d1-2](/ui_install/worker-d1-2.png)

8. Klicken Sie auf `Settings` -> `Triggers`. Hier können Sie Ihren eigenen Domainnamen hinzufügen oder den automatisch generierten `*.workers.dev`-Domain verwenden. Registrieren Sie diesen Domainnamen, da er benötigt wird, wenn Sie später das Frontend deployen.

    > [!NOTE]
    > Öffnen Sie die `worker` `url`, wenn sie `OK` anzeigt, ist die Bereitstellung erfolgreich
    >
    > Öffnen Sie `/health_check`, wenn es `OK` anzeigt, ist die Bereitstellung erfolgreich
    >
    > Öffnen Sie `/open_api/settings`; wenn es JSON zurückgibt, ist der von der Frontend-App benötigte Public-Settings-Endpunkt funktionsfähig. Überprüfen Sie dies vor der Verteilung von Pages.

    ![worker3](/ui_install/worker-3.png)

9. Wenn Sie die Benutzerregistrierung aktivieren möchten und eine E-Mail-Verifizierung senden müssen, müssen Sie eine `KV`-Cache erstellen. Diesen Schritt können Sie überspringen, wenn nicht benötigt.

    > [!NOTE] Wichtig
    > Wenn Sie die Benutzerregistrierung aktivieren möchten und eine E-Mail-Verifizierung senden müssen, müssen Sie eine `KV`-Cache erstellen. Diesen Schritt können Sie überspringen, wenn nicht benötigt.
    >
    > Bitte beachten Sie, dass der Name der Bindung für `KV` hier `KV` sein muss.

    Klicken Sie auf `Storage & Databases` -> `KV` -> `Create Namespace`, wie in der Abbildung angezeigt, und klicken Sie anschließend auf `Create Namespace`.

    ![worker-kv](/ui_install/worker-kv.png)

    ![worker-kv-0](/ui_install/worker-kv-0.png)

    Klicken Sie dann auf `Settings` -> `Bindings`, klicken Sie auf `Add Binding`, geben Sie den Namen ein, wie gezeigt, wählen Sie die KV aus, die Sie gerade erstellt haben, und klicken Sie auf `Add Binding`.

    ![Worker-Bindings](/ui_install/worker-bindings.png)

    ![worker-kv-1](/ui_install/worker-kv-1.png)

    ![worker-kv-2](/ui_install/worker-kv-2.png)

10. Telegram-Bot-Konfiguration

    > [!NOTE]
    > Falls Sie keinen Telegram-Bot benötigen, können Sie diesen Schritt überspringen.

    Erstellen Sie bitte einen Telegram-Bot, dann erhalten Sie den `token`. Fügen Sie den `token` in die `Variables and Secrets` hinzu, Variabennamen: `TELEGRAM_BOT_TOKEN`.

11. Wenn Sie den Scheduled Task verwenden möchten, um E-Mails auf der Admin-Seite zu bereinigen, müssen Sie einen Scheduled Task in `Settings` -> `Trigger Events` -> `Cron Triggers` hinzufügen.

    > [!NOTE]
    > Wählen Sie `cron`-Ausdruck, geben Sie `0 0 * * *` ein (dieser Ausdruck bedeutet täglich um Mitternacht laufen), klicken Sie auf `Add`, um hinzuzufügen.
    >
    > Die Aktivierung der automatischen Reinigung auf der Admin-Seite allein reicht nicht aus. Sie müssen einen Cron-Trigger hinzufügen, damit das `scheduled`-Ereignis des Workers tatsächlich ausgeführt wird. Wenn D1 seine Größengrenze erreicht, schreibt er mit `D1_ERROR: Exceeded maximum DB size` fehl, können neue E-Mails nicht gespeichert werden, und das Symptom ist "E-Mail hört plötzlich auf anzukommen; Löschen einiger E-Mails macht es wieder funktionieren".

Aktivieren Sie vor dem Empfangstest Email Routing und leiten Sie die Catch-all-Regel an den bereitgestellten Worker weiter. [Email Routing einrichten](../email-routing)
