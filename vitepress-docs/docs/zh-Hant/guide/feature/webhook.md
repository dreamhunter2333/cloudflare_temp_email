# 配置 webhook

> [!NOTE]
> 如果要使用 webhook，請先繫結 `KV` 並且 `worker` 變數配置 `ENABLE_WEBHOOK = true`
>
> 如果你想 webhook 的解析郵件能力更強，參考 [配置 worker 使用 wasm 解析郵件](./mail_parser_wasm_worker)

## Webhook URL 限制

Webhook URL 必須是公網 `http`/`https` 位址，且不能包含內嵌憑據。啟用、測試或實際發送時，localhost、私有位址、連結本機位址（包括雲端中繼資料位址）及其他特殊用途 IP 都會被拒絕。請求不跟隨重新導向：如果舊 URL 依賴跳轉，請改成最終位址。已關閉的舊 Webhook 即使 URL 被新規則攔截也可以儲存（關閉），但重新啟用前必須先修正 URL。單一 Webhook 發送失敗不會阻止同一封郵件的其他 Webhook 發送。

## 前提條件

你需要自建一個 `webhook 服务` 或者 使用 `第三方平台`，這個服務需要能夠接收 `POST` 請求，並且能夠解析 `json` 資料。

本專案使用了 [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher) 示例作為 webhook 服務。

- 可以使用 [msgpusher.com](https://msgpusher.com) 提供的服務
- 也可以自建 `message-pusher` 服務，參考 [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher)

## admin 配置全域性 webhook

![telegram](/feature/admin-mail-webhook.png)

## admin 允許郵箱使用 webhook

![telegram](/feature/admin-webhook-settings.png)

## 某個郵箱配置 webhook

![telegram](/feature/address-webhook.png)

## 郵件過濾

![Webhook 過濾規則編輯器](/feature/webhook-filter.webp)

在管理員郵件 Webhook 或郵箱 Webhook 頁面新增過濾條件。兩個 Webhook 各自判斷，不互相限制；不匹配只跳過該 Webhook，郵件仍照常儲存，不影響黑名單、轉發和 Telegram 通知。無需新增環境變數或執行資料庫遷移。

規則儲存在現有配置的 `filter` 欄位，與 `url`、`headers`、`body` 平級，不放進 Body 模板。舊配置沒有 `filter`，或值為 `null` 時，保持全部推送。視覺化編輯與 JSON 編輯使用同一結構：

```json
{
  "filter": {
    "operator": "and",
    "children": [
      { "field": "from", "operator": "regex", "value": "@example\\.com>$", "options": { "flags": "i" } },
      {
        "operator": "and",
        "children": [
          {
            "operator": "or",
            "children": [
              { "field": "subject", "operator": "contains", "value": "告警" },
              { "field": "subject", "operator": "regex", "value": "^DOWN\\b", "options": { "flags": "i" } }
            ]
          },
          {
            "operator": "not",
            "children": [{ "field": "text", "operator": "contains", "value": "维护通知" }]
          }
        ]
      }
    ]
  }
}
```

頁面的 JSON 編輯框只填寫 `filter` 內部的表示式，不需要再包一層 `filter`。

根節點和每個子項都用同一個“規則型別”下拉框，選擇匹配條件、與、或、非。與/或固定兩個子項，非固定一個；子項可以繼續巢狀。選邏輯節點後先顯示空位置，未填寫完整不能儲存；移除子項只清空位置，移除根節點則取消過濾。與/或互換保留子項，改為其他型別會重新填寫該節點。

關閉 Webhook 只儲存關閉狀態並保留已儲存的規則，原本無規則則保持無規則。切換開關不會丟失當前頁面的 JSON 或視覺化草稿；重新啟用後，可修正草稿再儲存。

### 欄位和運算子

| 欄位 | 含義 |
| --- | --- |
| `from` | 解析後的發件人，與 Body 的 `${from}` 一致，例如 `GitHub <notifications@github.com>`；可用包含匹配名稱或郵箱 |
| `to` | 實際投遞地址，不是郵件頭 To |
| `subject` | 解析後的主題 |
| `text` / `html` | 解析後的純文字 / HTML 正文；缺失時為空字串，不掃描 MIME 原文或附件內容 |
| `header.List-ID` 等 | 指定郵件頭的全部值；頭名稱不區分大小寫，可在欄位選擇框直接輸入 |

- `and` / `or` 的 `children` 必須恰好有兩個條件；`not` 必須恰好有一個。子條件可以繼續巢狀，根節點也可以直接是一條欄位匹配條件。子項不能為 `null`；需要三個以上條件時，透過巢狀組合。
- `regex` 使用原生 JavaScript `RegExp`，預設區分大小寫。`options.flags` 支援 `i`（忽略大小寫）、`m`（多行錨點）、`s`（點匹配換行）。支援 JavaScript 的前瞻、反向引用等語法，儲存時由後端編譯校驗；不執行使用者指令碼。
- 原生正則不保證線性執行時間；規則長度和節點限制不能消除回溯風險。請使用簡單規則，避免巢狀重複等高開銷模式，以免佔用 Worker CPU。
- 對同名郵件頭，任意一個值匹配即成立；外層 `not` 則要求全部不匹配。缺失郵件頭為空列表，不匹配任何值。From 條件不是發件人真實性認證，不能代替 SPF/DKIM/DMARC。
- 最多 8 層、100 個節點，欄位名最多 100 字元、匹配值最多 500 字元。前端僅檢查編輯器支援的結構、欄位和選項，不編譯正則；正則語法與 flags 由後端在儲存及檢查規則時統一校驗，錯誤會在頁面提示，不會覆蓋已儲存配置。原“測試”不受過濾草稿影響。
- 解析或求值失敗會跳過該 Webhook 並記錄錯誤，不會因 `not` 而放行。舊配置無規則時仍使用原處理流程。原有 Body 變數及渲染方式不變。

啟用附件移除時，沿用原流程重建郵件，再將生成的 From 還原為原郵件的全部 From 郵件頭，保留原順序；原郵件沒有 From 時移除生成的這一行，不用 SMTP 信封地址覆蓋。From 缺失或無效也照常移除附件，保證實際過濾與儲存後的檢查使用一致的 `from` 和 `header.From`。其餘郵件頭、主題和正文編碼沿用原處理邏輯，不保證處理前後逐字一致；`to` 始終是實際投遞地址。

### 文字運算子與大小寫

在“過濾條件”的運算子下拉框直接選擇匹配方式，不需要再勾選大小寫開關：

| 忽略大小寫（預設） | 區分大小寫 | 含義 |
| --- | --- | --- |
| 等於 `equals` | 等於 (區分大小寫) `equalsCaseSensitive` | 整個欄位相等 |
| 包含 `contains` | 包含 (區分大小寫) `containsCaseSensitive` | 欄位中包含指定文字 |
| 開頭匹配 `startsWith` | 開頭匹配 (區分大小寫) `startsWithCaseSensitive` | 欄位以指定文字開頭 |
| 結尾匹配 `endsWith` | 結尾匹配 (區分大小寫) `endsWithCaseSensitive` | 欄位以指定文字結尾 |

例如，郵件主題為 `DOWN service`，匹配值為 `down`：“包含”會匹配，“包含 (區分大小寫)”不會匹配；將匹配值改為 `DOWN` 後，兩種運算子都會匹配。可點選過濾條件下的“僅檢查規則 → 指定 ID → 僅檢查規則”驗證，不會向 Webhook 傳送請求。

JSON 與下拉框使用同一運算子，不需要額外的大小寫選項。下面是“包含 (區分大小寫)”的條件，可直接填入 JSON 編輯框：

```json
{ "field": "subject", "operator": "containsCaseSensitive", "value": "DOWN" }
```

文字運算子不接受 `options`。空匹配值合法，例如“等於”空字串可匹配空正文。正則匹配使用 `options.flags`，忽略大小寫時填寫 `i`。

### 測試和複用

“僅檢查規則”在過濾條件區域開啟獨立彈框，可選擇“隨機郵件 / 指定 ID”，只檢查當前草稿是否匹配，不向 Webhook 傳送請求，必須有真實郵件；指定 ID 仍檢查郵箱歸屬。

原“測試”按鈕與彈框保持原行為，獨立選擇郵件並真實傳送配置的 Webhook，**不檢查過濾條件**；即使條件不匹配或過濾草稿無效，也能測試連線和 Body。兩種操作的郵件選擇與載入狀態互不影響。實際收信仍按已儲存的規則決定是否推送。

獨立的 POST `/api/webhook/check_filter` 和 `/admin/mail_webhook/check_filter` 只接收 `{ "filter": 规则, "mail_id": 可选邮件ID }`，返回 `{ "success": true, "matched": true/false }`。不需要 URL、Headers 或 Body，不傳送請求，也不生成附件連結；不傳 `filter` 表示全部匹配。必須存在真實郵件，郵箱介面只能讀取當前郵箱的郵件。

設定儲存、規則檢查和傳送測試的 JSON 解析異常由現有全域性錯誤處理返回 500；合法 JSON 的請求結構無效時返回 400。儲存和檢查也會拒絕無效規則，不會覆蓋已儲存配置。

現有 `/api/webhook/test` 和 `/admin/mail_webhook/test` 接收配置及可選 `mail_id`，不讀取或校驗 `filter`，直接沿用原查詢與傳送邏輯；成功返回 `{ "success": true }`，傳送失敗響應保持原行為，不提供 `check_only` 引數。隨機測試沒有郵件時仍使用原測試內容；管理員測試的 `${to}` 仍為 `admin@test.com`。

後端通用模組 `worker/src/utils/filter.ts` 透過 `compileFilter(expression, isFieldAllowed, operators)` 編譯並校驗規則，返回接收字串/字串列表欄位對映的匹配函式；擴充套件運算子只需註冊引數編譯函式。郵件欄位對映和投遞列表過濾放在 `common.ts` 原有 Webhook 處理函式旁，檢查介面放在各自已有的 Webhook 設定 API 檔案，路由直接引用。前端通用 `FilterEditor.vue` 接收 `v-model`、`fields` 和 `operators`（包括選項編輯配置），不依賴 Webhook API；已有 `WebhookComponent.vue` 直接配置欄位、運算子和獨立檢查彈框，不增加 Webhook 專屬 Filter 包裝層。原傳送測試函式與彈框不變。其他功能可提供自己的配置複用編輯器。

## Webhook 模板示例

### Telegram Bot 推送

透過 Webhook 直接呼叫 Telegram Bot API 推送郵件通知，適合不想部署完整 Telegram Bot 整合或需要自定義推送格式的場景。

- **URL**: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage`
- **Method**: `POST`
- **Headers**:

```json
{
    "Content-Type": "application/json"
}
```

- **Body**:

```json
{
    "chat_id": "YOUR_CHAT_ID",
    "text": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

> [!TIP]
> 獲取 `chat_id`：向 Bot 傳送一條訊息，然後訪問 `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` 檢視返回結果中的 `chat.id` 欄位

### 企業微信機器人推送

- **URL**: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY`
- **Method**: `POST`
- **Headers**:

```json
{
    "Content-Type": "application/json"
}
```

- **Body**:

```json
{
    "msgtype": "text",
    "text": {
        "content": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
    }
}
```

### Discord Webhook 推送

- **URL**: `https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN`
- **Method**: `POST`
- **Headers**:

```json
{
    "Content-Type": "application/json"
}
```

- **Body**:

```json
{
    "content": "**New Email**\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

## webhook 資料格式

Body 中可以將附件連結直接插入最終文字：

- `${attachmentLinks}`：所有附件的純 URL，每行一個，不按檔案型別過濾。
- `${attachmentMarkdownLinks}`：所有附件的 Markdown 連結 `[文件名](URL)`，每行一個，不按檔案型別過濾。

例如 `{"content":"附件：\n${attachmentMarkdownLinks}"}`。無附件或未配置後端地址時，展開的連結列表為空。連結如何展示由接收平臺決定。頁面上的 Webhook 測試按鈕也支援這些變數，使用所選測試郵件的附件。

`${attachments}` 返回所有附件的 JSON 陣列，每項包含 `filename`、`mimeType`、`url`。將此變數直接放在 JSON 值的位置，**不要加引號**：

```json
{"attachments": ${attachments}}
```

例如返回 `{"attachments":[{"filename":"a.png","mimeType":"image/png","url":"https://temp-email-api.example.com/open_api/a/123/0/..."}]}`。無附件時為 `[]`。附件連結使用 `BACKEND_URL`，接收端可直接使用每項 `url`；附件序號也參與簽名，不能修改路徑讀取其他附件。連結本身是臨時訪問憑證，請使用 HTTPS 傳輸並避免公開分享。

要獲取 url 需要配置 worker 的 `FRONTEND_URL` 為你的前端地址，或者你可以透過 `id` 自己拼接 url = `FRONTEND_URL + "?mail_id=" + id`

```json
{
    "id": "${id}",
    "url": "${url}",
    "from": "${from}",
    "to": "${to}",
    "subject": "${subject}",
    "raw": "${raw}",
    "parsedText": "${parsedText}",
    "parsedHtml": "${parsedHtml}",
    "attachments": ${attachments},
    "aiExtractType": "${aiExtractType}",
    "aiExtractResult": "${aiExtractResult}",
    "aiExtractResultText": "${aiExtractResultText}"
}
```

啟用 AI 郵件內容提取後，Webhook 模板可使用 `aiExtractType`、`aiExtractResult`、`aiExtractResultText` 佔位符。未提取到結果時這些欄位為空字串。

點選“測試”會彈出選擇框：預設隨機選擇郵件，也可以選擇“指定 ID”並輸入郵件 ID。指定郵件不存在時會報錯，不會回退隨機；郵箱頁面只能使用當前郵箱的郵件，管理員頁面可指定任意郵件。現有測試介面 `/api/webhook/test` 和 `/admin/mail_webhook/test` 的請求 Body 支援可選正整數 `mail_id`，不傳則沿用隨機邏輯。頁面僅在測試請求中傳入該引數，不會儲存到 Webhook 配置。

每項 `url` 直接訪問後端附件介面，使用 `JWT_SECRET` 簽名並在 24 小時後失效。簽名使用 52 字元的小寫 Base32 編碼，校驗相容簽名部分的大小寫，不截斷 HMAC-SHA256。非 PNG、JPEG、GIF、WebP 的附件會作為檔案下載。郵件被刪除或附件在入庫前被配置移除時，無法透過介面讀取附件。

在 Worker 中配置 `BACKEND_URL = "https://temp-email-api.example.com"`，使用後端公網根地址（支援末尾斜槓），不需要前端代理。未配置時附件的 `url` 為空；郵件頁面連結仍使用 `FRONTEND_URL`。

關閉 `ENABLE_WEBHOOK` 後，附件下載介面返回 403，即使連結簽名尚未過期也無法下載；請求不會進入郵件資料庫查詢和解析流程。附件下載本身不依賴 KV，Webhook 配置的儲存和讀取仍需要 KV。
