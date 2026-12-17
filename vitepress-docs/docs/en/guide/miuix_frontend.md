# Miuix three-pane inbox

Miuix shows mailbox navigation, the message list and the selected message side by side. It includes a unified inbox and an admin page (`/admin`). The interface supports Simplified Chinese and English.

[![Miuix three-pane inbox](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

Reuse your Worker or follow the [Quick Start](./quick-start) to deploy the backend. Import the repository into a new Cloudflare Pages project with these settings:

- Root Directory: `miuix_frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE=https://your-backend.example.com`

Replace the example URL with your backend’s HTTPS origin (without `/api`). After deployment, open the Network tab in your browser’s developer tools and reload the home page. Verify that the request to `/open_api/settings` on the backend returns HTTP 200 with a JSON body.
