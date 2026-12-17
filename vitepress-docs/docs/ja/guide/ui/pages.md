# Cloudflare Pages フロントエンド {#cloudflare-pages-frontend}

コミュニティが開発した [Miuix の 3 ペイン式フロントエンド](../miuix_frontend)もお試しください。

<script setup>
import { ref } from 'vue'
import JSZip from 'jszip';

const domain = ref("")
const downloadUrl = ref("")
const tip = ref("ダウンロード")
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
        return "https://で始まるバックエンドAPI URLを入力してください。"
    }
    if (/\s/.test(normalizedValue)) {
        return "バックエンドAPI URLには空白文字を含めてはなりません"
    }
    if (!normalizedValue.startsWith("https://")) {
        return "バックエンドAPIのURLはhttps://で始まらなければなりません。"
    }
    if (normalizedValue.endsWith("/")) {
        return "バックエンドAPI URLの末尾に/を追加しないでください"
    }
    try {
        const url = new URL(normalizedValue)
        if (url.protocol !== "https:") {
            return "バックエンドAPIのURLはhttps://で始まらなければなりません。"
        }
        if (url.pathname !== "/" || url.username || url.password || /[?#]/.test(normalizedValue)) {
            return "ユーザー名、パスワード、パス、クエリー、フラグメントを含まない HTTPS API URL を入力します。"
        }
    } catch {
        return "バックエンドAPIのURL形式が有効ではありません"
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
            errorMessage.value = "フロントエンドのzipファイルのダウンロードに失敗しました。後で再試行してください。"
            return
        }
        const arrayBuffer = await response.arrayBuffer();
        var zip = new JSZip();
        await zip.loadAsync(arrayBuffer);
        const indexEntry = zip.file("index.html");
        if (!indexEntry) {
            errorMessage.value = "index.htmlが見つかりません。生成が失敗しました。"
            return
        }
        const content = await indexEntry.async("string");
        const configPattern = /(<script id="app-config" type="application\/json">)([\s\S]*?)(<\/script>)/;
        const configMatch = content.match(configPattern);
        if (!configMatch) {
            errorMessage.value = "app-configが見つかりません。生成が失敗しました。"
            return
        }
        let appConfig = {};
        try {
            appConfig = JSON.parse(configMatch[2]);
        } catch {
            errorMessage.value = "有効でないアプリケーション設定。生成に失敗しました。"
            return
        }
        if (!appConfig || typeof appConfig !== "object" || Array.isArray(appConfig)) {
            errorMessage.value = "有効でないアプリケーション設定。生成に失敗しました。"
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
            errorMessage.value = "ダウンロードがタイムアウトしました。ページを更新して再試行してください。"
            return
        }
        errorMessage.value = "生成に失敗しました。ページを更新して再試行してください。"
    } finally {
        window.clearTimeout(timeoutId)
        generating.value = false
    }
}
</script>

1. `Compute (Workers)` -> `Workers & Pages` -> `Create`をクリック

    ![ページの作成](/ui_install/worker_home.png)

2. `Pages`を選択し、`Use direct upload`を選択する

    ![pages](/ui_install/pages.png)

3. デプロイされたワーカーアドレスを入力してください。これはバックエンドAPIのルートURLで、`https://`で始まり、末尾に`/`が付かない必要があります。「生成」をクリックすると、成功した場合にダウンロードボタンが表示されます。zipパッケージが得られます。
    - ここでのWorkerドメインはバックエンドAPIドメインです。例えば、`https://temp-email-api.awsl.uk`でデプロイした場合は、`https://temp-email-api.awsl.uk`と入力してください。
    - ドメインが `https://temp-email-api.xxx.workers.dev` の場合は、`https://temp-email-api.xxx.workers.dev` と入力してください。
    - フロントエンドの`Pages`ドメインにアクセスしないこと、および`/admin`や`/api`のようなパスを含めないこと。そうしないとフロントエンドのリクエストが間違ったアドレスに到達し、`Cannot read properties of undefined (reading 'map')`や`405 Method Not Allowed`が表示される可能性があります。
    - 入力する前に、ブラウザで `https://your-worker-domain/open_api/settings` を開き、JSONが返されることを確認します。HTML、404、405、またはCloudflareのチャレンジページが表示される場合は、まずWorkerのバインディング、変数、またはセキュリティポリシーを修正してください。

    > [!warning] 注意
    > `worker.dev`ドメインは中国ではアクセスできません。カスタムドメインを使用してください。
    >
    > バックエンドAPIドメインでUnder Attack、Bot Fight、またはManaged Challengeなどのセキュリティポリシーを有効にしないでください。フロントエンドのXHRリクエストはこれらのブラウザの挑戦を完了できず、一般的な症状は`Network Error`です。

    <div :class="$style.container">
        <input :class="$style.input" type="text" v-model="domain" @input="resetDownloadUrl" :disabled="generating" placeholder="https://で始まるバックエンドAPI URLを入力します。"></input>
        <button :class="$style.button" :disabled="generating" @click="generate">生成する</button>
        <a v-if="downloadUrl" :href="downloadUrl" download="frontend.zip">{{ tip }}</a>
    </div>
    <p :class="$style.hint">例: `https://temp-email-api.example.com`。フロントエンドのPagesドメインは入れず、末尾に`/`を付けないでください。</p>
    <p v-if="errorMessage" :class="$style.error">{{ errorMessage }}</p>

    > [!NOTE]
    > 手動でデプロイすることも可能です。ここからzipファイルをダウンロードしてください: [frontend.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/frontend.zip)
    >
    > アーカイブを抽出し、`index.html`内の`app-config`を編集します。作業が完了したら、すべてのファイルを再圧縮し、アーカイブをアップロードします。外側のディレクトリはアーカイブに含めないでください。
    >
    > 初回に間違ったアドレスを入力し、再デプロイ後もエラーが表示される場合は、匿名モードのウィンドウでテストするか、ブラウザのキャッシュをクリアして、古いフロントエンドアセットの使用を止めましょう。

    ```html
    <script id="app-config" type="application/json">
    {
      "API_BASE": "https://temp-email-api.example.com",
      "DEFAULT_LANG": "en"
    }
    </script>
    ```

    `API_BASE`は末尾に`/`が付かないバックエンドAPIのルートURLです。`DEFAULT_LANG`は`zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it`をサポートします。 `CF_WEB_ANALY_TOKEN`、`IS_TELEGRAM`、`GOOGLE_AD_CLIENT`、`GOOGLE_AD_SLOT`も設定できます。その目的と値については[Frontend Variables](/ja/guide/frontend-vars)を参照してください。 `app-config`に存在するフィールドは、JavaScriptに組み込まれている対応する設定を上書きします。一方、省略されたフィールドは既存の設定を維持します。

4. `Pages`を選択し、`Create Pages`をクリックして名前を変更し、ダウンロードしたzipパッケージをアップロードする

    > [!NOTE] SPA
    > `/admin` など、対応する静的ファイルやカスタム 404 ページがないパスには、Pages がルートの `index.html` を返します。ルートに `404.html` があるとこのフォールバックは無効になります。 [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

    次に `Deploy` をクリックします。

    ![pages1](/ui_install/pages-1.png)

5. 先ほどデプロイした`Pages`を開き、`Custom Domain`をクリックします。ここで自分のドメインを追加するか、自動生成された`*.pages.dev`ドメインを使用できます。ドメインが開ければ、デプロイが成功したことになります。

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
