# Frontend auf Cloudflare Pages {#cloudflare-pages-frontend}

> [!warning] Hinweis
> Wählen Sie eine der folgenden Methoden aus

Beginnen Sie beide Pages-Verfahren im Stammverzeichnis des Repositorys.

## Ausführen des Workers mit Frontend-Assets {#deploy-worker-with-frontend-assets}

Siehe [Deploy Worker](/de/guide/cli/worker#deploy-worker-with-frontend-optional)

## Getrente Frontend- und Backend-Deployment {#separate-frontend-and-backend-deployment}

> [!warning] Wichtig: SPA-Modus
> Dieses Projekt ist eine Single-Page Application (SPA). Wenn Sie das System manuell über das Cloudflare-Kontrollpanel deployen, **müssen Sie in den Erweiterten Einstellungen „Handhabung von „Nicht gefunden““ auf `Single-page application (SPA)` setzen**. Andernfalls führt das Neustarten der Seite oder der direkte Zugriff auf Unterpfade wie `/admin` zu einem 404-Fehler.
> Bei der Implementierung über die CLI (`wrangler pages deploy`) wird dies automatisch behandelt und keine zusätzliche Konfiguration erforderlich ist.
>
> ![Spas-Einstellungen](/ui_install/pages-spa-setting.jpg)

Die erste Ausführung wird Sie bitten, ein Projekt zu erstellen. Für die `production`-Branch geben Sie `production` ein.

```bash
cd frontend
pnpm install
cp .env.example .env.prod
```

Ändern Sie die `.env.prod`-Datei.

Ändern Sie `VITE_API_BASE` in die `worker` `url`, die im vorherigen Schritt erstellt wurde. Fügen Sie am Ende kein `/` hinzu.

Zum Beispiel: `VITE_API_BASE=https://xxx.xxx.workers.dev`

Setzen Sie die Standardsprache des Frontends mit `VITE_DEFAULT_LANG`. Unterstützte Werte sind `zh`, `en`, `es`, `pt-BR`, `ja` und `de`; ein nicht gesetzter oder ungültiger Wert weicht auf `zh` um.

Zum Beispiel: `VITE_DEFAULT_LANG=en`

Weitere Einstellungen finden Sie in [Frontend-Variablen](/de/guide/frontend-vars).

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

Nach der Bereitstellung können Sie Ihr Projekt im Cloudflare-Konsole sehen. Sie können einen benutzerdefinierten Domainnamen für `pages` konfigurieren.

![Seiten](/readme_assets/pages.png)

## Über Page-Funktionen die Backend-Anfragen weiterleiten {#forward-backend-requests-through-page-functions}

Die Weiterleitung von Anfragen von Seitenfunktionen an den Arbeitsdienst kann schnellere Antwortzeiten ermöglichen.

Die erste Ausführung wird Sie bitten, ein Projekt zu erstellen. Für die `production`-Branch geben Sie `production` ein.

Wenn der Name Ihres Arbeitsbackend-Namens nicht `cloudflare_temp_email` ist, ändern Sie bitte `pages/wrangler.toml`.

Um die Standardsprache zu setzen, fügen Sie `VITE_DEFAULT_LANG=en` in `frontend/.env.pages.local` hinzu. Anfragen mit derselben Origin erfordern keine `VITE_API_BASE`; weitere Einstellungen finden Sie in [Frontend-Variablen](/de/guide/frontend-vars).

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
