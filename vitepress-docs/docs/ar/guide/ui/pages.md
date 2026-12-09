# Cloudflare Pages Frontend {#cloudflare-pages-frontend}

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
        return "Please enter a backend API URL starting with https://"
    }
    if (/\s/.test(normalizedValue)) {
        return "The backend API URL must not contain whitespace characters"
    }
    if (!normalizedValue.startsWith("https://")) {
        return "The backend API URL must start with https://"
    }
    if (normalizedValue.endsWith("/")) {
        return "Do not add a trailing / to the backend API URL"
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "The backend API URL must start with https://"
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "Enter the HTTPS API origin without a username, password, path, query or fragment."
        }
    } catch {
        return "The backend API URL format is invalid"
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
            errorMessage.value = "Failed to download the frontend zip file. Please try again later"
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "Could not find index.html. Generation failed"
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "Could not find app-config. Generation failed"
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "Invalid app-config. Generation failed"
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "Invalid app-config. Generation failed"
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
            errorMessage.value = "Download timed out. Please refresh the page and try again"
            return
        }
        errorMessage.value = "Generation failed. Please refresh the page and try again"
    } finally {
        window.clearTimeout(timeoutId)
        generating.value = false
    }
}
</script>

1. Click `Compute (Workers)` - ⁇  `Workers & Pages` - ⁇  `Create`

    ![إنشاء صفحات](/ui_install/worker_home.png)

2. Select `Pages`, choose `Use direct upload`

    ![صفحات](/ui_install/pages.png)

3. أدخل عنوان العمال الموزعين يجب أن يكون خلفي API (جذر (يورل `https://`ولا يجب أن يتضمن أثراً `/`إن نجحت، سيظهر زر تحميل، ستحصلين على حزمة سحاب.
    - مجال العمال هنا هو المساندة API على سبيل المثال، إذا كنت منتشراً في `https://temp-email-api.awsl.uk`ثم ملئ `https://temp-email-api.awsl.uk`
    - إذا كان مجالك هو `https://temp-email-api.xxx.workers.dev`، ثم ملئ في `https://temp-email-api.xxx.workers.dev`
    - لا تدخلي في المقدمة `Pages` المجال، ولا تشمل مسارات مثل `/admin` أو `/api`وإلا فإن الطلبات المقدمة ستضرب العنوان الخطأ وربما ترى `Cannot read properties of undefined (reading 'map')` أو `405 Method Not Allowed`
    - قبل ملئه، مفتوح `https://your-worker-domain/open_api/settings` في المسبح وتأكد من عودتها JSONإذا عاد HTML404، 405، أو Cloudflare صفحة التحدي، إصلاح Worker سياسة ملزمة أو متغيرة أو أمنية أولا

    > [تحذير] ملاحظة
    > The `worker.dev` domain is not accessible in China, please use a custom domain.
    >
    > ولا يمكن للسياسات الأمنية مثل &quot; تحت الهجوم &quot; أو &quot; قتال &quot; أو &quot; تحدي مادي &quot; على خلفية &quot; API &quot; ، ولا يمكن للطلبات المقدمة من مكتب الممثل السامي لحقوق الإنسان أن تكمل تلك التحديات، والأعراض المشتركة هي `Network Error`.

    <div :class="$style.container">
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="Enter a backend API URL starting with https://"></input>
        <button :class="$style.button" :disabled="generating" @click="generate"> Generate </button>
        <a v-if="downloadUrl" :href="downloadUrl" download="frontend.zip">{{ tip }}</a>
    </div>
    <p :class="$style.hint">مثال: `https://temp-email-api.example.com`لا تدخلي نطاق الصفحات الأمامية ولا تضيفي أثراً `/`.</p>
    <p v-if="errorMessage" :class="$style.error">{{ errorMessage }}</p>

    > [!NOTE]
    > يمكنك أيضاً أن توزع يدوياً، وتحمّل الزبدة من هنا: [مقدمات](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/frontend.zip)
    >
    > اسحبوا المحفوظات وحرروا `app-config` في `index.html`، وعند الانتهاء من ذلك، اضغطوا على جميع الملفات مرة أخرى وحملوا المحفوظات، ولا تدرجوا الدليل الخارجي في المحفوظات.
    >
    > إذا دخلت العنوان الخطأ في المرة الأولى ولا تزال ترى أخطاء بعد إعادة نشرها، اختبار في نافذة غير مثبتة أو مخبأ واضح حتى يتوقف الأخوة عن استخدام أصول الجبهة القديمة.

    ```html
    <script id="app-config" type="application/json">
    {
      "API_BASE": "https://temp-email-api.example.com",
      "DEFAULT_LANG": "en"
    }
    </script>
    ```

    `API_BASE` هو الخلفية API الجذر الثورى بدون أثر `/`; `DEFAULT_LANG` الدعم `zh`, `en`, `es`, `pt-BR`, `ja`, `de`و `ar`يمكنك أيضاً أن تجهز `CF_WEB_ANALY_TOKEN`, `IS_TELEGRAM`, `GOOGLE_AD_CLIENT`و `GOOGLE_AD_SLOT`انظر [الخصومات](/ar/guide/frontend-vars) لأغراضها وقيمها. `app-config` تخطي البيئات المقابلة التي بنيت في جافاسكريبت، في حين أن الحقول المنبعثة تحتفظ بأماكنها الحالية.

4. Select `Pages`, read `Create Pages`, modify the name, upload the downloaded zip package

    > [!NOTE] SPA
    > الصفحات تخدم الجذر `index.html` للطرق غير المطابقة مثل `/admin` عندما لا توجد أصول مطابقة أو عرف 404 صفحة `404.html` يُعيق ذلك التراجع. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

    ثم نقر `Deploy`

    ![الصفحات 1](/ui_install/pages-1.png)

5. افتح الباب `Pages` أنت فقط منتشرة، نقر `Custom Domain`هنا يمكنك أن تضيف مجالك الخاص أو يمكنك استخدام التوليد الآلي `*.pages.dev` إن أمكنك فتح المجال، فالنشر ناجح.

    ![نطاق الصفحات](/ui_install/pages-domain.png)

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
