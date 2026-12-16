# Posta Miuix a tre riquadri

Miuix affianca la navigazione tra le caselle, l’elenco dei messaggi e il messaggio selezionato. Offre una casella di posta unificata e una pagina di amministrazione (`/admin`). L’interfaccia è disponibile in cinese semplificato e inglese.

[![Posta Miuix a tre riquadri](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

Usa il Worker esistente o segui la [guida rapida](./quick-start) per distribuire il backend. Importa il repository in un nuovo progetto Cloudflare Pages con queste impostazioni:

- Directory principale: `miuix_frontend`
- Comando di build: `npm run build`
- Directory di output: `dist`
- Variabile di ambiente: `VITE_API_BASE=https://your-backend.example.com`

Sostituisci l’URL di esempio con l’origine HTTPS del backend, senza `/api`. Dopo la distribuzione, apri la scheda «Rete» negli strumenti di sviluppo del browser e ricarica la pagina iniziale. Verifica che il backend risponda con HTTP 200 e dati in formato JSON alla richiesta a `/open_api/settings`.
