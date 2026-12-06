# Mit GitHub Actions bereitstellen {#deploy-via-github-actions}

::: warning Hinweis
Derzeit unterstützt es nur die Deployment von Worker und Pages.
Falls Sie Probleme erleben, berichten Sie bitte über diese über `GitHub Issues`. Vielen Dank.

Der Domainname `worker.dev` ist in China nicht zugänglich – verwenden Sie bitte einen benutzerdefinierten Domainnamen.
:::

## Ausführungsschritte {#deployment-steps}

### Forken Sie das Repository und aktivieren Sie die Actions {#fork-repository-and-enable-actions}

- Forken Sie diese Repositorie auf GitHub
- Öffnen Sie die `Actions`-Seite des Repositoriums
- Finden Sie `Deploy Backend` und klicken Sie auf `enable workflow`, um den `workflow` zu aktivieren.
- Wenn Sie eine separate Frontend- und Backend-Bereitstellung benötigen, die direkt mit Worker kommuniziert, suchen Sie nach `Deploy Frontend` und klicken Sie auf `enable workflow`, um das `workflow` zu aktivieren.
- Wenn Sie Seitenbereitstellung mit Seitenfunktionen zur Weiterleitung von Backend-Anforderungen benötigen, suchen Sie nach `Deploy Frontend with page function` und klicken Sie auf `enable workflow`, um das `workflow` zu aktivieren

### Secrets konfigurieren {#configure-secrets}

Gehen Sie dann zur Repositorie-Seite `Settings` -> `Secrets and variables` -> `Actions` -> `Repository secrets` und fügen Sie die folgenden `secrets` hinzu:

- Gemeinsame `secrets`

   | Name                    | Beschreibung                                                                                                            |
   | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
   | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare-Konto-ID, [Referenzdokumentation](https://developers.cloudflare.com/workers/wrangler/ci-cd/#cloudflare-account-id) |
   | `CLOUDFLARE_API_TOKEN`  | Cloudflare API-Token, [Referenzdokumentation](https://developers.cloudflare.com/workers/wrangler/ci-cd/#api-token)           |
   | `UPSTREAM_SYNC_TOKEN`  | (Opcional) Nur von `Upstream Sync` verwendet. Verwenden Sie eine fein abgestufte PAT, die ausschließlich auf Ihrem Fork beschränkt ist, mit `Contents: Read and write` und `Workflows: Read and write`; bei Nichterstellen wird standardmäßig `GITHUB_TOKEN` verwendet. Siehe [auto-update-Konfiguration](./auto-update.md) |

- Worker-Backend `secrets`

   | Name                           | Beschreibung                                                                                                                                    |
   | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
   | `BACKEND_TOML`                 | Backend-Konfigurationsdatei, [sehen Sie hier](/de/guide/cli/worker.html#modify-wrangler-toml-configuration-file)                                      |
   | `DEBUG_MODE`                   | (Optional) Ob der Debug-Modus aktiviert werden soll – bei `true` wird er aktiviert. Standardmäßig werden die Arbeitsprozess-Deployment-Protokolle nicht auf die GitHub Actions-Seite ausgegeben; diese Einstellung führt dazu, dass sie ausgegeben werden. |
   | `BACKEND_USE_MAIL_WASM_PARSER` | (Optional) Ob WASM für die Verarbeitung von E-Mails verwendet werden soll; auf `true` setzen, um dies zu aktivieren. Für weitere Funktionen siehe [Worker konfigurieren, um WASM-E-Mail-Parser zu verwenden](/de/guide/feature/mail_parser_wasm_worker) |
   | `USE_WORKER_ASSETS`            | (Opcional) Bereitstellen Sie den Worker mit Frontend-Assets, setzen Sie auf `true`, um die Funktion zu aktivieren                                                                         |

Der Backend-Workflow aktiviert `BACKEND_USE_MAIL_WASM_PARSER` und `USE_WORKER_ASSETS`, wenn das jeweilige Secret einen Wert enthält. Entfernen Sie zum Deaktivieren das Secret oder lassen Sie es leer.

- Seiten Frontend `secrets`

   > [!warning] Hinweis
   > Wenn Sie den Worker mit Frontend-Assets deployen, sind diese `secrets` nicht erforderlich

   | Name               | Beschreibung                                                                                                                                                                      |
   | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `FRONTEND_ENV`     | Frontend-Konfigurationsdatei, die vom Workflow `Deploy Frontend` verwendet wird. Kopieren Sie den Inhalt von `frontend/.env.example` und ändern Sie ihn entsprechend [Frontend-Variablen](/de/guide/frontend-vars). |
   | `FRONTEND_NAME`    | Der Projektname, den Sie in Cloudflare Pages erstellt haben, kann über die [UI](https://temp-mail-docs.awsl.uk/de/guide/ui/pages.html) oder die [Befehlszeile](https://temp-mail-docs.awsl.uk/de/guide/cli/pages.html) erstellt werden. |
   | `FRONTEND_BRANCH`  | (Optional) Zweig für die Verteilung von Seiten, kann unkonfiguriert bleiben, Standardwert: `production`                                                                                      |
   | `PAGE_TOML`        | (Optional) Wird nur vom `Deploy Frontend with page function`-Workflow verwendet. Erforderlich bei der Verwendung von Seitenfunktionen zur Weiterleitung von Backend-Anfragen. Bitte kopieren Sie den Inhalt aus `pages/wrangler.toml` und ändern Sie das Feld `service` in Ihren Worker-Backend-Namen entsprechend der tatsächlichen Situation. Dieser Workflow erstellt das Frontend im Pages-Modus und verwendet Anfragen gleichen Ursprungs, so dass es nicht `FRONTEND_ENV` liest. |
   | `TG_FRONTEND_NAME` | (Optional) Der Projektname, den Sie in Cloudflare Pages erstellt haben, gleich wie `FRONTEND_NAME`. Füllen Sie diesen aus, wenn Sie die Funktionen der Telegram Mini App benötigen.                                  |

Setzen Sie in `PAGE_TOML` das oberste Feld `name` auf den Namen des Cloudflare-Pages-Projekts und `service` auf den Namen des Workers.

### Bereitstellen {#deploy}

- Öffnen Sie die `Actions`-Seite des Repositoriums
- Finden Sie `Deploy Backend` und klicken Sie auf `Run workflow`, um einen Branch auszuwählen und den Deployment manuell durchzuführen.
- Wenn Sie eine separate Frontend- und Backend-Bereitstellung benötigen, die direkt mit Worker kommuniziert, finden Sie `Deploy Frontend` und klicken Sie auf `Run workflow`, um einen Branch auszuwählen und manuell bereitzustellen.
- Wenn Sie Seitenbereitstellung mit Seitenfunktionen zur Weiterleitung von Backend-Anforderungen benötigen, suchen Sie nach `Deploy Frontend with page function` und klicken Sie auf `Run workflow` zur manuellen Bereitstellung

Aktivieren Sie vor dem Empfangstest Email Routing und leiten Sie die Catch-all-Regel an den bereitgestellten Worker weiter. [Email Routing einrichten](../email-routing)

### Automatische Aktualisierung durch Weiterleitung von Seitenfunktionen {#auto-update-with-page-functions-forwarding}

Wenn Sie `Upstream Sync` für automatische Updates verwenden möchten und gleichzeitig zulassen möchten, dass Pages Backend-Anfragen über Page Functions weiterleitet, verwenden Sie stattdessen den Workflow `Deploy Frontend with page function` anstelle von `Deploy Frontend`.

- `Upstream Sync`, `Deploy Backend` und `Deploy Frontend with page function` aktivieren
- Konfigurieren Sie das Repository-Secret `PAGE_TOML`, indem Sie den Inhalt von `pages/wrangler.toml` kopieren.
- Ändern Sie das `service`- Feld in `PAGE_TOML` auf den Namen Ihres Worker-Backends.
- Dieser Workflow führt `pnpm build:pages` aus, verwendet Frontend-Anfragen mit gleicher Origin und liest `FRONTEND_ENV` nicht aus.
- Nach jeder abgeschlossenen `Upstream Sync` wird `Deploy Frontend with page function` automatisch das Frontend deployen, sobald `PAGE_TOML` konfiguriert ist.

## Wie die Automatische Aktualisierung konfigurieren {#how-to-configure-auto-update}

1. Öffnen Sie die `Actions`-Seite des Repositoriums, finden Sie `Upstream Sync` und klicken Sie auf `enable workflow`, um den `workflow` zu aktivieren.
2. Falls `Upstream Sync` fehlschlägt, gehen Sie zur Homepage des Repositoriums und klicken Sie auf `Sync`, um das Synchronisieren manuell durchzuführen.

(Opcional) Konfigurieren Sie `UPSTREAM_SYNC_TOKEN`, um Änderungen im Workflow automatisch zu synchronisieren; ansonsten wird der Standard-Token verwendet. Siehe [Auto-Update-Konfiguration](./auto-update.md) für die erforderlichen Berechtigungen und Einrichtungsschritte.
