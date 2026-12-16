# Miuix mit drei Spalten

Miuix zeigt die Postfachnavigation, die Nachrichtenliste und die ausgewählte Nachricht nebeneinander an. Es bietet einen gemeinsamen Posteingang und eine Verwaltungsseite (`/admin`). Die Oberfläche ist auf vereinfachtem Chinesisch und Englisch verfügbar.

[![Miuix mit drei Spalten](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

Nutze deinen Worker oder folge dem [Schnellstart](./quick-start), um das Backend bereitzustellen. Importiere das Repository mit diesen Einstellungen in ein neues Cloudflare-Pages-Projekt:

- Stammverzeichnis: `miuix_frontend`
- Build-Befehl: `npm run build`
- Ausgabeverzeichnis: `dist`
- Umgebungsvariable: `VITE_API_BASE=https://your-backend.example.com`

Ersetze die Beispiel-URL durch die HTTPS-Adresse deines Backends (ohne `/api`). Öffne nach dem Deployment den Tab „Netzwerk“ in den Entwicklertools deines Browsers und lade die Startseite neu. Prüfe, ob das Backend auf die Anfrage an `/open_api/settings` mit HTTP 200 und JSON-Daten antwortet.
