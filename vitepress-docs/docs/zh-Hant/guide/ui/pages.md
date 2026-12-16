# Cloudflare Pages 前端

你也可以試試社群開發的 [Miuix 三欄前端](../miuix_frontend)。

<script setup>
import { ref } from 'vue'
import JSZip from 'jszip';

const domain = ref("")
const downloadUrl = ref("")
const tip = ref("下載")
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
        return "請輸入以 https:// 開頭的後端 API 網址"
    }
    if (/\s/.test(normalizedValue)) {
        return "後端 API 網址不可包含空白字元"
    }
    if (!normalizedValue.startsWith("https://")) {
        return "後端 API 網址必須以 https:// 開頭"
    }
    if (normalizedValue.endsWith("/")) {
        return "後端 API 網址結尾不可加上 /"
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "後端 API 網址必須以 https:// 開頭"
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "請輸入不含使用者名稱、密碼、路徑、查詢參數或片段的 HTTPS API 網址。"
        }
    } catch {
        return "後端 API 網址格式不正確"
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
            errorMessage.value = "無法下載前端壓縮檔，請稍後再試。"
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "找不到 index.html，無法產生壓縮檔。"
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "找不到 app-config，無法產生壓縮檔。"
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "app-config 格式錯誤，無法產生壓縮檔。"
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "app-config 格式錯誤，無法產生壓縮檔。"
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
            errorMessage.value = "下載逾時，請重新整理頁面後再試。"
            return
        }
        errorMessage.value = "無法產生壓縮檔，請重新整理頁面後再試。"
    } finally {
        window.clearTimeout(timeoutId)
        generating.value = false
    }
}
</script>

1. 點選 `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![create pages](/ui_install/worker_home.png)

2. 選擇 `Pages`，選擇 `Use direct upload`

    ![pages](/ui_install/pages.png)

3. 輸入部署的 worker 地址，必須填寫後端 API 根地址，並且以 `https://` 開頭，地址不要帶 `/`，點選生成，成功會出現下載按鈕，你會得到一個 zip 包
    - 此處 worker 域名為後端 api 的域名，比如我部署在 `https://temp-email-api.awsl.uk`，則填寫 `https://temp-email-api.awsl.uk`
    - 如果你的域名是 `https://temp-email-api.xxx.workers.dev`，則填寫 `https://temp-email-api.xxx.workers.dev`
    - 不要填寫前端 `Pages` 自己的域名，也不要帶 `/admin`、`/api` 等路徑，否則前端請求會打到錯誤地址，可能出現 `Cannot read properties of undefined (reading 'map')` 或 `405 Method Not Allowed`
    - 填寫前請先在瀏覽器開啟 `https://你的worker域名/open_api/settings`，確認返回 JSON；如果返回 HTML、404、405 或 Cloudflare 挑戰頁，請先修復 Worker 繫結、變數或安全策略

    > [!warning] 注意
    > `worker.dev` 域名在中國無法訪問，請自定義域名
    >
    > 不要給後端 API 域名開啟 Under Attack、Bot Fight、Managed Challenge 等會返回瀏覽器挑戰頁的安全策略。前端 XHR 請求無法完成這些挑戰，常見表現是 `Network Error`。

    <div :class="$style.container">
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="請輸入以 https:// 開頭的後端 API 網址"></input>
        <button :class="$style.button" :disabled="generating" @click="generate">產生</button>
        <a v-if="downloadUrl" :href="downloadUrl" download="frontend.zip">{{ tip }}</a>
    </div>
    <p :class="$style.hint">示例：`https://temp-email-api.example.com`，不要填寫前端 Pages 域名，也不要帶結尾 `/`。</p>
    <p v-if="errorMessage" :class="$style.error">{{ errorMessage }}</p>

    > [!NOTE]
    > 你也可以手動部署，從這裡下載 zip, [frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/frontend.zip)
    >
    > 解壓後編輯 `index.html` 中的 `app-config`，完成後重新壓縮全部檔案並上傳。不要把外層目錄一起壓縮。
    >
    > 如果第一次填錯後重新部署仍然報錯，請用無痕視窗測試或清理瀏覽器快取，避免瀏覽器繼續使用舊的前端資源。

    ```html
    <script id="app-config" type="application/json">
    {
      "API_BASE": "https://temp-email-api.example.com",
      "DEFAULT_LANG": "en"
    }
    </script>
    ```

    `API_BASE` 是後端 API 根地址，不要帶結尾 `/`；`DEFAULT_LANG` 支援 `zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`。還可以設定 `CF_WEB_ANALY_TOKEN`、`IS_TELEGRAM`、`GOOGLE_AD_CLIENT`、`GOOGLE_AD_SLOT`，用途和取值請檢視 [前端變數說明](/zh-Hant/guide/frontend-vars)。`app-config` 中存在的欄位會覆蓋構建進 JS 的對應配置，未填寫的欄位繼續使用原配置。

4. 選擇 `Pages`，點選 `Create Pages`, 修改名稱，上傳下載的 zip 包

    > [!NOTE] SPA
    > 當請求路徑（例如 `/admin`）沒有匹配的靜態資源或自定義 404 頁面時，Pages 會回退到根目錄的 `index.html`。根目錄存在 `404.html` 時不會回退。 [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

    然後點選 `Deploy`

    ![pages1](/ui_install/pages-1.png)

5. 開啟 剛剛部署的 `Pages`，點選 `Custom Domain`  這裡可以新增自己的域名，你也可以使用自動生成的 `*.pages.dev` 的域名。能開啟域名說明部署成功。

    ![pages domain](/ui_install/pages-domain.png)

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
