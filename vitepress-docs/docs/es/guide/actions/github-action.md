# Desplegar con GitHub Actions {#deploy-via-github-actions}

::: warning Atención
Actualmente solo soporta la implementación del Worker y Pages.
Si encuentra algún problema, por favor reportelo a través de `GitHub Issues`. Gracias.

El dominio `worker.dev` no es accesible en China, por favor utilice un dominio personalizado.
:::

## Pasos de despliegue {#deployment-steps}

### Fork el repositorio y habilitar las acciones {#fork-repository-and-enable-actions}

- Forke este repositorio en GitHub
- Abre la página `Actions` del repositorio
- Encuentra `Deploy Backend` y haz clic en `enable workflow` para activar el `workflow`.
- Si necesita una implementación separada de frontend y backend que se comunica directamente con Worker, busque `Deploy Frontend` y haga clic en `enable workflow` para activar el `workflow`.
- Si necesita la implementación de Páginas con las Funciones de Página que redirigen las solicitudes de backend, busque `Deploy Frontend with page function` y haga clic en `enable workflow` para activar el `workflow`.

### Configurar Secretes {#configure-secrets}

Luego vaya a la página del repositorio `Settings` -> `Secrets and variables` -> `Actions` -> `Repository secrets`, y agregue los siguientes `secrets`:

- `secrets` comunes

   | Nombre                    | Descripción                                                                                                            |
   | ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
   | `CLOUDFLARE_ACCOUNT_ID` | ID de cuenta de Cloudflare, [Documentación de referencia](https://developers.cloudflare.com/workers/wrangler/ci-cd/#cloudflare-account-id) |
   | `CLOUDFLARE_API_TOKEN`  | Token de API de Cloudflare, [Documentación de referencia](https://developers.cloudflare.com/workers/wrangler/ci-cd/#api-token)           |
   | `UPSTREAM_SYNC_TOKEN`  | (Opcional) Utilizado únicamente por `Upstream Sync`. Utilice un PAT detallado cuyo ámbito sea exclusivamente su fork con `Contents: Read and write` y `Workflows: Read and write`; por defecto es `GITHUB_TOKEN` cuando no está establecido. Ver [configuración de auto-update](./auto-update.md). |

- Backend del Worker `secrets`

   | Nombre                           | Descripción                                                                                                                                    |
   | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
   | `BACKEND_TOML`                 | Archivo de configuración de backend, [ver aquí](/es/guide/cli/worker.html#modify-wrangler-toml-configuration-file)                                      |
   | `DEBUG_MODE`                   | (Opcional) Si desea activar el modo de depuración, pon `true` para activarlo. Por defecto, los registros de despliegue de Workers no se muestran en la página de GitHub Actions, pero esta opción los mostrará. |
   | `BACKEND_USE_MAIL_WASM_PARSER` | (Opcional) Si se utilizará WASM para analizar correos electrónicos, seleccione `true` para activarlo. Para más detalles, consulte [Configurar el Worker para usar el Analizador de Correos WASM](/es/guide/feature/mail_parser_wasm_worker). |
   | `USE_WORKER_ASSETS`            | (Opcional) Implementar el Worker con los recursos frontend, establecer en `true` para activarlo                                                                         |

El flujo de backend activa `BACKEND_USE_MAIL_WASM_PARSER` y `USE_WORKER_ASSETS` si el secreto correspondiente contiene algún valor. Para desactivar una opción, elimina su secreto o déjalo vacío.

- Páginas frontend `secrets`

   > [!warning] Atención
   > Si elige desplegar Worker con recursos frontend, estos `secrets` no son necesarios

   | Nombre               | Descripción                                                                                                                                                                      |
   | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `FRONTEND_ENV`     | Archivo de configuración de frontend utilizado por el flujo de trabajo `Deploy Frontend`. Copie el contenido de `frontend/.env.example` y modífielo según [Variables de Frontend](/es/guide/frontend-vars). |
   | `FRONTEND_NAME`    | El nombre del proyecto que creaste en Cloudflare Pages puede crearse a través de [UI](https://temp-mail-docs.awsl.uk/es/guide/ui/pages.html) o [Línea de comandos](https://temp-mail-docs.awsl.uk/es/guide/cli/pages.html) |
   | `FRONTEND_BRANCH`  | (Opcional) Rama para la implementación de páginas; puede permanecer sin configurar, por defecto es `production`.                                                                                      |
   | `PAGE_TOML`        | (Opcional) Utilizado únicamente en el flujo de trabajo `Deploy Frontend with page function`. Requerido cuando se usan funciones de página para redirigir solicitudes de backend. Por favor, copie el contenido de `pages/wrangler.toml` y modifique el campo `service` con el nombre de su backend de trabajo según la situación real. Este flujo de trabajo crea el frontend en modo Pages y utiliza solicitudes de mismo origen, por lo que no lee `FRONTEND_ENV`. |
   | `TG_FRONTEND_NAME` | (Opcional) El nombre del proyecto que creaste en Cloudflare Pages, igual que `FRONTEND_NAME`. Rellena este campo si necesitas la funcionalidad de la Telegram Mini App.                                  |

En `PAGE_TOML`, pon el nombre del proyecto de Cloudflare Pages en el campo `name` de nivel superior y el nombre del Worker en `service`.

### Desplegar {#deploy}

- Abre la página `Actions` del repositorio
- Encuentra `Deploy Backend` y haz clic en `Run workflow` para seleccionar una rama y desplegar manualmente.
- Si necesita una implementación separada de frontend y backend que se comunica directamente con Worker, busque `Deploy Frontend` y haga clic en `Run workflow` para seleccionar una rama y desplegar manualmente.
- Si necesita la implementación de Páginas con las Funciones de Página que redirigen las solicitudes de backend, busque `Deploy Frontend with page function` y haga clic en `Run workflow` para implementarlo manualmente.

Antes de probar la recepción, activa Email Routing y dirige la regla Catch-all al Worker desplegado. [Configurar el enrutamiento](../email-routing)

### Actualización automática con reenvío de funciones de página {#auto-update-with-page-functions-forwarding}

Si desea utilizar `Upstream Sync` para actualizaciones automáticas y también permitir que Pages transmita solicitudes de backend a través de Page Functions, utilice el flujo de trabajo `Deploy Frontend with page function` en lugar de `Deploy Frontend`.

- Habilitar `Upstream Sync`, `Deploy Backend`, y `Deploy Frontend with page function`
- Configurar el secreto del repositorio `PAGE_TOML` copiando el contenido de `pages/wrangler.toml`.
- Cambie el campo `service` en `PAGE_TOML` por el nombre del backend del Worker.
- Este flujo de trabajo ejecuta `pnpm build:pages`, utiliza solicitudes frontend de origen igual, y no lee `FRONTEND_ENV`.
- Después de cada `Upstream Sync` completado, `Deploy Frontend with page function` implementa el frontend automáticamente cuando `PAGE_TOML` está configurado

## Cómo configurar la actualización automática {#how-to-configure-auto-update}

1. Abre la página `Actions` del repositorio, busca `Upstream Sync` y haz clic en `enable workflow` para activar el `workflow`.
2. Si `Upstream Sync` falla, vaya a la página de inicio del repositorio y haga clic en `Sync` para sincronizar manualmente.

(Opcional) Configure `UPSTREAM_SYNC_TOKEN` para sincronizar automáticamente los cambios en el flujo de trabajo; de lo contrario, se seguirá utilizando el token por defecto. Consulte [configuración de actualización automática](./auto-update.md) para conocer los permisos requeridos y los pasos de configuración.
