# Bandeja de entrada de tres paneles de Miuix

Miuix muestra los buzones, la lista de mensajes y el mensaje seleccionado en paralelo. Incluye una bandeja de entrada unificada y un panel de administración (`/admin`). La interfaz está disponible en chino simplificado e inglés.

[![Bandeja de entrada de tres paneles de Miuix](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

Reutiliza tu Worker o despliega el backend con la [guía de inicio rápido](./quick-start). Importa el repositorio en un nuevo proyecto de Cloudflare Pages con estos ajustes:

- Directorio raíz: `miuix_frontend`
- Comando de compilación: `npm run build`
- Directorio de salida: `dist`
- Variable de entorno: `VITE_API_BASE=https://your-backend.example.com`

Sustituye la URL de ejemplo por el origen HTTPS del backend, sin `/api`. Tras el despliegue, abre la pestaña «Red» de las herramientas de desarrollo del navegador y recarga la página de inicio. Comprueba que el backend responde con HTTP 200 y datos en formato JSON a la solicitud a `/open_api/settings`.
