# Frontend en Cloudflare Pages {#cloudflare-pages-frontend}

También puedes probar la [interfaz de tres paneles de Miuix](../miuix_frontend) creada por la comunidad.

<script setup>
import { ref } from 'vue'
import JSZip from 'jszip';

const domain = ref("")
const downloadUrl = ref("")
const tip = ref("Descargar")
const errorMessage = ref("")
const generating = ref(false)

const resetDownloadUrl = () => {
    if (!downloadUrl.value) {
        return
    }
    window.URL.revokeObjectURL(downloadUrl.value)
    downloadUrl.value = ""
}

const validateDomain = (value) => {
    const normalizedValue = value.trim()
    if (!normalizedValue) {
        return "Por favor, ingrese una URL de API de backend que comience con https://"
    }
    if (/\s/.test(normalizedValue)) {
        return "La URL de la API de backend no debe contener caracteres de espacio"
    }
    if (!normalizedValue.startsWith("https://")) {
        return "La URL de la API de backend debe comenzar con https://"
    }
    if (normalizedValue.endsWith("/")) {
        return "No agregue un / al final de la URL de la API de backend"
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "La URL de la API de backend debe comenzar con https://"
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "Introduce el origen HTTPS de la API sin usuario, contraseña, ruta, consulta ni fragmento."
        }
    } catch {
        return "El formato de la URL de la API de backend es inválido"
    }
    return ""
}

const generate = async () => {
    if (generating.value) return
    const normalizedDomain = domain.value.trim()
    const validationError = validateDomain(normalizedDomain)
    errorMessage.value = validationError
    resetDownloadUrl()
    if (validationError) {
        return
    }
    const apiBase = new URL(normalizedDomain).origin
    domain.value = apiBase
    generating.value = true
    let timeoutId = 0
    try {
        const controller = new AbortController()
        timeoutId = window.setTimeout(() => controller.abort(), 10000)
        const response = await fetch("/ui_install/frontend.zip", {
            signal: controller.signal
        });
        if (!response.ok) {
            errorMessage.value = "No se pudo descargar el archivo zip del frontend. Por favor, inténtelo de nuevo más tarde."
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "No se encontró el archivo index.html. La generación falló."
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "No se pudo encontrar app-config. La generación falló."
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "Configuración de aplicación inválida. La generación falló."
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "Configuración de aplicación inválida. La generación falló."
            return
        }
        appConfig.API_BASE = apiBase;
        zip.file("index.html", content.replace(
            configPattern,
            (_, openTag, _config, closeTag) => `${openTag}${JSON.stringify(appConfig)}${closeTag}`
        ));
        const blob = await zip.generateAsync({ type: "blob" });
        const url = window.URL.createObjectURL(blob);
        errorMessage.value = ""
        downloadUrl.value = url;
    } catch (error) {
        console.error("Error: ", error);
        if (error instanceof DOMException && error.name === "AbortError") {
            errorMessage.value = "El descargue ha expirado el tiempo limite. Por favor, actualice la página y vuelva a intentarlo."
            return
        }
        errorMessage.value = "La generación falló. Por favor, actualice la página y vuelva a intentarlo."
    } finally {
        window.clearTimeout(timeoutId)
        generating.value = false
    }
}
</script>

1. Haga clic en `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![Crear páginas](/ui_install/worker_home.png)

2. Seleccione `Pages`, elija `Use direct upload`

    ![pages](/ui_install/pages.png)

3. Ingrese la dirección API del Worker desplegado. Debe ser la URL raíz de la API de backend, comenzar con `https://` y no contener un `/` al final. Haga clic en "generar" y, si es exitoso, aparecerá un botón de descarga. Recibirá un paquete zip.
    - El dominio API del Worker aquí es el dominio de la API de backend. Por ejemplo, si implementé en `https://temp-email-api.awsl.uk`, entonces rellene `https://temp-email-api.awsl.uk`.
    - Si su dominio es `https://temp-email-api.xxx.workers.dev`, entonces rellene `https://temp-email-api.xxx.workers.dev`
    - No ingrese el dominio `Pages` del frontend, y no incluya rutas como `/admin` o `/api`. De lo contrario, las solicitudes del frontend llegarán al dirección incorrecta y podría aparecer `Cannot read properties of undefined (reading 'map')` o `405 Method Not Allowed`.
    - Antes de completarlo, abra `https://your-worker-domain/open_api/settings` en el navegador y confirme que devuelve JSON. Si devuelve HTML, 404, 405 o una página de desafío de Cloudflare, primero corrija el enlace al Worker, las variables o la política de seguridad.

    > [!warning] Nota
    > El dominio `worker.dev` no es accesible en China; por favor, utilice un dominio personalizado.
    >
    > No habilite políticas de seguridad como Under Attack, Bot Fight o Managed Challenge en el dominio de API de backend. Las solicitudes XHR del frontend no pueden completar esos desafíos del navegador, y el síntoma común es `Network Error`.

    <div :class="$style.container">
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="Ingrese una URL de API de backend que comience con https://"></input>
        <button :class="$style.button" :disabled="generating" @click="generate">Generar</button>
        <a v-if="downloadUrl" :href="downloadUrl" download="frontend.zip">{{ tip }}</a>
    </div>
    <p :class="$style.hint">`https://temp-email-api.example.com`. No ingresar el dominio de las páginas frontend y no añadir un `/` al final.</p>
    <p v-if="errorMessage" :class="$style.error">{{ errorMessage }}</p>

    > [!NOTE]
    > También puede desplegar manualmente. Descargue el zip desde aquí: [frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/frontend.zip)
    >
    > Extrae el archivo y edita `app-config` en `index.html`. Una vez terminado, comprima nuevamente todos los archivos y sube el archivo comprimido. No incluya el directorio externo en el archivo.
    >
    > Si ingresó la dirección incorrecta la primera vez y todavía ve errores después de volver a desplegar, pruebe en una ventana incógnita o limpie la caché del navegador para que el navegador deje de usar los antiguos recursos frontend.

    ```html
    <script id="app-config" type="application/json">
    {
      "API_BASE": "https://temp-email-api.example.com",
      "DEFAULT_LANG": "en"
    }
    </script>
    ```

    `API_BASE` es la URL raíz del API backend sin el `/` final; `DEFAULT_LANG` admite `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. También puede establecer `CF_WEB_ANALY_TOKEN`, `IS_TELEGRAM`, `GOOGLE_AD_CLIENT` y `GOOGLE_AD_SLOT`; consulte [Variables de Frontend](/es/guide/frontend-vars) para su propósito y valores. Los campos presentes en `app-config` sobrescriben los ajustes correspondientes integrados en JavaScript, mientras que los campos omitidos mantienen sus ajustes existentes.

4. Seleccione `Pages`, haga clic en `Create Pages`, modifique el nombre y cargue el paquete zip descargado.

    > [!NOTE] SPA
    > Pages sirve el `index.html` de la raíz para rutas como `/admin` cuando no encuentra un archivo estático o una página 404 correspondiente. Un `404.html` en la raíz desactiva este comportamiento. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

    Luego haga clic en `Deploy`.

    ![pages1](/ui_install/pages-1.png)

5. Abre las `Pages` que acabas de desplegar, haz clic en `Custom Domain`. Aquí puedes agregar tu propio dominio, o puedes usar el dominio automáticamente generado `*.pages.dev`. Si puedes abrir el dominio, el despliegue tiene éxito.

    ![domínio de páginas](/ui_install/pages-domain.png)

<style module>
.container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
}
.input {
    border: 2px solid deepskyblue;
    margin-right: 10px;
    width: 75%;
    border-radius: 5px;
}

.button {
    background-color: deepskyblue;
    padding: 5px 10px;
    border-radius: 5px;
    margin-right: 10px;
}

.button:hover {
    background-color: green;
}

.hint {
    margin-top: 8px;
    color: var(--vp-c-text-2);
}

.error {
    margin-top: 8px;
    color: #d03050;
}
</style>
