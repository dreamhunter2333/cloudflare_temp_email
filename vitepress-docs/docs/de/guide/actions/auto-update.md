# Wie man die Automatische Aktualisierung für die GitHub Actions-Deployment konfiguriert {#how-to-configure-auto-update-for-github-actions-deployment}

::: warning Hinweis
Falls Sie Probleme erleben, berichten Sie bitte über diese über `GitHub Issues`. Vielen Dank.
Die automatische Aktualisierung führt keine SQL-Dateien für die D1-Datenbank aus. Wenn sich das Datenbankschema ändert, müssen Sie diese manuell ausführen.
:::

1. Öffnen Sie die `Actions`-Seite des Repositoriums, finden Sie `Upstream Sync` und klicken Sie auf `enable workflow`, um den `workflow` zu aktivieren.
2. (Optional) Um diese Änderung `.github/workflows/*` automatisch zu synchronisieren, erstellen Sie ein feinkörniges persönliches Zugriffstoken, das nur auf Ihre Gabel mit `Contents: Read and write` und `Workflows: Read and write` ausgerichtet ist. Fügen Sie es als Repository-Secret mit dem Namen `UPSTREAM_SYNC_TOKEN` unter den `Settings → Secrets and variables → Actions` Ihres Forks hinzu. Legen Sie den Token nicht in Konfigurationsdateien ein oder committen Sie ihn in das Repository.
3. Wenn nicht gesetzt, verwendet das Workflow das Standardeinstellung `GITHUB_TOKEN` und fordert explizit `contents: write`, um normale Commits zu synchronisieren. Wenn es `workflow scope or permission to merge` meldet, kann das Token Workflowänderungen nicht synchronisieren. Konfigurieren Sie `UPSTREAM_SYNC_TOKEN` wie oben beschrieben, oder verwenden Sie `Sync fork` auf der Homepage des Repositoriums, um manuell zu synchronisieren.
4. Sie können den Update-Intervall anpassen, indem Sie die `schedule`-Konfiguration in `Upstream Sync` ändern. Siehe [cron-Expressionen](https://crontab.guru/).

Wenn Sie `Sync fork` auf GitHub verwenden, starten Sie danach die Bereitstellungsworkflows für das Backend und das verwendete Frontend manuell.
