# Cloudflare Pages Frontend

You can also try the [three-pane Miuix frontend](../miuix_frontend) built by the community.

> [!warning] Notice
> Choose one of the following methods

Run either Pages deployment method from the repository root.

## Deploy Worker with Frontend Assets

For the Worker assets method, start with the complete [Worker deployment guide](./worker), including the optional frontend build. Continue through its deployment step from the `worker` directory.

## Separate Frontend and Backend Deployment

> [!NOTE] SPA
> Pages serves the root `index.html` for unmatched routes such as `/admin` when no matching asset or custom 404 page exists. A top-level `404.html` disables that fallback. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

The first deployment will prompt you to create a project. For the `production` branch, enter `production`.

```bash
cd frontend
pnpm install
test -e .env.prod || cp .env.example .env.prod
```

Modify the `.env.prod` file.

Change `VITE_API_BASE` to the `worker` `url` created in the previous step. Do not add `/` at the end.

For example: `VITE_API_BASE=https://xxx.xxx.workers.dev`

Set the frontend default language with `VITE_DEFAULT_LANG`. Supported language codes: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. If the value is unset or invalid, the default is `zh`.

For example: `VITE_DEFAULT_LANG=en`

See [Frontend Variables](/en/guide/frontend-vars) for other settings.

```bash
pnpm build --emptyOutDir
# The first deployment will prompt you to create a project, for production branch enter production
pnpm run deploy
```

After deployment, you can see your project in the Cloudflare console. You can configure a custom domain for `pages`.

![pages](/readme_assets/pages.png)

## Forward Backend Requests Through Page Functions

Forwarding requests from page functions to the worker backend can achieve faster response times.

The first deployment will prompt you to create a project. For the `production` branch, enter `production`.

If your worker backend name is not `cloudflare_temp_email`, please modify `pages/wrangler.toml`.

To set the default language, add `VITE_DEFAULT_LANG=en` to `frontend/.env.pages.local`. Same-origin requests do not require `VITE_API_BASE`; see [Frontend Variables](/en/guide/frontend-vars) for other settings.

```bash
cd frontend
pnpm install
# If you want to enable Cloudflare Zero Trust, you need to use pnpm build:pages:nopwa to disable caching
pnpm build:pages
cd ../pages
pnpm run deploy
```
