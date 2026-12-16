# Frontend en Cloudflare Pages {#cloudflare-pages-frontend}

También puedes probar la [interfaz de tres paneles de Miuix](../miuix_frontend) creada por la comunidad.

> [!warning] Atención
> Elija uno de los siguientes métodos

Inicia cualquiera de los métodos de Pages desde la raíz del repositorio.

## Desplegar Worker con activos frontend {#deploy-worker-with-frontend-assets}

Si quieres incluir el frontend en el Worker, sigue la [guía completa de despliegue del Worker](./worker), incluida la compilación opcional del frontend. Continúa con el despliegue desde la carpeta `worker`.

## Despliegue separado de Frontend y Backend {#separate-frontend-and-backend-deployment}

> [!NOTE] SPA
> Pages sirve el `index.html` de la raíz para rutas como `/admin` cuando no encuentra un archivo estático o una página 404 correspondiente. Un `404.html` en la raíz desactiva este comportamiento. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

La primera implementación te pedirá que cree un proyecto. Para la rama `production`, ingresa `production`.

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

Modifique el archivo `.env.prod`.

Cambie `VITE_API_BASE` por la `url` `worker` creada en el paso anterior. No agregue `/` al final.

Por ejemplo: `VITE_API_BASE=https://xxx.xxx.workers.dev`

Establece el idioma predeterminado del frontend con `VITE_DEFAULT_LANG`. Los valores soportados son `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`; si el valor no se establece o es inválido, se utilizará `zh` como fallback.

Por ejemplo: `VITE_DEFAULT_LANG=en`

Vea [Variables de Frontend](/es/guide/frontend-vars) para otras configuraciones.

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

Después de la implementación, puede ver su proyecto en la consola de Cloudflare. Puede configurar un dominio personalizado para `pages`.

![páginas](/readme_assets/pages.png)

## Enviar solicitudes de backend a través de funciones de página {#forward-backend-requests-through-page-functions}

Reenviar las solicitudes desde las funciones de la página al backend API del Worker puede lograr tiempos de respuesta más rápidos.

La primera implementación te pedirá que cree un proyecto. Para la rama `production`, ingresa `production`.

Si el nombre del backend API del Worker no es `cloudflare_temp_email`, por favor modifique `pages/wrangler.toml`.

Para establecer el idioma predeterminado, agregue `VITE_DEFAULT_LANG=en` a `frontend/.env.pages.local`. Las solicitudes de mismo origen no requieren `VITE_API_BASE`; consulte [Variables de Frontend](/es/guide/frontend-vars) para otras configuraciones.

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
