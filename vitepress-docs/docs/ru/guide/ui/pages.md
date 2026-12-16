# Cloudflare Pages Frontend {#cloudflare-pages-frontend}

Также можно попробовать [трёхпанельный интерфейс Miuix](../miuix_frontend), созданный сообществом.

<script setup>
import { ref } from 'vue'
import JSZip from 'jszip';

const domain = ref("")
const downloadUrl = ref("")
const tip = ref("Скачать")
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
        return "Введите HTTPS-адрес API Worker."
    }
    if (/\s/.test(normalizedValue)) {
        return "Адрес API не должен содержать пробелы."
    }
    if (!normalizedValue.startsWith("https://")) {
        return "Адрес API должен начинаться с https://."
    }
    if (normalizedValue.endsWith("/")) {
        return "Не добавляйте / в конец адреса API."
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "Адрес API должен начинаться с https://."
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "Введите источник HTTPS API без учётных данных, пути, запроса и фрагмента."
        }
    } catch {
        return "Недопустимый формат адреса API."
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
            errorMessage.value = "Не удалось скачать ZIP-архив интерфейса. Попробуйте позже."
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "Файл index.html не найден. Не удалось создать архив."
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "Конфигурация app-config не найдена. Не удалось создать архив."
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "Некорректная конфигурация app-config. Не удалось создать архив."
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "Некорректная конфигурация app-config. Не удалось создать архив."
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
            errorMessage.value = "Истекло время скачивания. Обновите страницу и попробуйте снова."
            return
        }
        errorMessage.value = "Не удалось создать архив. Обновите страницу и попробуйте снова."
    } finally {
        window.clearTimeout(timeoutId)
        generating.value = false
    }
}
</script>

1. Нажмите `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![Создавайте страницы](/ui_install/worker_home.png)

2. Выберите `Pages`, выберите `Use direct upload`

    ![страницы](/ui_install/pages.png)

3. Введите развернутый рабочий адрес. Это должен быть бэкэнд API root URL, начните с `https://`, и не должны включать в себя отслеживающий `/`. Нажмите генерировать, и в случае успеха появится кнопка загрузки. Вы получите пакет zip.
    - Домен рабочего здесь - это бэкэнд-домен API. Например, если я развернут на `https://temp-email-api.awsl.uk`, то заполните `https://temp-email-api.awsl.uk`.
    - Если ваш домен `https://temp-email-api.xxx.workers.dev`, заполните `https://temp-email-api.xxx.workers.dev`
    - Не входите в свой фронтенд `Pages` домена и не включать в себя пути, подобные `/admin` или `/api`В противном случае запросы на интерфейс попадут на неправильный адрес, и вы можете увидеть `Cannot read properties of undefined (reading 'map')` или `405 Method Not Allowed`
    - Перед тем, как заполнить его, откройте `https://your-worker-domain/open_api/settings` в браузере и подтвердить его возврат JSONЕсли он вернется HTML404, 405 или a Cloudflare Страница вызова, исправьте Worker Обязательные, переменные или политика безопасности

    > [Предупреждение] Замечание
    > Домен `worker.dev` недоступен в Китае, пожалуйста, используйте пользовательский домен.
    >
    > Не включайте политики безопасности, такие как Under Attack, Bot Fight или Managed Challenge, в бэкэнд-домен API. Запросы Frontend XHR не могут решить эти проблемы браузера, и распространенным симптомом является `Network Error`.

    <div :class="$style.container">
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="Введите URL API Worker, начиная с https://"></input>
        <button :class="$style.button" :disabled="generating" @click="generate"> генерирует </button>
        <a v-if="downloadUrl" :href="downloadUrl" download="frontend.zip">{{ tip }}</a>
    </div>
    <p :class="$style.hint"> Пример: `https://temp-email-api.example.com` .Не вводите домен Frontend Pages и не добавляйте отслеживающий `/` . </p>
    <p v-if="errorMessage" :class="$style.error">{{ errorMessage }}</p>

    > [!NOTE]
    > Вы также можете развернуть вручную. Скачать zip отсюда: [frontend-zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/frontend.zip)
    >
    > Извлеките архив и отредактируйте `app-config` в `index.html`. После завершения сжимайте все файлы снова и загружайте архив. Не включайте внешний каталог в архив.
    >
    > Если вы ввели неправильный адрес в первый раз и все еще видите ошибки после передислокации, проверьте в окне инкогнито или очистите кэш браузера, чтобы браузер перестал использовать старые интерфейсные активы.

    ```html
    <script id="app-config" type="application/json">
    {
      "API_BASE": "https://temp-email-api.example.com",
      "DEFAULT_LANG": "en"
    }
    </script>
    ```

    `API_BASE` является бэкэндом API Корневой URL без слежки `/`; `DEFAULT_LANG` поддержка `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`Вы также можете установить `CF_WEB_ANALY_TOKEN`, `IS_TELEGRAM`, `GOOGLE_AD_CLIENT`и `GOOGLE_AD_SLOT`; см. [Переменные Frontend](/ru/guide/frontend-vars) Для их целей и ценностей. `app-config` Переопределите соответствующие настройки, встроенные в JavaScript, в то время как опущенные поля сохраняют свои существующие настройки.

4. Выберите `Pages`, нажмите `Create Pages`, измените имя, загрузите загруженный пакет zip

    > [!NOTE] СПА
    > Страницы служат корню `index.html` Непревзойденные маршруты, такие как `/admin` когда нет соответствующего актива или пользовательской страницы 404. `404.html` Отключает этот запасной вариант. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

    Скачать `Deploy`

    ![Страница 1](/ui_install/pages-1.png)

5. Откройте только что развернутый `Pages`, нажмите `Custom Domain`. Здесь вы можете добавить свой собственный домен или использовать автоматически сгенерированный домен `*.pages.dev`. Если вы можете открыть домен, развертывание будет успешным.

    ![Страницы домена](/ui_install/pages-domain.png)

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
