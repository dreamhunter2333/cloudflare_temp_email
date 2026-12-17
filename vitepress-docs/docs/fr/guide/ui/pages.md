# Frontend Cloudflare Pages {#cloudflare-pages-frontend}

Vous pouvez aussi essayer [l’interface Miuix à trois volets](../miuix_frontend) créée par la communauté.

<script setup>
import { ref } from 'vue'
import JSZip from 'jszip';

const domain = ref("")
const downloadUrl = ref("")
const tip = ref("Télécharger")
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
        return "Saisissez l’URL HTTPS de l’API du Worker."
    }
    if (/\s/.test(normalizedValue)) {
        return "L’URL de l’API ne doit pas contenir d’espaces."
    }
    if (!normalizedValue.startsWith("https://")) {
        return "L’URL de l’API doit commencer par https://."
    }
    if (normalizedValue.endsWith("/")) {
        return "Ne terminez pas l’URL de l’API par /."
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "L’URL de l’API doit commencer par https://."
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "Saisissez l’origine HTTPS de l’API, sans identifiants, chemin, paramètres ni fragment."
        }
    } catch {
        return "Le format de l’URL de l’API est invalide."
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
            errorMessage.value = "Impossible de télécharger le fichier ZIP du frontend. Réessayez plus tard."
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "Fichier index.html introuvable. La génération a échoué."
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "Configuration app-config introuvable. La génération a échoué."
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "Configuration app-config invalide. La génération a échoué."
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "Configuration app-config invalide. La génération a échoué."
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
            errorMessage.value = "Le téléchargement a expiré. Actualisez la page et réessayez."
            return
        }
        errorMessage.value = "La génération a échoué. Actualisez la page et réessayez."
    } finally {
        window.clearTimeout(timeoutId)
        generating.value = false
    }
}
</script>

1. Cliquez sur `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![créer des pages](/ui_install/worker_home.png)

2. Sélectionnez `Pages` , choisissez `Use direct upload`

    ![page](/ui_install/pages.png)

3. Saisissez l'adresse du travailleur déployé. Il doit être l'URL racine du moteur API, commencer avec `https://` , et ne doit pas inclure un `/` trawing . Cliquez sur générer, et si succès, un bouton de téléchargement apparaîtra . Vous obtiendrez un paquet zip.
    - Le domaine worker ici est le domaine backend API. Par exemple, si j'ai déployé à `https://temp-email-api.awsl.uk` , alors remplissez `https://temp-email-api.awsl.uk`
    - Si votre domaine est `https://temp-email-api.xxx.workers.dev` , alors remplissez `https://temp-email-api.xxx.workers.dev`
    - N'entrez pas dans votre frontend `Pages` domaine, et n'incluent pas les chemins comme `/admin` ou `/api`. Sinon les requêtes frontend frapperont la mauvaise adresse et vous pouvez voir `Cannot read properties of undefined (reading 'map')` ou `405 Method Not Allowed`
    - Avant de le remplir, ouvrir `https://your-worker-domain/open_api/settings` dans le navigateur et confirmer qu'il retourne JSON. Si elle revient HTML, 404, 405, ou Cloudflare page de défi, fixer la Worker d'abord, les variables ou la politique de sécurité

    > [! Avertissement] Remarque
    > Le domaine `worker.dev` n'est pas accessible en Chine, veuillez utiliser un domaine personnalisé.
    >
    > Ne pas activer les politiques de sécurité comme Under Attack, Bot Fight ou Managed Challenge sur le domaine API backend. Les requêtes Frontend XHR ne peuvent pas compléter ces défis du navigateur, et le symptôme commun est `Network Error` .

    <div :class="$style.container">
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="Saisissez l’URL de l’API du Worker, en commençant par https://"></input>
        <button :class="$style.button" :disabled="generating" @click="generate"> Générer </button>
        <a v-if="downloadUrl" :href="downloadUrl" download="frontend.zip">{{ tip }}</a>
    </div>
    <p :class="$style.hint"> Exemple : `https://temp-email-api.example.com` . Ne saisissez pas le domaine Pages frontend et n'ajoutez pas de trace `/` . </p>
    <p v-if="errorMessage" :class="$style.error">{{ errorMessage }}</p>

    > [!NOTE]
    > Vous pouvez également déployer manuellement. Téléchargez le zip à partir d'ici: [Frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/frontend.zip)
    >
    > Extraire l'archive et éditer `app-config` dans `index.html` . Une fois terminé, compresser à nouveau tous les fichiers et télécharger l'archive. N'incluez pas le répertoire externe dans l'archive.
    >
    > Si vous avez entré la mauvaise adresse la première fois et que vous voyez toujours des erreurs après le redéploiement, testez dans une fenêtre incognito ou videz le cache du navigateur afin que le navigateur cesse d'utiliser les anciens actifs frontend.

    ```html
    <script id="app-config" type="application/json">
    {
      "API_BASE": "https://temp-email-api.example.com",
      "DEFAULT_LANG": "en"
    }
    </script>
    ```

    `API_BASE` est le moteur API URL racine sans traînage `/`; `DEFAULT_LANG` soutiens `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Vous pouvez également définir `CF_WEB_ANALY_TOKEN`, `IS_TELEGRAM`, `GOOGLE_AD_CLIENT`et `GOOGLE_AD_SLOT`; voir [Variables frontales](/fr/guide/frontend-vars) pour leur but et leurs valeurs. `app-config` remplacer les paramètres correspondants intégrés dans JavaScript, tandis que les champs omis conservent leurs paramètres existants.

4. Sélectionnez `Pages` , cliquez sur `Create Pages` , modifiez le nom, téléchargez le paquet zip téléchargé

    > [!NOTE] ESP
    > Pages sert la racine `index.html` pour les itinéraires non appariés tels que: `/admin` lorsqu'il n'y a pas d'actif ou de page personnalisée 404. `404.html` Désactive ce recul. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

    Puis cliquez sur `Deploy`

    ![page 1](/ui_install/pages-1.png)

5. Ouvrez le `Pages` que vous venez de déployer, cliquez sur `Custom Domain` . Ici vous pouvez ajouter votre propre domaine, ou vous pouvez utiliser le domaine `*.pages.dev` généré automatiquement. Si vous pouvez ouvrir le domaine, le déploiement est réussi.

    ![domaine pages](/ui_install/pages-domain.png)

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
