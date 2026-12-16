# Frontend no Cloudflare Pages {#cloudflare-pages-frontend}

Você também pode experimentar a [interface de três painéis do Miuix](../miuix_frontend) criada pela comunidade.

<script setup>
import { ref } from 'vue'
import JSZip from 'jszip';

const domain = ref("")
const downloadUrl = ref("")
const tip = ref("Baixar")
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
        return "Por favor, insira um URL de API de back-end começando com https://"
    }
    if (/\s/.test(normalizedValue)) {
        return "O URL da API de back-end não deve conter caracteres de espaço em branco"
    }
    if (!normalizedValue.startsWith("https://")) {
        return "O URL da API de back-end deve começar com https://"
    }
    if (normalizedValue.endsWith("/")) {
        return "Não adicione um / no final da URL da API de backend"
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "O URL da API de back-end deve começar com https://"
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "Informe a origem HTTPS da API sem nome de usuário, senha, caminho, parâmetros ou fragmento."
        }
    } catch {
        return "O formato da URL da API de back-end é inválido"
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
            errorMessage.value = "Falhou na download do arquivo zip do frontend. Por favor, tente novamente mais tarde."
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "Não foi possível encontrar o index.html. A geração falhou."
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "Não foi possível encontrar o app-config. A geração falhou."
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "Configuração de aplicativo inválida. A geração falhou."
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "Configuração de aplicativo inválida. A geração falhou."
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
            errorMessage.value = "A download expirou. Por favor, atualize a página e tente novamente."
            return
        }
        errorMessage.value = "A geração falhou. Por favor, atualize a página e tente novamente."
    } finally {
        window.clearTimeout(timeoutId)
        generating.value = false
    }
}
</script>

1. Clique em `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![criar páginas](/ui_install/worker_home.png)

2. Selecione `Pages`, escolha `Use direct upload`

    ![páginas](/ui_install/pages.png)

3. Insira o endereço do worker implantado. Deve ser a URL raiz da API de back-end, começando com `https://`, e não deve conter um `/` no final. Clique em "gerar" e, se for bem-sucedido, um botão de download aparecerá. Você receberá um pacote zip.
    - O domínio do worker aqui é o domínio da API de back-end. Por exemplo, se eu implementar no `https://temp-email-api.awsl.uk`, então preencha `https://temp-email-api.awsl.uk`.
    - Se o seu domínio for `https://temp-email-api.xxx.workers.dev`, então preencha `https://temp-email-api.xxx.workers.dev`
    - Não insira o domínio `Pages` do frontend, e não inclua caminhos como `/admin` ou `/api`. Caso contrário, as solicitações do frontend atingirão o endereço errado e você poderá ver `Cannot read properties of undefined (reading 'map')` ou `405 Method Not Allowed`.
    - Antes de preencher, abra `https://your-worker-domain/open_api/settings` no navegador e confirme que retorna JSON. Se retornar HTML, 404, 405 ou uma página de desafio da Cloudflare, resolva primeiro o binding do Worker, as variáveis ou a política de segurança.

    > [!warning] Nota
    > O domínio `worker.dev` não é acessível na China; por favor, use um domínio personalizado.
    >
    > Não ative políticas de segurança como Under Attack, Bot Fight ou Managed Challenge no domínio da API de back-end. As solicitações XHR do frontend não conseguem resolver esses desafios do navegador, e o sintoma comum é `Network Error`.

    <div :class="$style.container">
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="Insira um URL de API de back-end começando com https://"></input>
        <button :class="$style.button" :disabled="generating" @click="generate">Gerar</button>
        <a v-if="downloadUrl" :href="downloadUrl" download="frontend.zip">{{ tip }}</a>
    </div>
    <p :class="$style.hint">Exemplo: `https://temp-email-api.example.com`, não entre no domínio de página principal e não adicione um `/`.</p>
    <p v-if="errorMessage" :class="$style.error">{{ errorMessage }}</p>

    > [!NOTE]
    > Você também pode implantar manualmente. Baixe o zip aqui: [frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/frontend.zip)
    >
    > Extraia o arquivo compactado e edite o `app-config` em `index.html`. Quando terminar, comprima todos os arquivos novamente e faça o upload do arquivo compactado. Não inclua o diretório externo no arquivo compactado.
    >
    > Se você inseriu o endereço errado na primeira vez e ainda verifica erros após reinstalar, teste em uma janela incógnito ou limpe a cache do navegador para que o navegador pare de usar os ativos do frontend antigo.

    ```html
    <script id="app-config" type="application/json">
    {
      "API_BASE": "https://temp-email-api.example.com",
      "DEFAULT_LANG": "en"
    }
    </script>
    ```

    `API_BASE` é a URL raiz da API de back-end sem o `/` no final; `DEFAULT_LANG` suporta `zh`, `zh-Hant`, `en`, `es`, `pt-BR`, `ja`, `de`, `ar`, `fr`, `ru`, `it`. Você também pode definir `CF_WEB_ANALY_TOKEN`, `IS_TELEGRAM`, `GOOGLE_AD_CLIENT` e `GOOGLE_AD_SLOT`; consulte [Variáveis Frontend](/pt-BR/guide/frontend-vars) para seu propósito e valores. Os campos presentes em `app-config` substituem as configurações correspondentes incorporadas no JavaScript, enquanto os campos omitidos mantêm suas configurações existentes.

4. Selecione `Pages`, clique em `Create Pages`, altere o nome e faça o upload do pacote zip baixado

    > [!NOTE] SPA
    > O Pages serve o `index.html` da raiz para rotas como `/admin` quando não encontra um arquivo estático ou uma página 404 correspondente. Um `404.html` na raiz desativa esse comportamento. [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

    Em seguida, clique em `Deploy`

    ![pages1](/ui_install/pages-1.png)

5. Abra o `Pages` que você acabou de implantar e clique em `Custom Domain`. Aqui você pode adicionar seu próprio domínio ou usar o domínio `*.pages.dev` gerado automaticamente. Se você conseguir abrir o domínio, a implantação foi bem-sucedida.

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
