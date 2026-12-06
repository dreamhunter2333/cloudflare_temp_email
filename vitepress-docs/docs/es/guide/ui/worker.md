# Backend en Cloudflare Workers {#cloudflare-workers-backend}

> [!warning] Nota
> El dominio `worker.dev` no es accesible en China; por favor, utilice un dominio personalizado.

1. Haga clic en `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![Crear Worker](/ui_install/worker_home.png)

2. Seleccione `Worker`, haga clic en `Create Worker`, modifique el nombre y luego haga clic en `Deploy`.

    ![worker1](/ui_install/worker-1.png)
    ![worker2](/ui_install/worker-2.png)

3. Vuelve a `Workers & Pages`, encuentra el Worker que acabas de crear, haz clic en `Settings` -> `Runtime` y verifica la fecha de compatibilidad.

    ![worker-runtime](/ui_install/worker-runtime.png)

    > [!NOTE]
    > Para una fecha de compatibilidad de `2026-08-04` o posterior, Cloudflare habilita la compatibilidad con Node.js por defecto, por lo que no es necesario agregar `nodejs_compat` manualmente. Si un Worker existente utiliza una fecha de compatibilidad anterior, actualice la fecha después de probar o continúe agregando `nodejs_compat` manualmente. Las configuraciones existentes no necesitan eliminar la bandera.
    >
    > Con una fecha de compatibilidad anterior y sin flag, los errores comunes incluyen `No such module "path"` y `No such module "node:stream"`, y la interfaz frontend solo puede mostrar `Network Error`. Véase [Compatibilidad con Cloudflare Node.js](https://developers.cloudflare.com/workers/runtime-apis/nodejs/).

4. Descarga [worker.js](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker.js)

5. Vuelve a `Overview`, encuentra el worker que acabas de crear, haz clic en `Edit Code`, elimina el archivo original, sube `worker.js` y haz clic en `Deploy`.

    > [!NOTE]
    > Para subir, primero haga clic en Explorador en el menú izquierdo.
    > luego haga clic con el botón derecho en la ventana de lista de archivos y encuentre `Upload` en el menú contextual,
    > Por favor, consulte las capturas de pantalla a continuación. No cree manualmente un camino como `\worker.js` en el editor. Si el ahorro falla con `No file system handle registered (\worker.js)`, vuelva a la lista de archivos Explorer, haga clic con el botón derecho subir la raíz `worker.js`, y luego haga clic en `Deploy`.
    >
    > Referencia: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker3](/ui_install/worker-3.png)

    ![worker-upload](/ui_install/worker-upload.png)

6. Haga clic en `Settings` - confiar `Variables and Secrets`, añadir variables como se muestra en la imagen

    ![worker-var](/ui_install/worker-var.png)

    > [!NOTE] Nota
    > Para más configuración de variables, consulte la [Documentación de Variables del Worker](/es/guide/worker-vars).
    >
    > Tenga en cuenta que las comillas más exteriores no son necesarias para variables de formato de cadena.
    >
    > Para `USER_ROLES`, por favor configure de esta manera: `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`

    Lista de variables recomendadas

    | Nombre de la variable              | Tipo        | Descripción                                                            | Ejemplo                              |
    | -------------------------- | ----------- | ---------------------------------------------------------------------- | ------------------------------------ |
    | `PREFIX`                   | Texto        | Prefijo predeterminado para los nombres de correos electrónicos nuevos; se puede omitir si no es necesario. | `tmp`                                |
    | `DOMAINS`                  | JSON        | Todos los dominios para correo temporal, soporta múltiples dominios             | `["awsl.uk", "dreamhunter2333.xyz"]` |
    | `JWT_SECRET`               | Texto/Secreto | Secreto para generar JWT: JWT se utiliza para inicio de sesión y autenticación    | `xxx`                                |
    | `ADMIN_PASSWORDS`          | JSON        | Contraseña del consola administrativa: el acceso a la consola no está permitido si no está configurado.   | `["123", "456"]`                     |
    | `ENABLE_USER_CREATE_EMAIL` | Texto/JSON   | ¿Permitir que los usuarios creen correos electrónicos? No está permitido si no está configurado. | `true`                               |
    | `ENABLE_USER_DELETE_EMAIL` | Texto/JSON   | ¿Permitir que los usuarios eliminen correos electrónicos? No es posible si no está configurado. | `true`                               |

    Genera un `JWT_SECRET` aleatorio con `openssl rand -hex 32`. Si habilitas el acceso por contraseña de administración, define tu propio valor para `ADMIN_PASSWORDS`.

7. Haga clic en `Settings` -> `Bindings`, haga clic en `Add Binding`, introduzca el nombre como se muestra, seleccione la base de datos D1 que acaba de crear y haga clic en `Add Binding`.

    > [!NOTE] Importante
    > Tenga en cuenta que el nombre de enlace para `D1 Database` debe ser `DB` en mayúsculas. Si la unión se llama `db`, `DATABASE`, o cualquier otra cosa, `/open_api/settings` y `/admin/*` fallarán; los síntomas de frontend comunes son el error de inicialización `map` o `Network Error`.

    ![worker-bindings](/ui_install/worker-bindings.png)

    ![worker-d1-1](/ui_install/worker-d1-1.png)

    ![worker-d1-2](/ui_install/worker-d1-2.png)

8. Haga clic en `Settings` -> `Triggers`. Aquí puede agregar su propio dominio, o puede utilizar el dominio automáticamente generado `*.workers.dev`. Registre este dominio, ya que será necesario al desplegar el frontend más adelante.

    > [!NOTE]
    > Abre la `url` de `worker`; si muestra `OK`, la implementación es exitosa.
    >
    > Abre `/health_check`, si muestra `OK`, la implementación es exitosa
    >
    > Abre `/open_api/settings`; si devuelve JSON, entonces el punto de extremo de configuración pública requerido por el frontend funciona. Verifique esto antes de desplegar Pages.

    ![worker3](/ui_install/worker-3.png)

9. Si desea habilitar la función de registro de usuarios y necesita enviar verificación por correo electrónico, debe crear un caché `KV`. Puede omitir este paso si no es necesario.

    > [!NOTE] Importante
    > Si desea habilitar la función de registro de usuarios y necesita enviar verificación por correo electrónico, debe crear un caché `KV`. Puede omitir este paso si no es necesario.
    >
    > Tenga en cuenta que el nombre de enlace para `KV` aquí debe ser `KV`.

    Haga clic en `Storage & Databases` - confiar `KV` - Propiedad `Create Namespace`, como se muestra en la imagen, haga clic en `Create Namespace`

    ![worker-kv](/ui_install/worker-kv.png)

    ![worker-kv-0](/ui_install/worker-kv-0.png)

    Luego haga clic en `Settings` -> `Bindings`, seleccione `Add Binding`, introduzca el nombre como se muestra, elija el KV que acaba de crear y haga clic en `Add Binding`.

    ![worker-bindings](/ui_install/worker-bindings.png)

    ![worker-kv-1](/ui_install/worker-kv-1.png)

    ![worker-kv-2](/ui_install/worker-kv-2.png)

10. Configuración del Bot de Telegram

    > [!NOTE]
    > Si no necesita el Bot de Telegram, puede saltar este paso.

    Por favor, primero cree un Bot de Telegram, luego obtenga el `token`, y agregue el `token` a `Variables and Secrets`, nombre de la variable: `TELEGRAM_BOT_TOKEN`.

11. Si desea utilizar la tarea programada para limpiar los correos en la página de administración, debe agregar una tarea programada en `Settings` -> `Trigger Events` -> `Cron Triggers`.

    > [!NOTE]
    > Seleccione la expresión `cron`, introduzca `0 0 * * *` (esta expresión significa ejecutarse diariamente a medianoche), haga clic en `Add` para añadir. Por favor, ajuste esta expresión de acuerdo con sus necesidades.
    >
    > Habilitar la limpieza automática en la página de administración por sí sola no es suficiente. Debe agregar un desencadenador de Cron para que el evento `scheduled` del Worker se ejecute realmente. Cuando D1 alcanza su límite de tamaño, escribe fracasar con `D1_ERROR: Exceeded maximum DB size`, no se pueden almacenar nuevos correos, y el síntoma es "el correo de repente deja de llegar; borrar algunos correos hace que funcione de nuevo".

Antes de probar la recepción, activa Email Routing y dirige la regla Catch-all al Worker desplegado. [Configurar el enrutamiento](../email-routing)
