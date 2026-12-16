# Frontend auf Cloudflare Pages {#cloudflare-pages-frontend}

Du kannst auch das [dreispaltige Miuix-Frontend](../miuix_frontend) der Community ausprobieren.

> [!warning] Hinweis
> Wählen Sie eine der folgenden Methoden aus

Beginnen Sie beide Pages-Verfahren im Stammverzeichnis des Repositorys.

## Ausführen des Workers mit Frontend-Assets {#deploy-worker-with-frontend-assets}

Wenn Sie das Frontend im Worker ausliefern, beginnen Sie mit der vollständigen [Worker-Bereitstellung](./worker) und führen den optionalen Frontend-Build aus. Danach erfolgt die Bereitstellung aus dem Verzeichnis `worker`.

## Getrente Frontend- und Backend-Deployment {#separate-frontend-and-backend-deployment}

> [!NOTE] SPA
> Für Pfade wie `/admin` liefert Pages die `index.html` aus dem Stammverzeichnis, wenn keine passende statische Datei oder eigene 404-Seite existiert. Eine `404.html` im Stammverzeichnis deaktiviert dieses Verhalten. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

Die erste Ausführung wird Sie bitten, ein Projekt zu erstellen. Für die `production`-Branch geben Sie `production` ein.

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

Ändern Sie die `.env.prod`-Datei.

Ändern Sie `VITE_API_BASE` in die `worker` `url`, die im vorherigen Schritt erstellt wurde. Fügen Sie am Ende kein `/` hinzu.

Zum Beispiel: `VITE_API_BASE=https://xxx.xxx.workers.dev`

Setzen Sie die Standardsprache des Frontends mit `VITE_DEFAULT_LANG`. Unterstützte Werte sind `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`; ein nicht gesetzter oder ungültiger Wert weicht auf `zh` um.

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
