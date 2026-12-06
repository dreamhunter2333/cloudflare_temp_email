# Frontend en Cloudflare Pages {#cloudflare-pages-frontend}

> [!warning] Atención
> Elija uno de los siguientes métodos

Inicia cualquiera de los métodos de Pages desde la raíz del repositorio.

## Desplegar Worker con activos frontend {#deploy-worker-with-frontend-assets}

Consulte [Deploy Worker](/es/guide/cli/worker#deploy-worker-with-frontend-optional)

## Despliegue separado de Frontend y Backend {#separate-frontend-and-backend-deployment}

> [!warning] Importante: Modo SPA
> Este proyecto es una Aplicación de Página Única (SPA). Si se implementa manualmente a través del panel Cloudflare, **debe establecer "Manejo no encontrado" a `Single-page application (SPA)` en las opciones avanzadas**, refrescando la página o accediendo directamente a sub-paths como `/admin` devolverá un error 404.
> Al desplegar mediante CLI (`wrangler pages deploy`), esto se maneja automáticamente y no se necesita ninguna configuración adicional.
>
> ![Configuración de spa de páginas](/ui_install/pages-spa-setting.jpg)

La primera implementación te pedirá que cree un proyecto. Para la rama `production`, ingresa `production`.

```bash
cd frontend
pnpm install
cp .env.example .env.prod
```

Modifique el archivo `.env.prod`.

Cambie `VITE_API_BASE` por la `url` `worker` creada en el paso anterior. No agregue `/` al final.

Por ejemplo: `VITE_API_BASE=https://xxx.xxx.workers.dev`

Establece el idioma predeterminado del frontend con `VITE_DEFAULT_LANG`. Los valores soportados son `zh`, `en`, `es`, `pt-BR`, `ja` y `de`; si el valor no se establece o es inválido, se utilizará `zh` como fallback.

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
