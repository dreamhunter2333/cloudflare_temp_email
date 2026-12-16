# Cloudflare Pages Frontend {#cloudflare-pages-frontend}

يمكنك أيضًا تجربة [واجهة Miuix ذات اللوحات الثلاث](../miuix_frontend) التي طوّرها المجتمع.

<script setup>
import { ref } from 'vue'
import JSZip from 'jszip';

const domain = ref("")
const downloadUrl = ref("")
const tip = ref("تنزيل")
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
        return "أدخل عنوان API للخادم الخلفي يبدأ بـ https://"
    }
    if (/\s/.test(normalizedValue)) {
        return "يجب ألا يحتوي عنوان API على مسافات"
    }
    if (!normalizedValue.startsWith("https://")) {
        return "يجب أن يبدأ عنوان API بـ https://"
    }
    if (normalizedValue.endsWith("/")) {
        return "لا تضف الشرطة المائلة / في نهاية عنوان API"
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "يجب أن يبدأ عنوان API بـ https://"
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "أدخل عنوان HTTPS الأساسي دون اسم مستخدم أو كلمة مرور أو مسار أو استعلام أو جزء رابط."
        }
    } catch {
        return "صيغة عنوان API غير صالحة"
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
            errorMessage.value = "تعذر تنزيل حزمة الواجهة الأمامية. حاول مرة أخرى لاحقًا."
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "تعذر العثور على index.html. لم تُنشأ الحزمة."
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "تعذر العثور على app-config. لم تُنشأ الحزمة."
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "إعداد app-config غير صالح. لم تُنشأ الحزمة."
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "إعداد app-config غير صالح. لم تُنشأ الحزمة."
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
            errorMessage.value = "انتهت مهلة التنزيل. حدّث الصفحة وأعد المحاولة."
            return
        }
        errorMessage.value = "تعذر إنشاء الحزمة. حدّث الصفحة وأعد المحاولة."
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
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="أدخل عنوان API يبدأ بـ https://"></input>
        <button :class="$style.button" :disabled="generating" @click="generate">إنشاء</button>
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

    `API_BASE` هو عنوان API الجذري للخادم الخلفي دون `/` في النهاية. يدعم `DEFAULT_LANG`: `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. يمكنك أيضًا ضبط `CF_WEB_ANALY_TOKEN` و`IS_TELEGRAM` و`GOOGLE_AD_CLIENT` و`GOOGLE_AD_SLOT`. انظر [متغيرات الواجهة الأمامية](/ar/guide/frontend-vars). تتقدم الحقول الموجودة في `app-config` على القيم المدمجة في JavaScript، وتبقى القيم الأصلية للحقول الغائبة.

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
