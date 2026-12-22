# AI 郵件識別

> [!NOTE]
> 此功能從 v1.1.0 版本開始支援
>
> 本功能參考自 [Alle 專案](https://github.com/bestruirui/Alle/blob/62e74629ded0c7966c12d4e1c54f0bcc2e54f12c/src/lib/email/extract.ts#L54)

## 功能說明

郵件識別功能會自動分析收到的郵件內容，提取其中的重要資訊，並支援兩種互斥的識別模式：

| 模式 | 識別內容 | 隱私 | 依賴 |
| ---- | -------- | ---- | ---- |
| `local`（預設） | 僅**驗證碼** (auth_code) | 在 Worker 內用內建規則識別，郵件內容**不會傳送給任何 AI 模型** | 無，零成本 |
| `ai` | 驗證碼、認證連結、服務連結、訂閱管理連結、其他連結 | 郵件內容會傳送給你 Cloudflare 賬號下的 Workers AI 模型 | Workers AI 繫結 |

`ai` 模式可識別的型別：

- **驗證碼** (auth_code) - OTP、安全碼、確認碼等
- **認證連結** (auth_link) - 登入、驗證、啟用、重置密碼連結
- **服務連結** (service_link) - GitHub、GitLab、部署通知等服務相關連結
- **訂閱管理連結** (subscription_link) - 退訂、管理訂閱等連結
- **其他連結** (other_link) - 其他有價值的連結

提取結果會自動儲存到資料庫的 `metadata` 欄位中，前端可以直接展示提取的驗證碼或連結，Telegram 推送與 Webhook 佔位符也會複用該結果。

## 配置變數

| 變數名                    | 型別      | 說明                                                                                                                           | 示例                             |
| ------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| `ENABLE_AI_EMAIL_EXTRACT` | 文字/JSON | 是否啟用郵件識別功能（總開關，兩種模式都需要）                                                                                   | `true`                           |
| `AI_EXTRACT_MODE`         | 文字      | 識別模式：`local` 僅用內建規則，`ai` 優先使用 Workers AI。不填預設為 `local`，填寫其他值會記錄錯誤日誌並跳過識別                        | `local`                          |
| `AI_EXTRACT_MODEL`        | 文字      | 僅 `ai` 模式生效。AI 模型名稱，從[支援 JSON 模式的模型](https://developers.cloudflare.com/workers-ai/features/json-mode/#supported-models)中選擇 | `@cf/meta/llama-3.1-8b-instruct-fast` |

> [!WARNING] 從舊版本升級
> 舊版本在配置了 Workers AI 繫結時會自動使用 AI 識別。現在不填 `AI_EXTRACT_MODE` 時預設使用本地規則，如需繼續使用 AI 識別，請顯式設定 `AI_EXTRACT_MODE = "ai"`。

兩種模式的主要行為：

- `local` 模式即使配置了 Workers AI 繫結，也不會呼叫 AI
- `ai` 模式未配置 Workers AI 繫結或呼叫模型失敗時，會記錄錯誤日誌並跳過本封郵件的識別，不會改用本地規則
- `ai` 模式下如果地址未命中 AI 提取白名單，只會跳過 Workers AI 呼叫，仍會改用本地規則嘗試提取驗證碼

## 本地規則模式（local）

- 僅提取**驗證碼**（`auth_code`），不提取連結
- 零依賴、零成本，在 Worker 內本地完成，郵件內容不會離開 Worker
- 同時識別**郵件標題**和正文，標題中的驗證碼（如 `123456 is your verification code`）也能提取
- 支援中文、英文、日文、韓文，以及俄語、西班牙語、葡萄牙語、法語、德語、義大利語、土耳其語、希伯來語的常見寫法，例如：
  - 關鍵詞在前：`验证码：123456`、`Apple ID代码为：724818`、`認証コードは 123456 です`、`인증번호 [123456]`、`Ваш код: 123456`
  - 驗證碼在前：`123456 是您的验证码`、`116352（动态验证码）`、`G-123456 is your Google verification code`、`123456 est votre code de sécurité`
  - 關鍵詞與驗證碼之間有其他詞：`Your OTP for payment of Rs 5000 is 482913`
- 支援帶分隔符、空格、零寬字元或全形數字的驗證碼（如 `123-456`、`8 4 9 2 0 1`、`K9X-4B2`、`１２３４５６`），結果會去掉分隔符和 `G-` 這類字母字首
- 字母數字混合的驗證碼必須包含數字，純字母驗證碼（如 `QGFDAE`）不會識別，以免把 `EXPIRED` 這類單詞誤判為驗證碼
- 自動排除：年份與 `YYYYMMDD` 日期、超過 8 位的數字（如電話號碼）、小數與金額、時間、URL 和郵箱地址中的數字，以及 promo / tracking / order / reference / voucher code 等非驗證碼
- 沒有明確關鍵詞時，只有在驗證類郵件中、且數字**單獨成行**或緊跟「輸入 / use / enter」時才會識別，避免把訂單號、客服電話、郵編誤判為驗證碼
- 標題最多取前 1000 個字元，與正文合併後只分析前 20000 個字元，保證大郵件的 CPU 耗時可控

## AI 模式（ai）

推薦使用 `@cf/meta/llama-3.1-8b-instruct-fast` 作為預設模型，它支援當前實現依賴的 JSON Mode，且 Cloudflare 說明 `-fast` 變體會保持可用。價格更低的 `@cf/meta/llama-3.1-8b-instruct-fp8-fast` 目前不在 JSON Mode 支援列表中，不建議用於本功能。Cloudflare 推薦的新模型 `@cf/zai-org/glm-4.7-flash` 適合多語言場景，但用於本功能前請先確認它在你的賬號/區域支援結構化 JSON 輸出。舊預設模型 `@cf/meta/llama-3.1-8b-instruct` 已於 2026-05-30 被 Cloudflare 棄用，不建議繼續使用。

### 內容長度限制

為避免 AI 模型 token 限制，郵件內容最大處理長度為 **4000 字元**。超過此長度的郵件內容將被截斷後再進行 AI 分析。

### Workers AI 繫結

需要在 `wrangler.toml` 中配置 Workers AI 繫結：

在現有 `[vars]` 中配置 `AI_EXTRACT_MODE`，並在頂層 `[ai]` 中配置 AI 繫結。

```toml
[vars]
AI_EXTRACT_MODE = "ai"

[ai]
binding = "AI"
```

或在 Cloudflare Dashboard 的 Worker 設定中新增：
- **Variable name**: `AI`
- **Type**: Workers AI

## 地址白名單（可選）

為了控制成本和資源使用，可以在 Admin 控制檯的 **AI 提取設定** 頁面配置地址白名單。啟用後，只有命中的郵箱地址能使用 Workers AI 提取驗證碼，或使用站點提供的[按需摘要和翻譯](#mail-processing)；後者配置為 OpenAI 或 Claude 時也受此限制。本地驗證碼提取規則不受限制，`ai` 模式下未命中的地址仍會回退到本地規則。

### 配置說明

- **未啟用白名單**：所有郵箱地址都可使用 Workers AI 提取
- **啟用白名單**：僅白名單中的郵箱地址會呼叫 Workers AI；未命中的地址會跳過 Workers AI，並回退到本地驗證碼提取

### 白名單格式

每行一個地址，支援萬用字元 `*` 匹配任意字元：

- **精確匹配**：`user@example.com` - 僅匹配該郵箱
- **域名萬用字元**：`*@example.com` - 匹配 example.com 域名下的所有郵箱
- **使用者萬用字元**：`admin*@example.com` - 匹配 admin 開頭的郵箱
- **任意位置萬用字元**：`*test*@example.com` - 匹配包含 test 的郵箱
- **多個萬用字元**：`admin*@*.com` - 匹配所有 .com 域名下 admin 開頭的郵箱

### 配置示例

```text
user@example.com
*@mydomain.com
admin*@company.com
```

此配置將只對以下郵箱呼叫 Workers AI：
- `user@example.com`（精確匹配）
- 所有 `@mydomain.com` 的郵箱（如 `test@mydomain.com`、`admin@mydomain.com`）
- 所有 `admin` 開頭的 `@company.com` 郵箱（如 `admin@company.com`、`admin123@company.com`）

## 按需摘要和翻譯 {#mail-processing}

設定 `ENABLE_MAIL_PROCESSING = true` 並配置有效的 `MAIL_PROCESSING_PROVIDER` 後，郵件操作欄會顯示「摘要」和「翻譯」。摘要可關閉；翻譯會在閱讀區替換標題和正文。提示詞要求模型保留 HTML 排版和連結，實際結果以模型輸出為準。點選「檢視原文」即可恢復。預設跟隨介面語言；展開郵箱設定底部的「郵件 AI 助手」可另選翻譯目標語言，僅儲存在當前瀏覽器。開啟郵件不會呼叫模型，不儲存結果、不修改原文，也無需資料庫遷移。

| 接入方式 | 配置值 | 所需配置 |
| --- | --- | --- |
| Workers AI | `workers-ai` | 給 Worker 新增 `AI` 繫結，預設模型為 `@cf/meta/llama-3.1-8b-instruct-fast`。 |
| OpenAI Chat Completions | `openai-chat` | 設定 `MAIL_PROCESSING_MODEL` 和 `MAIL_PROCESSING_API_KEY` Secret。 |
| OpenAI Responses | `openai-responses` | 設定 `MAIL_PROCESSING_MODEL` 和 `MAIL_PROCESSING_API_KEY` Secret。 |
| Claude Messages | `claude-messages` | 設定 `MAIL_PROCESSING_MODEL` 和 `MAIL_PROCESSING_API_KEY` Secret。 |

`ENABLE_MAIL_PROCESSING` 只控制站點提供的 AI 摘要和翻譯服務，預設關閉，不影響 `ENABLE_AI_EMAIL_EXTRACT`。外部服務可透過 `MAIL_PROCESSING_BASE_URL` 指定 HTTPS API 字首，例如 `https://api.openai.com/v1`；後端負責追加介面路徑。

可在 Worker 設定 `MAIL_PROCESSING_SUMMARY_PROMPT` 和 `MAIL_PROCESSING_TRANSLATION_PROMPT`，分別替換兩種操作的預設風格指令。實際操作和目標語言仍以請求為準。

預設由瀏覽器提供標題和正文。設定 `ENABLE_MAIL_PROCESSING_READ_FROM_SERVER = true` 後，Worker 校驗郵件歸屬，再讀取並解析原信。模型只接收處理所需的內容，不接收原始郵件或單獨的附件；HTML 可能包含連結和內嵌內容。兩種模式共用 `MAIL_PROCESSING_MAX_INPUT_LENGTH`（預設 24,000 字元），仍受模型上下文和輸出限制。公開部署建議啟用地址白名單和 Worker 限流；AI 請求不計入現有的 IP 共享日配額。

站點模型共用後臺 **AI 提取設定** 的地址白名單。未啟用白名單時，所有郵箱可使用站點模型；啟用白名單時，只有命中的郵箱才能使用站點模型。站點模型和提示詞透過 Worker 配置。

### 瀏覽器自定義模型 {#custom-mail-models}

設定 `ENABLE_CUSTOM_MAIL_PROCESSING = true` 後，可在 **郵箱設定 → 郵件 AI 助手** 中設定自訂模型。有權限的郵箱預設使用站點模型。儲存自訂模型後，摘要和翻譯優先使用自訂模型；移除後恢復站點模型。開關預設關閉，不要求先配置站點模型。若 Worker 無法確認已配置的站點模型的使用許可權，則暫停開放自定義模型，直到可以重新確認。不改變原有白名單和自動驗證碼提取。

點選「配置模型」，選擇 OpenAI Chat Completions、OpenAI Responses 或 Claude Messages，填寫 HTTPS API 地址（必要時帶版本字首）、模型名和專用 API Key。配置按郵箱儲存在瀏覽器，金鑰只保留在當前標籤頁會話中。請使用可信服務，避免使用長期主金鑰。

預設在點選「摘要」或「翻譯」時由瀏覽器直接向模型傳送主題和正文。直連要求模型服務透過 CORS 允許本站來源及對應協議的請求頭。HTML 翻譯複用原有閱讀器並要求模型保留連結和排版，實際結果取決於模型。

在 HTTPS 網站上使用伺服器代理無需額外設定相容性旗標。同一 Cloudflare 區域內的請求沿用 Worker 現有路由，可能直接連線至來源伺服器。

由使用者填寫模型的公網 HTTPS 域名。服務端代理不支援直接填寫 IP 或本地域名。瀏覽器先透過 `GET /api/mails/custom-model?baseUrl=...` 檢查代理和地址，再透過 `POST /api/mails/:mail_id/custom-model` 提交郵件內容和金鑰。Worker 代發前會校驗地址和郵件歸屬，不跟隨重定向，不儲存、不快取、不記錄內容或金鑰。代理不可用時，取消勾選「使用服務端代理」並儲存即可改用直連，不會自動切換。

## AI 寄件審核 {#send-review}

啟用後，疑似網路釣魚、冒充第三方、詐騙或大量垃圾郵件會在投遞前被攔截，不走備援管道，不扣寄件餘額。管理員寄件和系統驗證碼豁免。

所選服務會收到收寄雙方的顯示名稱、主旨和內文。移除圖片後保留的 HTML 文字即使被隱藏也會參與審核。SVG 圖片內的文字會隨圖片一起移除。Clef 分數 ≥ 0.8 視為高風險。審核失敗、模型呼叫逾時（15 秒）、觸發限流或輸入 JSON 超過 24,000 字元時也會阻止寄送。

僅審核使用者主動寄出的郵件，自動回覆不參與審核。Worker 先移除 HTML 圖片並保留連結網址，再檢查長度。移除後若沒有文字或連結，則拒絕寄送。通過後按原樣投遞。審核服務暫時無法使用時傳回 HTTP 503（SMTP 451）。

[`AI_SEND_REVIEW_*`](../worker-vars) · `workers-ai` (`AI`) · `openai-chat` · `openai-responses` · `claude-messages`

寄件審核無需變更收件擷取模式 `AI_EXTRACT_MODE`。將以下變數加入 `wrangler.toml` 現有的 `[vars]` 區段。

```toml
ENABLE_AI_SEND_REVIEW = true
AI_SEND_REVIEW_PROVIDER = "workers-ai"
AI_SEND_REVIEW_MODEL = "@cf/cloudflare/clef-flash"
```

使用 Workers AI 時，沿用名為 `AI` 的繫結。若尚未設定，請在頂層加入以下獨立的 `[ai]` 區段。

```toml
[ai]
binding = "AI"
```
