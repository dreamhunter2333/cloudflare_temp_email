# Frontend auf Cloudflare Pages {#cloudflare-pages-frontend}

Du kannst auch das [dreispaltige Miuix-Frontend](../miuix_frontend) der Community ausprobieren.

<script setup>
import { ref } from 'vue'
import JSZip from 'jszip';

const domain = ref("")
const downloadUrl = ref("")
const tip = ref("Download")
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
        return "Bitte geben Sie die Backend-API-URL ein, die mit https:// beginnt."
    }
    if (/\s/.test(normalizedValue)) {
        return "Die Backend-API-URL darf keine Leerzeichen enthalten"
    }
    if (!normalizedValue.startsWith("https://")) {
        return "Die Backend-API-URL muss mit https:// beginnen."
    }
    if (normalizedValue.endsWith("/")) {
        return "Fügen Sie keine / am Backend-API-URL hinzu"
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "Die Backend-API-URL muss mit https:// beginnen."
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "Geben Sie die HTTPS-API-Origin ohne Benutzername, Passwort, Pfad, Query oder Fragment ein."
        }
    } catch {
        return "Die URL-Formate für die Backend-API sind ungültig"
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
            errorMessage.value = "Fehlgeschlagen beim Herunterladen der Frontend-Zip-Datei. Bitte versuchen Sie es später erneut."
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "Index.html konnte nicht gefunden werden. Die Generierung ist fehlgeschlagen."
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "App-Config konnte nicht gefunden werden. Die Generierung ist fehlgeschlagen."
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "Ungültige App-Konfiguration. Erzeugung fehlgeschlagen."
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "Ungültige App-Konfiguration. Erzeugung fehlgeschlagen."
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
            errorMessage.value = "Die Downloadzeit ist abgelaufen. Bitte aktualisieren Sie die Seite und versuchen Sie es erneut."
            return
        }
        errorMessage.value = "Generierung fehlgeschlagen. Bitte aktualisieren Sie die Seite und versuchen Sie es erneut."
    } finally {
        window.clearTimeout(timeoutId)
        generating.value = false
    }
}
</script>

1. Klicken Sie auf `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![Seiten erstellen](/ui_install/worker_home.png)

2. Wählen Sie `Pages` aus und wählen Sie `Use direct upload`.

    ![Seiten](/ui_install/pages.png)

3. Geben Sie die Adresse des ausgeführten Arbeiters ein. Sie muss die Root-URL der Backend-API sein, mit `https://` beginnen und kein Ende `/` enthalten. Klicken Sie auf „Generieren“ – wenn erfolgreich, wird ein Download-Knopf angezeigt. Sie erhalten ein ZIP-Paket.
    - Der Arbeitsbereich hier ist der Backend-API-Bereich. Wenn ich beispielsweise auf `https://temp-email-api.awsl.uk` ausgeliefert habe, dann fülle man `https://temp-email-api.awsl.uk` ein.
    - Wenn Ihr Domain-Endpunkt `https://temp-email-api.xxx.workers.dev` ist, dann füllen Sie `https://temp-email-api.xxx.workers.dev` aus.
    - Geben Sie Ihre Frontend-`Pages`-Domäne nicht ein und fügen Sie keine Pfade wie `/admin` oder `/api` hinzu, da sonst Frontend-Anfragen die falsche Adresse erreichen und Sie möglicherweise `Cannot read properties of undefined (reading 'map')` oder `405 Method Not Allowed` sehen.
    - Bevor Sie es ausfüllen, öffnen Sie `https://your-worker-domain/open_api/settings` im Browser und stellen sicher, dass es JSON zurückgibt. Wenn es HTML, 404, 405 oder eine Cloudflare-Challenge-Seite gibt, korrigieren Sie zuerst die Worker-Bindung, Variablen oder die Sicherheitsrichtlinien.

    > [!warning] Hinweis
    > Der Domainname `worker.dev` ist in China nicht zugänglich – verwenden Sie bitte einen benutzerdefinierten Domainnamen.
    >
    > Aktivieren Sie keine Sicherheitsrichtlinien wie Under Attack, Bot Fight oder Managed Challenge in der Backend-Domäne API. Frontend XHR-Anforderungen können diese Browserherausforderungen nicht abschließen, und das häufigste Symptom ist `Network Error`.

    <div :class="$style.container">
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="Eingeben Sie eine Backend-API-URL, die mit https:// beginnt."></input>
        <button :class="$style.button" :disabled="generating" @click="generate">Generieren</button>
        <a v-if="downloadUrl" :href="downloadUrl" download="frontend.zip">{{ tip }}</a>
    </div>
    <p :class="$style.hint">Beispiel: `https://temp-email-api.example.com`. Geben Sie den Domänen des Frontend-Pages nicht ein und fügen Sie kein Ende mit `/` hinzu.</p>
    <p v-if="errorMessage" :class="$style.error">{{ errorMessage }}</p>

    > [!NOTE]
    > Sie können es auch manuell deployen. Laden Sie das ZIP-Archiv hier herunter: [frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/frontend.zip)
    >
    > Extrahieren Sie die Archive und bearbeiten Sie `app-config` in `index.html`. Wenn fertig ist, komprimieren Sie alle Dateien erneut und übertragen Sie die Archive. Geben Sie den äußeren Ordner nicht in die Archive ein.
    >
    > Wenn Sie beim ersten Mal die falsche Adresse eingegeben haben und nach der Neuerstellung noch Fehler auftreten, testen Sie in einer incognito-Fensterversion oder löschen Sie den Browser-Cache, damit der Browser auf die alten Frontend-Assets verzichtet.

    ```html
    <script id="app-config" type="application/json">
    {
      "API_BASE": "https://temp-email-api.example.com",
      "DEFAULT_LANG": "en"
    }
    </script>
    ```

    `API_BASE` ist die Backend-API-Root-URL ohne Endung `/`; `DEFAULT_LANG` unterstützt `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Sie können auch `CF_WEB_ANALY_TOKEN`, `IS_TELEGRAM`, `GOOGLE_AD_CLIENT` und `GOOGLE_AD_SLOT` setzen; siehe [Frontend-Variablen](/de/guide/frontend-vars) für deren Zweck und Werte. Die in `app-config` vorhandenen Felder überschreiben die entsprechenden Einstellungen, die in JavaScript integriert sind, während die weggelassenen Felder ihre bestehenden Einstellungen beibehalten.

4. Wählen Sie `Pages`, klicken Sie auf `Create Pages`, ändern Sie den Namen und laden Sie das heruntergeladene ZIP-Paket hoch.

    > [!NOTE] SPA
    > Für Pfade wie `/admin` liefert Pages die `index.html` aus dem Stammverzeichnis, wenn keine passende statische Datei oder eigene 404-Seite existiert. Eine `404.html` im Stammverzeichnis deaktiviert dieses Verhalten. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

    Klicken Sie dann auf `Deploy`.

    ![pages1](/ui_install/pages-1.png)

5. Öffnen Sie die gerade deployierte `Pages`, klicken Sie auf `Custom Domain`. Hier können Sie Ihr eigenes Domainnamen hinzufügen oder den automatisch generierten `*.pages.dev`-Domain verwenden. Wenn Sie das Domain öffnen können, ist die Deployment erfolgreich.

    ![Pages-Domain](/ui_install/pages-domain.png)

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
