<!-- markdownlint-disable-file MD004 MD024 MD033 MD034 MD036 -->
# 更新日誌

<p align="center">
  <a href="../../CHANGELOG.md">English</a> |
  <a href="../../CHANGELOG.ZH-CN.md">简体中文</a> |
  <a href="CHANGELOG.JA.md">日本語</a> |
  <a href="CHANGELOG.ES.md">Español</a> |
  <a href="CHANGELOG.PT-BR.md">Português (Brasil)</a> |
  <a href="CHANGELOG.DE.md">Deutsch</a> |
  <a href="CHANGELOG.AR.md">العربية</a> |
  <a href="CHANGELOG.ZH-HANT.md">繁體中文</a> |
  <a href="CHANGELOG.FR.md">Français</a> |
  <a href="CHANGELOG.RU.md">Русский</a> |
  <a href="CHANGELOG.IT.md">Italiano</a>
</p>

## v1.16.0(main)

### 新功能

- feat: |介面| 將信箱頁與使用者中心合併為統一工作台：移除頂欄左側選單、將管理後台與使用者登入/頭像選單移至頂欄右側（後端停用使用者系統時自動隱藏），升級現代化地址列（支援「全部信箱」聚合視角與單信箱切換），預設採用左側卡片式選單並支援在外觀中切換為頂部/右側/底部分頁，信箱管理、使用者設定與綁定地址均在主內容區內聯渲染，減少多餘彈窗。
- feat: |介面| 完成管理後台全部頁面（使用者管理、使用者設定、OAuth2、角色地址配置、全域信箱設定、兌換碼、Worker 設定、Telegram、Webhook、AI 提取、IP 黑名單、資料庫、維護、建立/批次建立信箱、管理員寫信、統計、寄件權限及行動端抽屜）的自研元件遷移與現代化重構，實現管理後台零 Naive UI 標籤。
- feat: |介面| 從頂端列或手機選單進入獨立外觀頁面，點選主題按鈕可循環切換自動、淺色和深色模式。桌面版按鈕顯示目前的模式。
- feat: |介面| 現代化改造管理後台版面配置（桌面端分組側邊欄與行動端抽屜導覽），並統一統計看板、信箱管理、建立/批次建立信箱、管理員收寄件匣/寫信與寄件權限頁面的主題卡片、彈窗與搜尋工具列樣式。
- feat: |介面| 現代化改造使用者中心頁面（地址管理、使用者收寄件匣與寫信、使用者設定與 Passkey 彈窗、綁定地址與 OAuth2 回調頁），統一主題卡片、彈窗與搜尋工具列樣式。
- feat: |介面| 現代化改造首頁與信箱子頁面（發送郵件、信箱設定、推播通知、自動回覆、S3 附件、本機地址與極簡模式），統一主題卡片、彈窗、開關與操作按鈕樣式。
- feat: |介面| 現代化改造郵件核心元件（收件匣、寄件匣、郵件摘要、郵件內容渲染器與地址選擇器），統一主題工具列、分欄卡片、彈窗與品牌色選中高亮。
- feat: |介面| 優化入口頁面（登入／建立信箱、地址列、兌換碼與關於頁面）的卡片容器、主題配色適配與響應式彈窗版面。
- feat: |介面| 優化頂部導覽列、頁尾與頁面外框，新增固定頂欄、快捷明暗切換與行動端全螢幕抽屜導覽（含三態主題切換）。
- feat: |介面| 外觀設定新增自動／淺色／深色三種主題模式以及 5 套內建明暗配色預設。
- feat: |郵件| 支援為每個備用 Resend 通道指定寄件網域。
- feat: |郵件| 新增寄信額度綁定限制與申請審核狀態。刪除信箱時會保留申請紀錄並停用寄信。
- feat: |郵件| 支援在目前的瀏覽器中依信箱儲存並重複使用自訂寄信範本（#790）。
- feat: |Web Push| 支援關閉信箱頁面後接收新郵件通知。
- feat: |Email| 支援用 AI 審核並攔截使用者寄出的違規郵件。系統驗證碼不扣寄件地址餘額，仍計入全站寄件額度。
- feat: |Email| 支援可選的 Resend 或 SMTP 發信備援，並可透過多選下拉選單設定備用驗證碼寄件人。驗證碼郵件會使用使用者選擇的語言。
- feat: |i18n| 前端介面、Worker 訊息、Telegram 及 AI 郵件摘要與翻譯支援越南語（`vi`）。
- feat: |前端| 加入 miuix_frontend 前端。
- feat: |管理後台| 單個和批次建立信箱時均可設定隨機名稱長度和自訂前綴。
- feat: |Webhook| 改進 Bark 模板：改用 POST `/push`，`device_key` 放在 JSON 請求體而非 URL 中；預設不再包含郵件正文，已儲存的 Webhook 設定不受影響。
- feat: |i18n| 為前端、Worker、Telegram 和文件加入繁體中文、法文、俄文及義大利文。
- feat: |i18n| 補齊 Worker 錯誤提示、Telegram 語言選擇和阿拉伯語文件
- feat: |前端| 新增阿拉伯語（`ar`）介面語言，支援從右到左的佈局、阿拉伯文字型和完整翻譯；阿拉伯語也可作為郵件翻譯的目標語言

### 問題修復

- fix: |前端| 視窗寬度小於 1200px 時隱藏兩側廣告，平板公告最多顯示六行並支援捲動。
- fix: |前端| 管理後台在視窗寬度小於 1440px 時隱藏兩側廣告，為表格留出更多空間。
- fix: |前端| 修正寄件權限控制中舊回應覆蓋新結果、換頁誤用未送出的地址，以及手機首次點選操作選單就關閉的問題。
- fix: |前端| 將公告的喇叭圖示和關閉按鈕與首行文字對齊。
- fix: |前端| 修正寄件權限控制的狀態欄遭遮擋及查無結果時仍顯示舊總數的問題。
- fix: |前端| 寄件權限控制清單中的「已失效」改以灰色徽章顯示。
- fix: |前端| 桌面版捲動管理選單時，側邊欄標題和收合按鈕保持可見。
- fix: |前端| 桌面頂列空間不足時先收合狀態和語言文字，最後收合主選單文字。
- fix: |前端| 修正捲動時選取的郵件遮住頂部導覽列的問題。
- fix: |前端| 單選項依可用寬度切換為並排或下拉選單，修正後台郵件篩選框過早換行及切換選單時側邊欄上下跳動的問題。
- fix: |前端| 修正螢幕高度不足時，管理後台統計頁的日期面板捲到底後仍無法完整顯示套用按鈕的問題。
- fix: |前端| 修正行動版選單頂端的語言選項遭裁切的問題。
- fix: |前端| 修正行動裝置上收件匣和寄件匣的郵件抽屜與網站頂欄之間露出底層頁面的問題。
- fix: |前端| 修正行動裝置上管理後臺徽章遭裁切的問題。
- fix: |前端| 配色名稱隨介面語言切換，移除重複的「關於」分頁，統一使用「關於和支援」頁面。後台入口 `/admin` 自動轉址至 `/admin-portal`，避免與 API 路徑衝突。
- fix: |前端| 修正調整視窗大小時頁碼遭裁切，以及由右至左版面中翻頁箭頭方向錯誤的問題。
- fix: |前端| 修正游標停在後台統計圖表上時頁面無法捲動的問題，保留 Ctrl + 滾輪縮放。
- fix: |前端| 分頁維持單列，左右箭頭固定。公告圖示下方的內文可使用整列寬度。移除浮動的回到頂端按鈕。
- fix: |郵件| `BLACK_LIST` 忽略空項目和逗號兩側的空格，結尾多寫一個逗號不再攔截所有來信。
- fix: |前端| 窄螢幕上分行顯示通行密鑰資訊和操作按鈕，無需橫向捲動。
- fix: |前端| 窄螢幕上的對話框長標題會自動換行，完整顯示。
- fix: |前端| 行動版顯示空信箱提示，320px 窄螢幕也能完整顯示信箱設定分頁，刪除信箱後從本機清單移除該地址。
- fix: |前端| 建立信箱時若寬度足夠，名稱與網域會顯示在同一列。人機驗證置中，重新整理按鈕移至右上角。
- fix: |前端| 無法繼續建立信箱時自動返回登入表單，游標移至停用選項時保留鍵盤選取的項目。
- fix: |前端| 頁面延遲載入失敗時，自動重試會保留目標網址。
- fix: |前端| 入口 CSS 載入失敗時自動重試最多三次，無需重新整理頁面。
- fix: |前端| 修正手機版外觀頁面中主題模式與預設名稱顯示不完整的問題。
- fix: |前端| 關於頁面的公告內文依閱讀方向對齊。
- fix: |API| 請求本文的 JSON 格式錯誤時回傳 HTTP 400。
- fix: |i18n| 語言選單將簡體中文排在第一位、英文排在第二位，瀏覽器語言偵測方式維持不變。
- fix: |Telegram| 使用者封鎖或解除封鎖機器人時，直接確認狀態更新，不再傳送提示訊息，避免 Webhook 出錯和重複投遞。
- fix: |郵件轉發| `FORWARD_ADDRESS_LIST` 中某個目標地址轉發失敗（例如未驗證）時，繼續轉發到其餘地址。
- fix: |前端| 修正網站公告遮住語言選單的問題。
- fix: |前端| 網站公告使用灰色喇叭圖示，視窗寬度小於 768px 時顯示於底部，達到 768px 時顯示於右上角。
- fix: |前端| 修正行動版郵件詳情中 AI 擷取的連結文字和長網址遭截斷的問題。
- fix: |前端| 部署後前端模組載入失敗時，在首次失敗後的第 1、3、8 秒自動重試，每分鐘最多三次。
- fix: |前端| 在 Cloudflare Pages 上，存取 `/assets/` 下不存在的檔案時回傳 HTTP 404。
- fix: |管理後台| 修正兌換碼清單在非首頁切換類型或搜尋時重複傳送請求的問題。
- fix: |郵件| 記錄 `/user_api/verify_code` 回傳 HTTP 400 的具體原因。
- fix: |郵件| 記錄 `/api/new_address` 回傳 HTTP 400 的具體原因。
- fix: |郵件| 載入寄件額度失敗時仍可刪除本機範本，主站和 Miuix 均支援重試。
- fix: |郵件| 獨立查詢寄件額度，避免審核狀態遷移前開啟收件匣時發生錯誤。
- fix: |Web Push| 撤銷推播失敗不再阻止登出信箱。Telegram 迷你應用程式隱藏推播設定，解除信箱綁定不影響瀏覽器訂閱。
- fix: |前端| 使用者登入逾期後，開啟寄信頁面時不再重複使用失效憑證，信箱保持登入。
- fix: |前端| 建立信箱失敗後自動重新整理 Turnstile，取得新權杖後才能重試。
- fix: |IMAP 代理| STARTTLS 時發送 `imap_tls_cert` 中的完整憑證鏈，而不是只發送葉子憑證，修復使用 fullchain 憑證時客戶端無法驗證憑證（unable to get local issuer certificate）的問題。
- fix: |驗證| 信箱和使用者帳號以密碼登入時，套用已設定的 IP 請求頻率限制，並使用可防範時序攻擊的密碼比對方式。管理員和全站存取密碼也採用可防範時序攻擊的比對方式。
- fix: |前端| 登入郵箱時自動移除憑證開頭和結尾的空格與換行符號。
- fix: |郵箱| 白名單內的郵箱預設使用站點模型，也可設定自己的模型。
- fix: |郵箱| 只需啟用 `ENABLE_CUSTOM_MAIL_PROCESSING` 即可使用自訂模型代理，無需修改 Worker 路由設定。
- fix: |Webhook| 阻止透過使用者設定的 Webhook URL 進行 SSRF：啟用、測試和發送時只接受不含內嵌憑據的公網 http/https URL，不再跟隨重新導向（依賴跳轉的 URL 請改成最終位址），已關閉的舊 Webhook 仍可儲存關閉，單一發送失敗不再阻止其他 Webhook。
- fix: |前端| 修復阿拉伯語介面下桌面和移動端的語言選單彈出到螢幕外的問題。
- fix: |配置| 數值配置格式錯誤或不是有限數（例如空字串、`12abc` 或 `Infinity`）時使用預設值；`1e3` 等原有數字字串仍按原來的整數值處理。
- fix: |Telegram| 單一聊天室推送失敗時，仍向其他目標傳送 Telegram 郵件通知。
- fix: |Webhook| 郵件沒有純文字部分時改用 HTML 正文，只有 HTML 的郵件不再出現 `${parsedText}` 為空；HTML 轉文字時保留連結網址。

### 改進

- perf: |信箱| 主信箱和極簡模式預設不統計郵件總數，可在「外觀」開啟「顯示總頁數」。
- docs: |Docs| 新增 Miuix 三欄前端介紹與部署指南。
- docs: |Docs| 在 README 和快速開始中加入可複製的 AI Agent 部署提示詞。

## v1.15.0

### 新功能

- feat: |郵箱| 透過 `ENABLE_CUSTOM_MAIL_PROCESSING` 啟用自定義模型摘要和翻譯（預設關閉），預設瀏覽器直連，可選透過服務端代理連線公網 HTTPS 模型地址。
- feat: |郵箱| 摘要和翻譯可選由後端讀取原信（預設關閉）；兩種模式共用可配置的模型輸入上限，預設 24,000 字元。
- feat: |郵箱| 郵件詳情支援按需摘要和原地翻譯，包括 HTML 郵件；生成摘要時仍可切回原文，切換桌面和移動閱讀佈局時恢復原文。使用 `ENABLE_MAIL_PROCESSING` 開啟站點提供的 AI 服務（預設關閉），支援 Workers AI、OpenAI Chat Completions、OpenAI Responses 和 Claude Messages，共用現有 AI 地址白名單。翻譯目標語言可在郵箱設定中選擇（#1243、#1244）。
- feat: |郵箱| 新增 `ENABLE_ADDRESS_EXPIRY` 開關（預設關閉 `false`），開啟後支援在透過 API（`/api/new_address`、`/admin/new_address`）和 Web 介面建立郵箱時設定可選過期時間 `expiresAt`（預設永不過期），對單郵箱共享鑑權及單地址使用者操作執行過期校驗，並在 cron 中分批清理過期郵箱及關聯資料；升級資料庫 Schema 至 `v0.0.11`（需先升級資料庫再開啟開關；實際清理時間取決於 cron 排程與清理進度；關閉開關將暫停校驗與清理但保留已儲存的過期時間；已有部署升級需在管理後臺 `Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema` 執行遷移，若當前已在 `v0.0.10` 也可手動執行 `db/2026-11-18-address-expires-at.sql`）
- feat: |郵件儲存| 新增 `ENABLE_RAW_MAIL_CHUNKS`（預設關閉）：開啟後，原文（或 gzip 壓縮後）超過 1,000,000 位元組的新郵件改為分片存入新表 `raw_mail_chunks`，避免超出 D1 單行 2MB 限制而無法儲存；郵件記錄與全部分片在同一批次寫入，讀取時按順序還原，刪除郵件、地址或定時清理時透過外來鍵級聯刪除分片；小郵件及開關關閉時的新郵件保持原有儲存格式，關閉開關後已分片的郵件仍可讀取；資料庫 Schema 升級至 `v0.0.12`，僅啟用分片寫入時需要遷移（`Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema`，若當前已在 `v0.0.11` 也可手動執行 `db/2026-11-23-raw-mail-chunks.sql`；遷移前即使開啟也按原方式寫入）

### 問題修復

- fix: |管理後臺| 重新整理時先確認使用者角色，避免使用者管理員短暫看到管理員密碼彈窗。
- fix: |發件箱| 桌面端和移動端的發件箱預覽均先淨化 HTML 再顯示。
- fix: |Telegram| 支援可選的 Telegram Webhook 金鑰校驗，沿用現有 Webhook URL。 同時保留透過 Webhook 響應返回的 Bot API 回覆。
- fix: |CI| 將 PR-Agent 工作流的倉庫內容許可權設為只讀。
- fix: |前端 i18n| 轉義 en、zh、de、es、ja、pt-BR 訊息中的字面量 `@`（`forward@example.com` 佔位符和 OAuth2 郵箱格式提示）為 `{'@'}`，避免 vue-i18n 渲染這些文案時報 "Invalid linked format"；新增測試會渲染所有語言的全部訊息
- fix: |傳送郵件| `/admin/send_mail_by_binding` 支援 `encoding: "base64"` 的附件：先解碼為位元組再交給 `SEND_MAIL`，避免收件人收到的附件內容是 base64 文字；未標記的附件保持原樣
- fix: |Worker| 建立郵箱地址時若返回通用錯誤，Worker 日誌會記錄具體原因。
- fix: |郵箱| 提高郵件摘要和翻譯共用的請求超時和模型輸出上限。
- fix: |郵箱| 單一格式的郵件按原格式顯示，避免純文字郵件在暗色模式出現白底；僅當郵件同時帶純文字和 HTML 正文時顯示切換按鈕
- fix: |郵箱| 補齊管理後臺和使用者郵箱列表中過期時間列的西班牙語、巴西葡萄牙語、日語和德語文案
- fix: |SMTP 代理| 發信時攜帶 `basic_password` 作為 `x-custom-auth`，修復 Worker 設定 `PASSWORDS` 後 SMTP 發信返回 401 的問題
- fix: |郵箱| 使用預設 `ADDRESS_REGEX` 時，手動指定的郵箱名（含 API 呼叫）在過濾前先轉為小寫，`Alice` 得到 `alice@...` 而不是 `lice@...`；自定義 `ADDRESS_REGEX` 行為不變

### 改進

- docs: |文件| 修正六語文件的部署命令、憑據與繫結前提及 API 示例。
- docs: |文件| 在 README 中分項介紹技術架構，連結到 `docs/architecture/` 中的詳細說明，並展示各語言的亮色收件箱截圖。 新增的文件截圖均使用無損 WebP。
- docs: |文件| 保留 README 原有簡介並前移 Star History。在語言切換下方放置部署指南、線上體驗和社群入口，在快速開始中直達三種部署方式。六語灰藍圓形圖示按鈕共用兩份亮暗 SVG，部署指南用 Cloudflare 橙色突出。 標出當前 README 語言，併為服務狀態徽章新增替代文字。 將完整功能清單放入獨立文件，Resend DNS 提示歸入發信指南。
- docs: |文件| 部署指南和功能介紹使用獨立側欄並共用 Markdown，將功能圖解改為短步驟，分別介紹郵箱地址與使用者賬號。 釋出前的核對和 GitHub Release 使用同一個提交。
- docs: |文件| 釋出說明按主題歸併變更並直接顯示中英文摘要。由 Release Notify Agent 撰寫雙語通知，指令碼只傳送成稿。
- docs: |文件| 校對日語、西班牙語、巴西葡萄牙語和德語譯文，修正語言連結，恢復受影響的部署示例。
- docs: |文件| README 和更新日誌預設使用英文，六種語言均提供完整 README、歷史更新日誌和部署文件，並配有對應語言的郵箱截圖與功能圖解。
- feat: |郵件解析| WASM 解析結果新增 `bodyFormat`，標明郵件自帶的正文格式（不含附件），不改變原有正文輸出
- feat: |郵箱| 在管理後臺 `Mailbox Management -> Mailboxes` 和使用者郵箱列表中為已過期但尚未被定時任務刪除的郵箱顯示 `已过期（待删除）` 狀態標籤
- refactor: |郵件解析| 將後端郵件解析提取為獨立公共模組，保持解析行為和 WASM 切換方式不變
- refactor: |有效期| 提取公共有效期判斷與引數校驗，移除重複查詢和回退包裝，建立引數統一為 `expiresAt`，校驗日期格式及時區（須為有效日期、在將來且早於 2100 年 UTC），建立響應不再返回 `expires_at`，補欄位僅在版本升級時執行
- docs: |賬號設定| 區分新建郵箱地址遮蔽與接收郵件發件人遮蔽，並說明命中收件遮蔽規則的郵件會被直接拒收而非進入垃圾箱（#983）
- docs: |賬號設定| 修正發件人遮蔽列表的選單路徑，補充儲存所需的 KV 繫結及 `BLACK_LIST` 配置方式。

## v1.14.0

### 新功能

- feat: |郵件轉發| 規則新增收件人地址正則過濾，複用現有站內轉發流程，支援任一或全部匹配
- feat: |郵箱登入| 保留會話 Token 檢視入口並顯示到期時間，密碼模式隱藏舊憑據內容並禁止舊快取切換，保留快取刪除功能
- feat: |郵箱會話| 將可續期的 30 天 JWT 簽發擴充套件至建立郵箱及使用者、管理員、Telegram 授權入口
- feat: |郵箱會話| 網頁僅更新當前使用的續期 JWT，沿用本地字串快取，歷史 token 過期後需重新登入；列表同時存在兩種 Token 型別時，以獨立列或標籤展示登入方式
- feat: |管理後臺| 支援切換單個或批次建立，批次建立最多 100 個隨機名稱郵箱，並匯出自動登入連結 CSV（電子表格安全或無損格式）
- feat: |管理統計| 新增 Dashboard，展示郵件、郵箱、使用者和發件總數及 7 天、30 天活躍郵箱和使用者數，支援按日期檢視全站趨勢
- feat: |郵件轉發| 轉發規則按配置域名複用站內收件流程，獨立提取和推送且不再轉發，自動回覆僅執行一次；規則可選流程結束後刪除原郵件，全域性轉發僅支援外部地址並保持原有方式
- feat: |使用者系統| 新增 `DISABLE_USER_SYSTEM` 總開關，統一攔截使用者介面、停用使用者管理員令牌並隱藏前端使用者介面
- feat: |郵箱會話| 密碼登入開關生效時簽發 30 天 JWT，支援郵箱鑑權及剩餘不足 7 天時透過 settings 續期
- feat: |郵箱登入| 新增登入頁僅顯示密碼登入的開關，僅在啟用郵箱密碼時生效；舊憑據、登入連結、API 訪問和舊憑據 JWT 時效保持原有行為
- feat: |郵箱憑證| 自動登入連結摺疊項新增二維碼，方便手機掃碼開啟郵箱，並提示持有二維碼者可訪問該郵箱（issue #1189）

### 問題修復

- fix: |CI| 單測 Job 超時上限從 5 分鐘調整為 15 分鐘，給依賴安裝預留時間
- fix: |站點認證| `PASSWORDS` 配置解析失敗或不是字串陣列時拒絕訪問，保留正常配置和空配置行為，避免誤關閉站點密碼保護
- fix: |CI| Webhook UI 測試等待儲存和測試請求響應，避免讀取空記錄或舊請求導致偶發失敗
- fix: |自動更新| 支援可選的 `UPSTREAM_SYNC_TOKEN` 同步 workflow 變更，未配置時保留預設 Token，並宣告同步所需的內容寫許可權
- fix: |收件箱| 分頁請求失敗時保留當前郵件，並恢復頁碼和每頁條數
- fix: |收件箱| 極簡模式僅在成功取得郵件後提示重新整理成功
- fix: |郵件閱讀| 允許載入遠端圖片時，Shadow DOM 郵件預覽仍會淨化 HTML
- fix: |健康檢查| Worker 繫結 `ASSETS` 時 `/health_check` 仍返回 `OK`，不再返回前端頁面，便於可用性監控
- fix: |建立郵箱| 隨機生成名稱時先轉為小寫再過濾字元，避免預設 `[^a-z0-9]` 規則刪除每段名稱的首字母導致名稱殘缺或過短
- fix: |郵件閱讀| 為普通和全屏 iframe 郵件預覽啟用沙箱，禁止執行郵件正文中的指令碼
- fix: |定時清理| 分別捕獲各項內建清理和自定義 SQL 清理異常，記錄錯誤並繼續執行後續任務
- fix: |頂部導航| 為手機端頁首新增左右留白
- fix: |收件箱| 保留批次刪除失敗的勾選，僅在全部刪除後提示成功
- fix: |郵件處理| metadata 更新和 Telegram 郵件連結改用本次入庫 ID，避免重複或缺失 Message-ID 導致更新錯記錄或連結定位錯誤
- fix: |郵件閱讀| 重置 Shadow 郵件繼承的應用預設樣式，使用瀏覽器普通文件的預設系統顏色並保留發件人配色
- fix: |Telegram| 管理員刪除郵箱前清理當前推送使用者的繫結及推送對映，釋放名額並避免同名重建後繼續推送；KV 清理失敗時保留郵箱供重試，資料庫刪除失敗時可能已解綁
- fix: |CI| 修復 WASM npm 包釋出路徑，避免本地 tarball 被誤識別為 GitHub 倉庫
- fix: |CI| E2E 使用測試映象自帶的工具探測服務，構建時無需訪問 Ubuntu 軟體源
- fix: |CI| 修復近期郵件清理測試在跨秒時偶發失敗的問題
- fix: |CI| 等待轉發設定儲存後的重新整理完成，避免瀏覽器測試偶發提交舊設定
- fix: |郵件解析| 升級 WASM 解析依賴，僅對結構化郵件頭補充原始值，保留原有文字頭解碼行為，修復 `header.From` Webhook 過濾失效及移除附件後發件人丟失的問題
- fix: |郵件解析| 相容 postal-mime v4 的首個頭欄位語義，備用解析支援空或缺失 From，移除附件時重新生成 MIME 型別與編碼頭，避免入庫後正文丟失
- fix: |Telegram| 使用獨立的永久內部繫結 token，相容歷史過期繫結；開啟郵箱時簽發郵箱憑據，阻止內部 token 用於郵箱 API
- fix: |Worker| 未知郵件、未繫結地址及空地址清理改為分批處理，避免大量積壓資料導致 D1 操作超時
- fix: |使用者系統| 郵箱轉移確認按鈕繫結已有請求載入狀態，修復 loading 變數未定義

### 改進

- perf: |CI| 複用 E2E 映象，並行排程瀏覽器測試，減少頁面過載、固定等待和重複的瀏覽器操作，加快 WASM 構建工具安裝
- docs: |文件| 新增郵箱、使用者中心與管理後臺的登入入口說明，逐項列出 Worker 變數是否必填及預設行為並說明自定義角色，補充發信通道對比，並按相容日期更新 Node.js 相容配置步驟
- perf: |資料庫| Schema 升級至 `v0.0.10`，為未知地址郵件清理增加覆蓋索引、為域名清理增加表示式聯合索引；按主、次、補丁版本逐段比較遷移版本，避免兩位數版本誤判及回退版本標記
- docs: |使用者系統| 補充郵箱繫結、獲取已繫結郵箱憑據及解綁 API 的雙重鑑權說明和請求示例

- perf: |CI| 整理測試目錄，獨立 Webhook UI 功能組，與 API、其他瀏覽器測試、SMTP/IMAP 並行執行；僅啟動各組所需服務，保留單元測試、WASM 測試與統一檢查結果

## v1.13.0

### 新功能

- feat: |Webhook| 新增郵件過濾規則，統一匹配條件/與/或/非四種節點，支援巢狀、字串和原生正則匹配、視覺化/JSON 編輯及規則檢查；移除附件時保留全部原 From 頭，缺失或無效時仍移除附件（issue #1155）
- feat: |使用者系統| 郵箱地址管理支援按地址關鍵字搜尋已繫結郵箱，並保持分頁結果準確（issue #1156）
- feat: |AI 識別| 新增 `AI_EXTRACT_MODE`，可顯式選擇僅用本地規則（`local`）或優先用 Workers AI（`ai`）識別郵件；不填預設使用本地規則，郵件內容不會傳送給 AI。**升級注意**：原先依賴 Workers AI 繫結自動啟用 AI 識別的部署需設定 `AI_EXTRACT_MODE = "ai"`

### 問題修復

- fix: |收件| 黑名單同時檢查 SMTP 信封發件人與郵件頭 From 的全部郵箱地址，任意一個命中即拒收；獨立解析地址，避免正文解析失敗或多個發件地址導致漏攔截；地址解析異常時保留原有信封檢查
- fix: |AI 識別| `ai` 模式下地址未命中 AI 提取白名單時只跳過 Workers AI 呼叫，仍回退到本地規則提取驗證碼
- fix: |Telegram| 當郵件沒有純文字正文（如純 HTML 郵件）時回退到 HTML 轉純文字，避免 Telegram 通知顯示“解析失敗”

### 改進

- feat: |AI 識別| 本地驗證碼規則增強：同時識別郵件標題，支援驗證碼在關鍵詞前（如 `116352（动态验证码）`、`ABC123 is your code`）、`G-123456` 字首、分組 / 空格 / 零寬字元 / 全形數字，新增俄西葡法德意土希伯來語等關鍵詞；排除超過 8 位數字、小數金額、時間、URL 與郵箱地址中的數字、tracking / order / voucher code 及純字母單詞，收緊無關鍵詞時的數字識別，並限制分析長度、消除正則回溯風險
- feat: |Frontend| 統一桌面和移動端郵件摘要，突出主題、保留完整發件人並支援正文預覽；閱讀區使用主題配色按鈕和附件數量徽標，更多選單支援鍵盤操作，詳情彈窗集中展示郵件資訊

## v1.12.0

### 新功能

- feat: |Webhook| 測試彈框支援隨機郵件或指定郵件 ID，校驗請求體及郵箱歸屬並適配現有前端語言及中英文錯誤提示
- feat: |Webhook| 支援無需 S3 的多附件簽名連結、純 URL 與 Markdown 連結列表，簽名相容大小寫，繫結本次入庫郵件並保留下載檔名，關閉 Webhook 時禁止附件下載（issue #1142）
- feat: |Worker| 新增 `DISABLE_ADDRESS_UPDATED_AT`，可關閉單地址及使用者批次的主動保活重新整理，並禁止內建手動及定時不活躍地址清理，降低 D1 寫入量
- feat: |Frontend| 新增 `VITE_DEFAULT_LANG` 構建變數，並支援透過 `index.html` 執行時配置覆蓋前端設定
- feat: |兌換碼| 新增角色、發信額度及專屬郵箱兌換與管理，完善併發保護和表單提示
- feat: |郵件| 新增可選的已讀/未讀狀態，支援點選郵件自動已讀和手動切換狀態
- feat: |Admin| 資料庫頁面新增 D1 儲存容量展示，支援選擇並儲存 Free 或 Workers Paid 套餐，對比當前資料庫大小和容量上限
- feat: |Admin| 建立郵箱頁面支援一鍵生成隨機郵箱名稱（issue #1126）
- feat: |Admin API| 新增 `ADMIN_API_IP_WHITELIST`，可按來源 IP 限制所有管理介面訪問
- feat: |使用者系統| 使用者中心新增傳送郵件、與收件箱一致的可按繫結地址過濾的發件箱，以及地址管理憑證彈框；提供使用使用者 JWT 的地址設定、發信許可權申請、發信及發件箱 API

### 問題修復

- fix: |郵箱鑑權| 修復舊郵箱憑證仍可訪問 API、Telegram 越權解綁、重新繫結失效及外部發信儲存憑證的問題，區分認證錯誤以準確提示站點及管理員登入，並將 E2E 測試介面移出生產程式碼
- fix: |Frontend| 修復 AdSense 指令碼包含不受支援的 `data-onload` 和 `data-onerror` 屬性
- fix: |Admin| 修復許可權設定載入完成前短暫顯示管理員密碼輸入框的問題
- fix: |Admin| 修復切換一級標籤頁時二級標籤頁偶發無選中項、內容不顯示及指示條偏移的問題
- fix: |發信頁面| 統一郵箱與名稱欄位順序，並修復空正文輸入框的游標與佔位文字錯位
- fix: |使用者發信| 使用者地址發信介面支援角色無限額度

### 改進

- fix: |Frontend| 統一郵箱、郵箱地址、使用者賬號與管理後臺的核心介面術語，並補齊附加語言缺失的郵件狀態與遠端圖片文案（issue #1129）
- feat: |發信頁面| 最佳化使用者和 Admin 發信頁面的資訊層級與響應式佈局，增加正文格式工具欄、草稿狀態、底部傳送操作區及隔離的 HTML 預覽

### 測試

- test: |E2E| 覆蓋 D1 資料庫大小響應、配置鍵隔離，以及資料庫頁面套餐選擇的持久化與重新整理恢復
- fix: |E2E| 覆蓋發信頁面草稿編輯、正文格式切換及 HTML 預覽
- fix: |E2E| 覆蓋使用者 JWT 發信介面的地址歸屬、額度扣減、實際投遞和發件箱操作，以及使用者中心檢視地址憑證、切換髮件地址和按地址過濾發件箱的完整流程

## v1.11.0

### 新功能

- feat: |Frontend| 在隨機子域名允許範圍內新增普通、隨機和自定義子域名模式選擇（issue #1108）

### 問題修復

- fix: |Frontend| 將郵箱主頁的賬戶設定、刪除賬戶等表述更正為郵箱地址操作，並明確發信許可權與額度按當前郵箱地址獨立管理

### 改進

- docs: |傳送郵件| 補充使用者賬號、郵箱地址和發信許可權的概念區別及按當前地址申請許可權的操作說明

- fix: |Worker| 地址活躍時間保活增加 1 天寫入視窗，使用者設定和郵箱訪問不再重複更新近期活躍地址，降低 D1 寫入量（issue #1103）

- feat: |使用者系統| 使用者繫結地址列表改用服務端分頁，並僅在第一頁查詢總數；使用者郵件列表改用 JOIN、刪除改用 `EXISTS` 在資料庫側校驗地址歸屬，避免為大使用者載入全部繫結地址（issue #1103）

- feat: |Worker| 郵件、發件箱及按建立/活躍時間清理地址時改為分批處理，預設每次最多 3000 條並支援透過 `CLEANUP_BATCH_SIZE` 調整（上限 5000），減少單次掃描和刪除量（issue #1103）

### 測試

- fix: |E2E| 新增近期地址活躍時間不會被使用者設定介面重複寫入的迴歸測試
- fix: |E2E| 新增清理批次上限、後續批次繼續執行、保留未過期資料及地址關聯資料清理測試

## v1.10.0

### 新功能

- feat: |Admin| 新增 `GET /admin/mails/:id` 介面，支援管理員按郵件 ID 跨郵箱讀取單封郵件，併相容 gzip 壓縮儲存（issue #1096）
- feat: |Frontend| 郵箱新增「郵箱全寬列表檢視」開關（在外觀設定中控制），開啟後預設全寬列表展示郵件標題與正文預覽，點選單封郵件再展開為雙欄，再次點選同一封郵件可回到列表檢視；多選模式下點選郵件會同步切換勾選狀態與右側預覽，並禁用同郵件點選收回列表，展開時雙欄左側列表寬度仍遵循「郵箱雙欄檢視左側列表寬度佔比」配置；預設關閉，保留原有雙欄行為
- feat: |Frontend| 郵箱全寬列表檢視新增「正文預覽行數」配置（在外觀設定中控制），可設定郵件正文預覽的最大行數，預設 2 行，0 表示關閉預覽
- feat: |Frontend| 外觀設定新增「自動載入郵件正文中的外部圖片」開關，關閉後郵件預覽（含全屏檢視）會先經 DOMPurify 消毒，並以白名單策略處理所有可能發起請求的位置：僅保留可證明為本地的引用（`cid:`、`data:image/`、`blob:` 與站內相對路徑），其餘一律阻斷；`base`、`meta`、`script`、`link`、`iframe`、`object`、`embed`、`noscript` 等會自行取用資源或改變解析基準的元素在此模式下移除，`<style>` 保留但其中 `url()`、`image-set()`、`@import` 的遠端引用會被替換。正文上方顯示已阻斷資源數量的提示條，可一鍵按封載入；預設保持開啟，行為與此前一致（issue #1073）

### 問題修復

- fix: |Frontend| 關閉郵件外部圖片自動載入時保留 `<a>` 與 `<area>` 的外部導航連結，並阻斷透過 CSS 轉義函式名或 at-rule 繞過遠端資源過濾的情況
- fix: |Frontend| 使用共享 DOMPurify 淨化邏輯處理關於頁面與啟動通知中的 HTML 公告，避免 `ANNOUNCEMENT` 中的可執行標籤或事件屬性造成 XSS
- fix: |Worker| 按郵件認證規範修復垃圾郵件檢測：SPF、DKIM、DMARC 的 `none` 及 SPF/DKIM `neutral` 按認證方法不存在處理，並忽略未註冊結果和不支援的方法版本；`JUNK_MAIL_FORCE_PASS_LIST` 仍要求明確返回受支援的 `pass`
- fix: |Admin| 管理後臺刪除郵箱地址時，先刪除該地址的郵件、發件記錄、自動回覆等關聯資料，最後再刪除地址本身；此前地址行先被刪除導致按地址名匹配的子查詢查不到資料，郵件等記錄被遺留在資料庫中
- fix: |AI 提取| 強化提示詞，要求 AI 保持郵件原始連結域名，避免小模型改寫驗證連結域名導致錯誤跳轉（issue #1072）
- fix: |AI 提取| HTML-only 郵件在傳送給 Workers AI 前會先壓縮為可讀文字，避免樣式模板過長導致驗證碼位於 4000 字截斷之後而無法識別
- fix: |Frontend| 移動端 Header 增加頁頭內邊距，避免標題、選單按鈕與螢幕邊緣過近
- fix: |IMAP 代理| 修復 IMAP `STORE` 無法真正標記郵件已讀的問題：郵件不再硬編碼為 `\Seen`，且 `SimpleMailbox` 的 flags 變更現持久化到本地 SQLite（新增 `imap_flag_db_path` 配置），使已讀/未讀狀態可在客戶端斷線重連（如 Thunderbird 輪詢）後保留，而非每次新建連線即丟失（issue #1074）
- fix: |IMAP 代理| 修復 `SEARCH UNSEEN` 返回全部郵件的問題：`SimpleMailbox.search()` 現按持久化的 flags 計算 `SEEN`/`UNSEEN`/`FLAGGED`/`DELETED`/`ANSWERED`/`DRAFT` 及其否定形式，多個條件按 AND 組合；無法識別的檢索條件仍沿用原有行為返回全部郵件
- fix: |IMAP 代理| 修復取信不會自動標記已讀的問題：`BODY[...]`、`RFC822`、`RFC822.TEXT` 取信現按 RFC 3501 自動置 `\Seen`，而 `BODY.PEEK[...]`、`RFC822.HEADER` 及僅取後設資料（如 `FLAGS`）不會

### 測試

- test: |Worker| 新增 junk_mail_policy 迴歸測試（issue #1084）：覆蓋 SPF/DKIM/DMARC 的 `none`/`neutral` 按認證方法不存在處理、明確 `fail` 仍被拒收，以及 `JUNK_MAIL_FORCE_PASS_LIST` 僅接受明確 `pass`

### 改進

- docs: |README| 新增完整日文 README，並在中文和英文 README 中新增日文導航連結
- feat: |Frontend| 「郵箱雙欄檢視左側列表寬度佔比」最小值由 0.25 放寬至 0，左側列表可完全摺疊使正文近乎全屏，刻度增加 0 點；收件箱與發件箱的雙欄拆分同步生效，並最佳化外觀設定文案以明確該比例控制左側郵件列表寬度

## v1.9.0

### 新功能

- feat: |AI 識別| 未配置 Workers AI 繫結時，自動回退到內建正則提取驗證碼（支援中英日韓，並排除年份與 `YYYYMMDD` 日期誤判），讓無 Workers AI 的自部署使用者也能在 Telegram 推送與 Webhook 中拿到驗證碼
- feat: |Telegram| Telegram 新郵件推送與 `/mails` 歷史郵件檢視支援展示 AI 提取結果，包含驗證碼、驗證連結、服務連結、訂閱連結等關鍵資訊
- feat: |Webhook| 郵件 Webhook 模板支援填充 AI 提取結果佔位符，包括 `aiExtractType`、`aiExtractResult`、`aiExtractResultText`
- feat: |Frontend| 新增 `DISABLE_SHOW_GITHUB_FOR_USER` 配置，可僅對普通使用者隱藏 Header 的 GitHub/版本入口，admin 仍可見（issue #1041）
- feat: |Frontend| 將郵箱地址憑證彈窗升級為“地址憑證與連線方式”，複用普通使用者與 admin 建立郵箱結果彈窗；支援透過 `ENABLE_AGENT_EMAIL_INFO` 展示 AI Agent 接入資訊，並透過 `SMTP_IMAP_PROXY_CONFIG` 展示 SMTP/IMAP 客戶端連線資訊
- docs: |隨機子域名| 在前端“啟用隨機子域名”提示與 `subdomain` / `worker-vars` 文件（中英）中明確說明：要讓 `name@<随机>.abc.com` 真正收到郵件，必須在基礎域名 DNS 中為 `*` 子域新增通配 MX 記錄，Email Routing 子域不繼承父域配置（issue #1035）

### 問題修復

- fix: |Admin| 管理員重置郵箱地址密碼時改為前端 SHA-256 後提交，後端只接受並儲存雜湊值，避免該介面繼續接收明文密碼
- fix: |Address| 管理員郵箱地址列表與使用者繫結地址列表不再返回已儲存的地址密碼雜湊值，避免列表介面暴露敏感欄位
- fix: |Address| 統一規範化配置域名、收件地址域名與字首的空白和大小寫，覆蓋 `DOMAINS`、`DEFAULT_DOMAINS`、`USER_ROLES.domains`、隨機子域名、轉發規則、SMTP 與 `SEND_MAIL` 域名匹配，保留轉發規則空域名 catch-all 行為，並明確空 `DEFAULT_DOMAINS` / 角色域名回退到 `DOMAINS` 的行為，避免大小寫配置或入站收件域名導致建立、收件、轉發或發信失敗（issue #926）
- fix: |AI 提取| 將 AI 郵件識別預設 Workers AI 模型切換為支援 JSON Mode 且未棄用的 `@cf/meta/llama-3.1-8b-instruct-fast`，並在文件中補充 `@cf/zai-org/glm-4.7-flash` 結構化輸出相容性提示（issue #1029）
- fix: |CI| 將 GitHub Actions 與 e2e Docker 映象統一升級到 Node.js 24，適配 Wrangler 4.90.0 的執行時要求
- fix: |Frontend| 修復 iOS Safari 點選輸入框時因移動端表單控制元件字號過小導致頁面自動放大的問題

### 改進

## v1.8.0

### 新功能

- feat: |Frontend| 前端新增 6 國語言支援（`zh` / `en` / `es` / `pt-BR` / `ja` / `de`），預設語言保持為 `zh`；無 locale 字首路由（如 `/`、`/user`）預設使用中文渲染，同時會記錄瀏覽器語言作為語言偏好。使用者手動切換後會持久化語言偏好，並保持當前頁面路徑、查詢引數與 canonical locale URL 一致
- feat: |API| 新增服務端解析郵件介面 `/api/parsed_mails` 與 `/api/parsed_mail/:id`，直接返回 `sender` / `subject` / `text` / `html` / `attachments` 元資訊（複用 `commonParseMail`），AI agent 側不再需要引入 MIME 解析器
- feat: |Skill| 新增倉庫內建只讀 skill `cf-temp-mail-agent-mail`（`skills/cf-temp-mail-agent-mail/`），讓 OpenClaw / Codex / Cursor 等 AI agent 憑使用者提供的 Address JWT + API 地址讀取郵箱、輪詢驗證碼，繞開建立郵箱時的 Turnstile 人機驗證；可透過 `npx degit dreamhunter2333/cloudflare_temp_email/skills/cf-temp-mail-agent-mail` 安裝
- docs: |文件| 新增"AI Agent 使用郵箱"文件（`guide/feature/agent-email`），說明 `parsed_mail` API 用法，並在 parsed API 不可用時給出對齊前端的 `mail-parser-wasm` + `postal-mime` 本地解析回退方案
- docs: |文件| 在 `quick-start` / `worker-vars` / `email-routing` 三個入口文件（中英文）顯式補充"域名是部署前提條件"提示，強調需先在 Cloudflare 啟用 Email Routing 並下發郵件 DNS 記錄、Worker 部署後再繫結 Catch-all，子域名需單獨啟用，避免使用者在沒有可用域名時直接開始部署卻收不到郵件（issue #1004）
- docs: |部署排障| 最佳化近期 issue 暴露的 UI 部署與升級排障文件：補充 `nodejs_compat`、D1 繫結名必須為 `DB`、`/open_api/settings` 校驗、後端 API 地址填寫、Cloudflare 安全挑戰導致 `Network Error`、D1 容量上限與 Cron Trigger 自動清理、GitHub OAuth 公開郵箱、admin 管理口令與使用者賬號區別、隨機二級域名 API 需傳 `enableRandomSubdomain` 等說明；同時將幫助/FAQ 選單移動到核心配置之後，提升可見性
- docs: |文件| 補充重新建立舊郵箱提示地址已存在時的處理方式，並完善 GitHub Actions 自動更新配合 Page Functions 轉發後端請求的 workflow 說明（issues #947 #654）
- docs: |OAuth2| 補充 GitHub 私密郵箱登入配置，說明可使用 `https://api.github.com/user/emails`、JSONPath 郵箱欄位和 `user:email` scope 獲取主郵箱（issue #655）

### 問題修復

- fix: |Frontend| 收窄地址管理相關彈窗寬度，並讓地址表格在彈窗內部橫向滾動，避免多地址場景撐寬彈窗
- fix: |Frontend| 修復 `/open_api/settings` 未返回 `domains` 陣列時前端設定初始化直接呼叫 `map()` 報 `undefined` 錯誤的問題，統一按空陣列兜底處理
- fix: |Frontend| 修復前端在 `jwt` / `auth` / `adminAuth` 等 localStorage 憑據為空字串、字面量 `"undefined"` 或包含換行/控制符時，請求構造的 `Authorization` 等頭部丟擲 `Invalid character in header content` 導致前端所有介面報錯的問題（issue #1000）。新增 `safeHeaderValue` / `safeBearerHeader` 工具，對全部認證頭做 RFC 7230 校驗，不安全的值直接跳過該頭部，讓 worker 走標準 401 而不是請求級崩潰
- fix: |Frontend| 修復多語言選單在移動端頂部顯示語言與版本按鈕導致 Header 橫向擁擠或溢位的問題，移動端僅保留選單按鈕並將語言/版本入口放入抽屜

### 改進

- refactor: |Worker| 拆分 `mails_api/index.ts` 與 `admin_api/index.ts`，入口只負責掛路由，業務拆到各自的 `*_api.ts` 檔案（`mails_crud.ts` / `new_address.ts` / `parsed_mail_api.ts` / `address_api.ts` / `address_sender_api.ts` / `sendbox_api.ts` / `statistics_api.ts` / `account_settings_api.ts`），保持路徑與行為不變

## v1.7.0

### 不相容變更

- breaking: |發信| `SEND_MAIL` 的語義已從“僅用於 `verifiedAddressList` 命中的相容發信路徑”調整為“常規兜底發信通道”。如果例項已繫結 `SEND_MAIL` 且未配置 Resend/SMTP，升級後未命中 `verifiedAddressList` 的收件人也會直接透過 Cloudflare binding 發出，發信行為與成本路徑會發生變化

### 新功能

- feat: |發信| 推薦使用 Cloudflare `send_email` binding 作為預設發信通道，已 onboard Email Routing 的域名未配置 Resend/SMTP 時自動走 binding 發至任意地址（Workers Paid 每月含 3000 封，超出 $0.35/1000 封）；歷史 `verifiedAddressList` / Resend / SMTP 配置完全相容（#964）

### 問題修復

- fix: |傳送郵件| 當 `DEFAULT_SEND_BALANCE > 0` 時，首次訪問發信設定或呼叫發信介面會為缺少 `address_sender` 記錄的地址自動初始化預設額度（`ON CONFLICT DO NOTHING`），使用者不再需要先手動申請發信許可權；已存在的記錄（包括管理員禁用或手動設定的行）一律保持原樣，runtime 不會覆蓋（#925 #985）
- fix: |使用者側收件箱| 修復 `ENABLE_USER_DELETE_EMAIL` 關閉時使用者中心仍顯示刪除按鈕且仍可透過 `/user_api/mails/:id` 刪除郵件的問題（#978）
- fix: |Address| 建立郵箱時統一將配置的字首轉為小寫，避免生成包含大寫字首的地址；歷史資料需使用者自行遷移為小寫（#930）

### 改進

## v1.6.0

### 新功能

- feat: |Admin| IP 黑名單設定新增 **IP 白名單（嚴格模式）**：啟用後僅允許匹配白名單的 IP 訪問受限流保護的 API（建立郵箱、傳送郵件、外部傳送郵件、使用者註冊、驗證碼校驗），其他所有 IP 一律拒絕（#920）
- feat: |Address| 支援最大地址數量設定為 `0` 表示無限制（#968）

### 問題修復

- fix: |Admin| 修復 `/admin/address` 與 `/admin/users` 在使用完整郵箱（query 長度超過 50 位元組）作為搜尋條件時報錯 `D1_ERROR: LIKE or GLOB pattern too complex` 的問題，長查詢自動改用 `instr()` 繞開 D1 的 LIKE pattern 長度限制（#956）

### 改進

- docs: |傳送郵件 API| 明確 `/api/send_mail` 與 `/external/api/send_mail` 兩個端點的認證方式差異，補充"地址 JWT"概念說明（#922）
- docs: |Worker 變數| `JWT_SECRET` 補充生成方式說明（`openssl rand -hex 32`）（#932）
- docs: |CLI 部署| `routes` 自定義域名配置增加用途說明（#932）
- docs: |Admin API| `/admin/new_address` 返回值文件補充 `address_id` 欄位（#912）
- docs: |Admin| 補充管理後臺賬號列表排序功能說明（#918）
- docs: |Pages 部署| 補充 SPA 模式說明，避免重新整理頁面或直接訪問子路徑時 404（#813）
- docs: |側邊欄| 重組文件側邊欄結構，拆分為"核心配置"、"通知與整合"、"高階功能"、"管理後臺"等分組
- docs: |FAQ| 大幅擴充常見問題，新增 SPA 404、發信餘額、SMTP_CONFIG 配置、郵件客戶端登入等高頻問題（#919, #925, #839, #715, #921, #609）
- docs: |傳送郵件| 增強 SMTP_CONFIG 欄位說明和多域名示例，新增發信餘額機制說明
- docs: |Email Routing| 補充子域名需單獨啟用 Email Routing 的說明，避免僅在一級域名開啟導致子域收不到郵件（#969）

## v1.5.0

### 新功能

- feat: |Admin| 管理後臺賬號列表支援按列排序（ID、名稱、建立時間、更新時間、郵件數量、傳送數量），搜尋時自動重置分頁到第1頁（#918）
- feat: |Admin API| `/admin/new_address` 介面返回值新增 `address_id` 欄位，避免建立後需再次查詢地址 ID（#912）
- feat: |建立郵箱| 新增 `ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH` 開關，並支援在管理後臺單獨控制建立郵箱 API 的子域名字尾匹配；開啟後允許 `foo.example.com` 匹配基礎域名 `example.com`
- feat: |自動回覆| 發件人過濾支援正規表示式匹配，使用 `/pattern/` 語法（如 `/@example\.com$/`），同時保持字首匹配的向後相容
- feat: |Turnstile| 新增全域性登入表單 Turnstile 人機驗證，透過 `ENABLE_GLOBAL_TURNSTILE_CHECK` 環境變數控制（#767）
- feat: |Telegram| Telegram 推送支援傳送郵件附件（單檔案限制 50MB），多附件透過 `sendMediaGroup` 批次傳送，透過 `ENABLE_TG_PUSH_ATTACHMENT` 環境變數開啟（#894）
- feat: |郵件儲存| 支援透過 `ENABLE_MAIL_GZIP` 變數啟用 Gzip 壓縮郵件儲存（#823）
  - 啟用前需先執行資料庫遷移：`Admin -> 快速设置 -> 数据库 -> 升级数据库 Schema`，或呼叫介面 `POST /admin/db_migration`
  - 新郵件寫入 `raw_blob`，相容讀取 `raw` / `raw_blob`；壓縮與解壓會增加 CPU 開銷，建議付費 Worker Plan 再開啟

### 問題修復

- fix: |自動回覆| 修復 `source_prefix` 為空字串時自動回覆不觸發的問題（#459），空值現在正確匹配所有發件人
- fix: |OAuth2| 修復 Android via 瀏覽器等移動端 OAuth2 登入時 sessionStorage 丟失導致回撥失敗的問題，新增 localStorage 兜底（#900）
- fix: |IMAP| 修復巢狀回覆郵件亂碼、Gmail 空 Content-Type 頭解析失敗、缺失 Date 頭及 locale 依賴日期格式等問題

### 測試

- test: |E2E| 新增建立郵箱子域名匹配測試，覆蓋預設精確匹配、後臺開啟後生效，以及 env=false 的硬禁用優先順序
- test: |E2E| 新增自動回覆觸發 E2E 測試，覆蓋空字首、字首匹配、正則匹配和禁用狀態場景

### 文件

- docs: |建立郵箱| 補充建立郵箱 API / Worker 變數 / 子域名文件，說明“直接指定子域名”和“隨機子域名”兩種能力的區別
- docs: |API| 新增地址 JWT 與使用者 JWT 的區分說明，避免混淆兩種認證方式；調整文件選單結構，將 API 介面文件歸類到獨立分組（#910）
- docs: |Telegram| 新增每使用者郵件推送和全域性推送功能說明文件（#769）
- docs: |Webhook| 新增 Telegram Bot、企業微信、Discord 等常用推送平臺的 Webhook 模板示例
- feat: |Webhook| 前端預設模板新增 Telegram Bot、企業微信、Discord 三個模板

### 改進

## v1.4.0

### 新功能

- feat: |使用者註冊| 新增使用者註冊郵箱正則校驗功能，管理員可配置郵箱格式驗證規則
- feat: |前端| 新增可配置的 Status 選單按鈕，透過 `STATUS_URL` 環境變數配置狀態監控頁面連結
- feat: |SMTP| SMTP 代理服務支援 STARTTLS，透過 `smtp_tls_cert` 和 `smtp_tls_key` 環境變數配置
- feat: |Webhook| Webhook 設定頁面新增預設模板下拉選單，支援 Message Pusher、Bark、ntfy 一鍵填充配置

### 問題修復

- fix: |Telegram| 修復 admin 使用者透過 Telegram MiniApp 檢視郵件時報 `Auth date expired` 的問題，支援 admin 密碼認證檢視郵件
- fix: |Admin API| 修復 `/admin/account_settings` 在未配置 KV 且 `fromBlockList` 為空時觸發 `Cannot read properties of undefined (reading 'put')` 的問題
- fix: |資料庫| 修復 `DB_INIT_QUERIES` 缺少 `idx_raw_mails_message_id` 索引導致 `UPDATE raw_mails ... WHERE message_id = ?` 全表掃描的問題，同步 `schema.sql` 與初始化程式碼，新增 v0.0.6 遷移邏輯
- fix: |文件| 修復 User Mail API 文件中錯誤使用 `x-admin-auth` 的問題，改為正確的 `x-user-token`
- fix: |前端| 修復暗色主題下郵件內容文字看不清的問題，最佳化純文字郵件和 Shadow DOM 渲染的暗色模式樣式
- docs: |文件| 新增 Admin 刪除郵件、刪除郵箱地址、清空收件箱、清空發件箱 API 文件
- fix: |前端| 修復回覆 HTML 格式郵件時丟失原郵件 HTML 內容的問題，優先使用 HTML 原文而非純文字
- fix: |安全| 修復回覆/轉發郵件時的 XSS 風險，使用 DOMPurify 對 HTML 內容進行白名單消毒，對純文字內容進行 HTML 轉義
- fix: |API| 修復 `requset_send_mail_access` API 路徑拼寫錯誤，改為 `request_send_mail_access`

### 測試

- test: |E2E| 新增 Docker 化端到端測試環境（Playwright + Mailpit），`cd e2e && npm test` 一條命令執行
- test: |E2E| 覆蓋 API 健康檢查、地址生命週期、SMTP 發信、收件箱 UI、回覆 HTML 郵件及 XSS 防護
- test: |Worker| 新增 `/admin/test/seed_mail` 測試端點

### 改進

- style: |郵件列表| 最佳化收件箱和發件箱空狀態顯示，根據郵件數量顯示不同提示資訊，新增語義化圖示
- feat: |後臺管理| 郵箱地址列表來源IP新增 ip.im 查詢連結，點選可快速檢視IP資訊
- docs: |文件| 修復 VitePress 中英文切換路徑錯誤，改用雙字首 locale 配置
- feat: |IMAP 代理| 重構 IMAP 服務端，拆分為獨立模組（HTTP 客戶端、郵箱、訊息），使用 `deferToThread` 非同步 HTTP 避免阻塞 Twisted reactor，使用後端 `id` 作為穩定 UID，新增 STARTTLS 支援、LRU 訊息快取、session 級 flags 管理、SEARCH 命令支援、JWT 憑證和地址+密碼雙登入方式，新增完整測試套件
- fix: |IMAP 代理| 修復 `getHeaders()` 過濾邏輯、`store()` 崩潰問題
- fix: |郵件解析| 修復 `parse_email.py` 中使用私有屬性 `_payload` 導致編碼錯誤的問題，改用 `get_payload(decode=True)` 正確解碼郵件體

## v1.3.0

### 新功能

- feat: |OAuth2| 新增 OAuth2 郵箱格式轉換功能，支援透過正規表示式轉換第三方登入返回的郵箱格式（如將 `user@domain` 轉換為 `user@custom.domain`）
- feat: |OAuth2| 新增 OAuth2 提供商 SVG 圖示支援，管理員可為登入按鈕配置自定義圖示，預置 GitHub、Linux Do、Authentik 模板圖示
- feat: |傳送郵件| 未配置傳送郵件功能時自動隱藏傳送郵件 tab、發件箱 tab 和回覆按鈕

### 問題修復

- fix: |使用者地址| 修復禁止匿名建立時，已登入使用者地址數量限制檢查失效的問題，新增公共函式 `isAddressCountLimitReached` 統一處理地址數量限制邏輯

### 改進

- refactor: |程式碼重構| 提取地址數量限制檢查為公共函式，最佳化程式碼複用性
- perf: |效能最佳化| GET 請求中的地址活動時間更新改為非同步執行，使用 `waitUntil` 不阻塞響應

## v1.2.1

### 問題修復

- fix: |定時任務| 修復定時任務清理報錯 `e.get is not a function`，使用可選鏈安全訪問 Context 方法

### 改進

- style: |AI 提取| 暗色模式下 AI 提取資訊使用更柔和的藍色 (#A8C7FA)，減少視覺疲勞

## v1.2.0

### 不相容變更

- |資料庫| 新增 `source_meta` 欄位，需執行 `db/2025-12-27-source-meta.sql` 更新資料庫或到 admin 維護頁面點選資料庫更新按鈕

### 新功能

- feat: |Admin| 新增管理員賬號頁面，顯示當前登入方式並支援退出登入（僅限密碼登入方式）
- fix: |GitHub Actions| 修復容器映象名需要全部小寫的問題
- feat: |郵件轉發| 新增來源地址正則轉發功能，支援按發件人地址過濾轉發，完全向後相容
- feat: |地址來源| 新增地址來源追蹤功能，記錄地址建立來源（Web 記錄 IP，Telegram 記錄使用者 ID，Admin 後臺標記）
- feat: |郵件過濾| 移除後端 keyword 引數，改為前端過濾當前頁郵件，最佳化查詢效能
- feat: |前端| 地址切換統一為下拉元件，極簡模式支援切換，主頁提供地址管理入口
- feat: |資料庫| 為 `message_id` 欄位新增索引，最佳化郵件更新操作效能，需執行 `db/2025-12-15-message-id-index.sql` 更新資料庫
- feat: |Admin| 維護頁面增加自定義 SQL 清理功能，支援定時任務執行自定義清理語句
- feat: |國際化| 後端 API 錯誤訊息全面支援中英文國際化
- feat: |Telegram| 機器人支援中英文切換，新增 `/lang` 命令設定語言偏好

## v1.1.0

- feat: |AI 提取| 增加 AI 郵件識別功能，使用 Cloudflare Workers AI 自動提取郵件中的驗證碼、認證連結、服務連結等重要資訊
  - 支援優先順序提取：驗證碼 > 認證連結 > 服務連結 > 訂閱連結 > 其他連結
  - 管理員可配置地址白名單（支援萬用字元，如 `*@example.com`）
  - 前端列表和詳情頁展示提取結果
  - 需要配置 `ENABLE_AI_EMAIL_EXTRACT` 環境變數和 AI 繫結
  - 需要執行 `db/2025-12-06-metadata.sql` 檔案中的 SQL 更新 `D1` 資料庫 或者到 admin維護頁面點選資料庫更新按鈕
- feat: |Admin| 維護頁面增加清理 n 天前空郵件的郵箱地址功能
- fix: 修復自定義認證密碼功能異常的問題 (前端屬性名錯誤 & /open_api 介面被攔截)

## v1.0.7

- feat: |Admin| 新增 IP 黑名單功能，用於限制訪問頻率較高的 API
- feat: |Admin| 新增 ASN 組織黑名單功能，支援基於 ASN 組織名稱過濾請求（支援文字匹配和正規表示式）
- feat: |Admin| 新增瀏覽器指紋黑名單功能，支援基於瀏覽器指紋過濾請求（支援精確匹配和正規表示式）

## v1.0.6

- feat: |DB| update db schema add index
- feat: |地址密碼| 增加地址密碼登入功能, 透過 `ENABLE_ADDRESS_PASSWORD` 配置啟用, 需要執行 `db/2025-09-23-patch.sql` 檔案中的 SQL 更新 `D1` 資料庫
- fix: |GitHub Actions| 修復 debug 模式配置，僅當 DEBUG_MODE 為 'true' 時才啟用除錯模式
- feat: |Admin| 賬戶管理頁面新增多選批次操作功能（批次刪除、批次清空收件箱、批次清空發件箱）
- feat: |Admin| 維護頁面增加清理未繫結使用者地址的功能
- feat: 支援針對角色配置不同的繫結地址數量上限, 可在 admin 頁面配置

## v1.0.5

- feat: 新增 `DISABLE_CUSTOM_ADDRESS_NAME` 配置: 禁用自定義郵箱地址名稱功能
- feat: 新增 `CREATE_ADDRESS_DEFAULT_DOMAIN_FIRST` 配置: 建立地址時優先使用第一個域名
- feat: |UI| 主頁增加進入極簡模式按鈕
- feat: |Webhook| 增加白名單開關功能，支援靈活控制訪問許可權

## v1.0.4

- feat: |UI| 最佳化極簡模式主頁, 增加全部郵件頁面功能(刪除/下載/附件/...), 可在 `外观` 中切換
- feat: admin 賬號設定頁面增加 `邮件转发规则` 配置
- feat: admin 賬號設定頁面增加 `禁止接收未知地址邮件` 配置
- feat: 郵件頁面增加 上一封/下一封 按鈕

## v1.0.3

- fix: 修復 github actions 部署問題
- feat: telegram /new 不指定域名時, 使用隨機地址

## v1.0.2

- fix: 修復 oauth2 登入失敗的問題

## v1.0.1

- feat: |UI| 增加極簡模式主頁, 可在 `外观` 中切換
- fix: 修復 oauth2 登入時，default role 不生效的問題

## v1.0.0

- fix: |UI| 修復 User 檢視收件箱，不選擇地址時，關鍵詞查詢不生效
- fix: 修復自動清理任務，時間為 0 時不生效的問題
- feat: 清理功能增加 建立 n 天前地址清理，n 天前未活躍地址清理
- fix: |IMAP Proxy| 修復 IMAP Proxy 伺服器，無法檢視新郵件的問題

## v0.10.0

- feat: 支援 User 檢視收件箱，`/user_api/mails` 介面, 支援 `address` 和 `keyword` 過濾
- fix: 修復 Oauth2 登入獲取 Token 時，一些 Oauth2 需要 `redirect_uri` 引數的問題
- feat: 使用者訪問網頁時，如果 `user token` 在 7 天內過期，自動重新整理
- feat: admin portal 中增加初始化 db 的功能
- feat: 增加 `ALWAYS_SHOW_ANNOUNCEMENT` 變數，用於配置是否總是顯示公告

## v0.9.1

- feat: |UI| support google ads
- feat: |UI| 使用 shadow DOM 防止樣式汙染
- feat: |UI| 支援 URL jwt 引數自動登入郵箱，jwt 引數會覆蓋瀏覽器中的 jwt
- fix: |CleanUP| 修復清理郵件時，清理時間超過 30 天報錯的 bug
- feat: admin 使用者管理頁面: 增加 使用者地址檢視功能
- feat: | S3 附件| 增加 S3 附件刪除功能
- feat: | Admin API| 增加 admin 繫結使用者和地址的 api
- feat: | Oauth2 | Oatuh2 獲取使用者資訊時，支援 `JSONPATH` 表示式

## v0.9.0

- feat: | Worker | 支援多語言
- feat: | Worker | `NO_LIMIT_SEND_ROLE` 配置支援多角色, 逗號分割
- feat: | Actions | build 裡增加 `worker-with-wasm-mail-parser.zip` 支援 UI 部署帶 `wasm` 的 worker

## v0.8.7

- fix: |UI| 修復移動裝置日期顯示問題
- feat: |Worker| 支援透過 `SMTP` 傳送郵件, 使用 [zou-yu/worker-mailer](https://github.com/zou-yu/worker-mailer/blob/main/README_zh-CN.md)

## v0.8.6

- feat: |UI| 公告支援 html 格式
- feat: |UI| `COPYRIGHT` 支援 html 格式
- feat: |Doc| 最佳化部署文件，補充了 `Github Actions 部署文档`，增加了 `Worker 变量说明`

## v0.8.5

- feat: |mail-parser-wasm-worker| 修復 `initSync` 函式呼叫時的 `deprecated` 引數警告
- feat: rpc headers covert & typo (#559)
- fix: telegram mail page use iframe show email (#561)
- feat: |Worker| 增加 `REMOVE_ALL_ATTACHMENT` 和 `REMOVE_EXCEED_SIZE_ATTACHMENT` 用於移除郵件附件，由於是解析郵件的一些資訊會丟失，比如圖片等.

## v0.8.4

- fix: |UI| 修復 admin portal 無收件人郵箱刪除呼叫api 錯誤
- feat: |Telegram Bot| 增加 telegram bot 清理無效地址憑證命令
- feat: 增加 worker 配置 `DISABLE_ANONYMOUS_USER_CREATE_EMAIL` 禁用匿名使用者建立郵箱地址，只允許登入使用者建立郵箱地址
- feat: 增加 worker 配置 `ENABLE_ANOTHER_WORKER` 及 `ANOTHER_WORKER_LIST` ，用於呼叫其他 worker 的 rpc 介面 (#547)
- feat: |UI| 自動重新整理配置儲存到瀏覽器，可配置重新整理間隔
- feat: 垃圾郵件檢測增加存在時才檢查的列表 `JUNK_MAIL_CHECK_LIST` 配置
- feat: | Worker | 增加 `ParsedEmailContext` 類用於快取解析後的郵件內容，減少解析次數
- feat: |Github Action| Worker 部署增加 `DEBUG_MODE` 輸出日誌, `BACKEND_USE_MAIL_WASM_PARSER` 配置是否使用 wasm 解析郵件

## v0.8.3

- feat: |Github Action| 增加自動更新並部署功能
- feat: |UI| admin 使用者設定，支援 oauth2 配置的刪除
- feat: 增加垃圾郵件檢測必須透過的列表 `JUNK_MAIL_FORCE_PASS_LIST` 配置

## v0.8.2

- fix: |Doc| 修復文件中的一些錯誤
- fix: |Github Action| 修復 frontend 部署分支錯誤的問題
- feat: admin 傳送郵件功能
- feat: admin 後臺，賬號配置頁面新增無限傳送郵件的地址列表

## v0.8.1

- feat: |Doc| 更新 UI 安裝的文件
- feat: |UI| 對使用者隱藏郵箱賬號的 ID
- feat: |UI| 增加郵件詳情頁的 `转发` 按鈕

## v0.8.0

- feat: |UI| 隨機生成地址時不超過最大長度
- feat: |UI| 郵件時間顯示瀏覽器時區，可在設定中切換顯示為 UTC 時間
- feat: 支援轉移郵件到其他使用者

## v0.7.6

### 不相容變更

UI 部署 worker 需要點選 Settings -> Runtime, 修改 Compatibility flags, 增加 `nodejs_compat`

![worker-runtime](../../vitepress-docs/docs/public/ui_install/worker-runtime.png)

### 變更

- feat: 支援提前設定 bot info, 降低 telegram 回撥延遲 (#441)
- feat: 增加 telegram mini app 的 build 壓縮包
- feat: 增加是否啟用垃圾郵件檢查 `ENABLE_CHECK_JUNK_MAIL` 配置

## v0.7.5

- fix: 修復 `name` 的校驗檢查

## v0.7.4

- feat: UI 列表頁面增加最小寬度
- fix: 修復 `name` 的校驗檢查
- fix: 修復 `DEFAULT_DOMAINS` 配置為空不生效的問題

## v0.7.3

- feat: worker 增加 `ADDRESS_CHECK_REGEX`, address name 的正規表示式, 只用於檢查，符合條件將透過檢查
- fix: UI 修復登入頁面 tab 啟用圖示錯位
- fix: UI 修復 admin 頁面重新整理彈框輸入密碼的問題
- feat: support `Oath2` 登入, 可以透過 `Github` `Authentik` 等第三方登入, 詳情檢視 [OAuth2 第三方登入](https://temp-mail-docs.awsl.uk/zh/guide/feature/user-oauth2.html)

## v0.7.2

### 不相容變更

`webhook` 的結構增加了 `enabled` 欄位，已經配置了的需要重新在頁面開啟並儲存。

### 變更

- fix: worker 增加 `NO_LIMIT_SEND_ROLE` 配置, 載入失敗的問題
- feat: worker 增加 `# ADDRESS_REGEX = "[^a-z.0-9]"` 配置, 替換非法符號的正規表示式，如果不設定，預設為 [^a-z0-9], 需謹慎使用, 有些符號可能導致無法收件
- feat: worker 最佳化 webhook 邏輯, 支援 admin 配置全域性 webhook, 新增 `message pusher` 整合示例

## v0.7.1

- fix: 修復使用者角色載入失敗的問題
- feat: admin 賬號設定增加來源郵件地址黑名單配置

## v0.7.0

### 不相容變更

DB changes: 增加使用者 `passkey` 表, 需要執行 `db/2024-08-10-patch.sql` 更新 `D1` 資料庫

### 變更

- Docs: Update new-address-api.md (#360)
- feat: worker 增加 `ADMIN_USER_ROLE` 配置, 用於配置管理員使用者角色，此角色的使用者可訪問 admin 管理頁面 (#363)
- feat: worker 增加 `DISABLE_SHOW_GITHUB` 配置, 用於配置是否顯示 github 連結
- feat: worker 增加 `NO_LIMIT_SEND_ROLE` 配置, 用於配置可以無限傳送郵件的角色
- feat: 使用者增加 `passkey` 登入方式, 用於使用者登入, 無需輸入密碼
- feat: worker 增加 `DISABLE_ADMIN_PASSWORD_CHECK` 配置, 用於配置是否禁用 admin 控制檯密碼檢查, 若你的網站只可私人訪問，可透過此禁用檢查

## v0.6.1

- pages github actions && 修復清理郵件天數為 0 不生效 by @tqjason (#355)
- fix: imap proxy server 不支援 密碼 by @dreamhunter2333 (#356)
- worker 新增 `ANNOUNCEMENT` 配置, 用於配置公告資訊 by @dreamhunter2333 (#357)
- fix: telegram bot 新建地址預設選擇第一個域名 by @dreamhunter2333 (#358)

## v0.6.0

### 不相容變更

DB changes: 增加使用者角色表, 需要執行 `db/2024-07-14-patch.sql` 更新 `D1` 資料庫

### 變更

worker 配置檔案新增 `DEFAULT_DOMAINS`, `USER_ROLES`, `USER_DEFAULT_ROLE`, 具體檢視文件 [worker配置](https://temp-mail-docs.awsl.uk/zh/guide/cli/worker.html#%E4%BF%AE%E6%94%B9-wrangler-toml-%E9%85%8D%E7%BD%AE%E6%96%87%E4%BB%B6)

- 移除 `apiV1` 相關程式碼和相關的資料庫表
- 更新 `admin/statistics` api, 新增使用者統計資訊
- 更新地址的規則，只允許小寫+數字，對於歷史的地址在查詢郵件時會進行 `lowercase` 處理
- 增加使用者角色功能，`admin` 可以設定使用者角色(目前可配置每個角色域名和字首)
- admin 頁面搜尋最佳化, 回車自動搜尋, 輸入內容自動 trim

## v0.5.4

- 點選 logo 5 次進入 admin 頁面
- 修復 401 時無法跳轉登入頁面(admin 和 網站認證)

## v0.5.3

- 修復 smtp imap proxy sever 的一些 bug
- 完善使用者/admin 刪除收件箱/發件箱的功能
- admin 可以刪除 發件許可權記錄
- 新增中文郵件別名配置 `DOMAIN_LABELS` [文件](https://temp-mail-docs.awsl.uk/zh/guide/cli/worker.html)
- 移除 `mail channels` 相關程式碼
- github actions 增加 `FRONTEND_BRANCH` 變數用於指定部署的分支 (#324)

## v0.5.1

- 新增 `mail-parser-wasm-worker` 用於 worker 解析郵件, [文件](https://temp-mail-docs.awsl.uk/zh/guide/feature/mail_parser_wasm_worker.html)
- 新增校驗使用者郵箱長度配置 `MIN_ADDRESS_LEN` 和 `MAX_ADDRESS_LEN`
- 修復 `pages function` 未轉發 `telegram` api 問題

## v0.5.0

- UI: 增加本地快取進行地址管理
- worker: 增加 `FORWARD_ADDRESS_LIST` 全域性郵件轉發地址(等同於 `catch all`)
- UI: 多語言使用路由進行切換
- 新增儲存附件到 S3 的功能
- UI: 增加收取郵件列表 `批量删除` 和 `批量下载`

## v0.4.6

- worker 配置檔案新增 `TITLE = "Custom Title"`, 可自定義網站標題
- 修復 KV 未繫結無法刪除地址的問題

## v0.4.5

- UI lazy load 懶載入
- telegram bot 新增使用者全域性推送功能(admin 使用者)
- 增加對 cloudflare verified 使用者傳送郵件
- 增加使用 `resend` 傳送郵件, `resend` 提供 http 和 smtp api, 使用更加方便, 文件: https://temp-mail-docs.awsl.uk/zh/guide/config-send-mail.html

## v0.4.4

- 增加 telegram mini app
- telegram bot 增加 `ubind`, `delete` 指令
- 修復 webhook 多行文字的問題

## v0.4.3

### 不相容變更

配置檔案 `main = "src/worker.js"` 改為 `main = "src/worker.ts"`

### 變更

- `telegram bot`  白名單配置
- `ENABLE_WEBHOOK` 新增 webhook
- UI: admin 頁面使用雙層 tab
- UI: 登入後可直接主頁切換地址
- UI: 發件箱也採用左右分欄顯示(類似收件箱)
- `SMTP IMAP Proxy` 新增發件箱檢視

* feat: telegram bot TelegramSettings && webhook by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/244
* fix build by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/245
* feat: UI changes by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/247
* feat: SMTP IMAP Proxy: add sendbox && UI: sendbox use split view by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/248

## v0.4.2

- 修復 smtp imap proxy sever 的一些 bug
- 修復 UI 介面文字錯誤, 介面增加版本號
- 增加  telegram bot 文件 https://temp-mail-docs.awsl.uk/zh/guide/feature/telegram.html

* fix: imap server by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/227
* fix: Maintenance wrong label by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/229
* feat: add version for frontend && backend by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/230
* feat: add page functions proxy to make response faster by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/234
* feat: add about page by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/235
* feat: remove mailV1Alert && fix mobile showSideMargin by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/236
* feat: telegram bot by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/238
* fix: remove cleanup address due to many table need to be clean by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/240
* feat: docs: Telegram Bot by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/241
* fix: smtp_proxy: cannot decode 8bit && tg bot new random address by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/242
* fix: smtp_proxy: update raise imap4.NoSuchMailbox by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/243

### v0.4.1

- 使用者名稱限制最長30個字元
- 修復 `/external/api/send_mail` 未返回的 bug (#222)
- 新增 `IMAP proxy` 服務，支援 `IMAP` 檢視郵件
- UI 介面增加版本號顯示

* feat: use common function handleListQuery when query by page by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/220
* fix: typos by @lwd-temp in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221
* fix: name max 30 && /external/api/send_mail not return result by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/222
* fix: smtp_proxy_server support decode from mail charset by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/223
* feat: add imap proxy server by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/225
* feat: UI show version by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/226

### 新貢獻者

* @lwd-temp made their first contribution in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/221

## v0.4.0

### 資料庫及不相容變更

新增 user 相關表，用於儲存使用者資訊

- `db/2024-05-08-patch.sql`

### 配置變更

啟用使用者註冊郵箱驗證需要 `KV`

```toml
# kv config for send email verification code
# [[kv_namespaces]]
# binding = "KV"
# id = "xxxx"
```

### 功能變更

- 增加使用者註冊功能，可繫結郵箱地址，繫結後可自動獲取郵箱JWT憑證
- 增加預設以文字顯示郵件，文字和HTML郵箱顯示方式切換按鈕
- 修復 `BUG` 隨機生成的郵箱名字不合法 #211
- `admin` 郵件頁面支援郵件內容搜尋 #210
- 修復刪除地址時郵件未刪除的BUG #213
- UI 增加全域性標籤頁位置配置, 側邊距配置

* feat: update docs by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/204
* feat: add Deploy to Cloudflare Workers button by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/205
* feat: add Deploy to Cloudflare Workers docs by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/206
* feat: add UserLogin by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/209
* feat: admin search mailbox && fix generateName multi dot && user jwt exp in 30 days && UI globalTabplacement && useSideMargin by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/214
* feat: UI check openSettings in Login page by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/215
* feat: UI move AdminContact to common by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/217
* feat: docs by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/218

## v0.3.3

- 修復 Admin 刪除郵件報錯
- UI: 回覆郵件按鈕, 引用原始郵件文字  #186
- 新增傳送郵件地址黑名單
- 新增 `CF Turnstile` 人機驗證配置
- 新增 `/external/api/send_mail` 傳送郵件 api, 使用 body 驗證 #194

## v0.3.2

## What's Changed

- UI: 新增回復郵件按鈕
- 新增定時清理功能，可在 admin 頁面配置（需要在配置檔案啟用定時任務）
- 修復刪除賬戶無反應的問題

* feat: UI: MailBox add reply button by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/187
* feat: add cron auto clean up by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/189
* fix: delete account by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/190

## v0.3.1

### 資料庫變更

新增 `settings` 表，用於儲存通用配置資訊

- `db/2024-05-01-patch.sql`

### 變更

- `ENABLE_USER_CREATE_EMAIL` 是否允許使用者建立郵件
- 允許 admin 建立無字首的郵件
- 新增 `SMTP proxy server`，支援 SMTP 傳送郵件
- 修復某些情況瀏覽器無法載入 `wasm` 時使用 js 解析郵件
- 頁尾新增 `COPYRIGHT`
- UI 允許使用者切換郵件展示模式 `v-html` / `iframe`
- 新增 `admin` 賬戶配置頁面，支援配置使用者註冊名稱黑名單

* feat: support admin create address && add ENABLE_USER_CREATE_EMAIL co… by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/175
* feat: add SMTP proxy server by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/177
* fix: cf ui var is string by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/178
* fix: UI mailbox 100vh to 80vh by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/179
* fix: smtp_proxy_server hostname && add docker image for linux/arm64 by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/180
* fix: some browser do not support wasm by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/182
* feat: add COPYRIGHT by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/183
* feat: UI: add user page: useIframeShowMail && mailboxSplitSize by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/184
* feat: add address_block_list for new address by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/185

## v0.3.0

### 不相容變更

`address` 表的字首將從程式碼中遷移到 db 中，請將下面 sql 中的 `tmp` 替換為你的字首，然後執行。
如果你的資料很重要，請先備份資料庫。

**注意替換字首**

```sql
update
    address
set
    name = 'tmp' || name;
```

### 變更

- `address` 表的字首將從程式碼中遷移到 db 中
- `admin` 賬戶頁面新增收發郵件數量
- `admin` 發件頁面預設顯示全部
- `admin` 發件許可權頁面支援搜尋地址
- `admin` 郵件頁面使用左右分欄 UI

* feat: remove PREFIX logic in db by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/171
* feat: admin page add account mail count && sendbox default all && sen… by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/172
* feat: all mail use MailBox Component by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/173

**Full Changelog**: https://github.com/dreamhunter2333/cloudflare_temp_email/compare/0.2.10...v0.3.0

## v0.2.10

- `ENABLE_USER_DELETE_EMAIL` 是否允許使用者刪除賬戶和郵件
- `ENABLE_AUTO_REPLY` 是否啟用自動回覆
- fetchAddressError 提示改進
- 自動重新整理顯示倒計時

* feat: docs update by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/165
* feat: add ENABLE_USER_DELETE_EMAIL && ENABLE_AUTO_REPLY && modify fetchAddressError i18n && UI: show autoRefreshInterval by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/169

## v0.2.9

- 新增富文字編輯器
- admin 聯絡方式，不配置則不顯示，可配置任意字串 `ADMIN_CONTACT = "xx@xx.xxx"`
- 預設傳送郵件餘額，如果不設定，將為 0 `DEFAULT_SEND_BALANCE = 1`

## v0.2.8

- 允許使用者刪除郵件
- admin 修改發件許可權時郵件通知使用者
- 發件許可權預設 1 條
- 新增 RATE_LIMITER 限流 傳送郵件 和 新建地址
- 一些 bug 修復

- feat: allow user delete mail && notify when send access changed by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/132
- feat: requset_send_mail_access default 1 balance by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/143
- fix: RATE_LIMITER not call jwt by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/146
- fix: delete_address not delete address_sender by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/153
- fix: send_balance not update when click sendmail by @dreamhunter2333 in https://github.com/dreamhunter2333/cloudflare_temp_email/pull/155

## v0.2.7

- Added user interface installation documentation
- Support email DKIM
- Rate limiting configuration for `/api/new_address`

## v0.2.6

- Added admin query outbox page
- Add admin data cleaning page

## 2024-04-12 v0.2.5

- support send email

DB changes:

- `db/2024-04-12-patch.sql`

## 2024-04-10 v0.2.0

### 不相容變更

- remove `ENABLE_ATTACHMENT` config
- use rust wasm to parse email in frontend
- deprecated api moved to `/api/v1`

### Rust 郵件解析器

由於 nodejs 解析 email 的庫有些問題，此版本切換到使用 rust wasm 呼叫 rust 的mail 解析庫

- 速度更快，附件支援好，可以顯示郵件的附件圖片
- 解析支援更多 rfc 規範

Due to some problems with nodejs' email parsing library, this version switches to using rust wasm to call rust's mail parsing library.

- Faster speed, good attachment support, can display attachment images of emails
- Parsing supports more rfc specifications

### 資料庫變更

將 `mails` 表廢棄，新的 `mail` 的 `raw` 文字將直接存入 `raw_mails` 表.
The `mails` table will be discarded, and the `raw` text of the new `mail` will be directly stored in the `raw_mails` table

## Upgrade Step

```bash
git checkout v0.2.0
cd worker
wrangler d1 execute dev  --file=../db/2024-04-09-patch.sql --remote
pnpm run deploy
cd ../frontend
pnpm run deploy
```

注意：對於歷史郵件，請使用部署新網頁檢視舊資料。
Note: For historical messages, use the Deploy New web page to view old data.

```bash
git checkout feature/backup
cd frontend
# 创建一个新的 pages, 用于访问旧数据
pnpm run deploy --project-name temp-email-v1
```

## 2024-04-09 v0.0.0

release v0.0.0

## 2024-04-03

DB changes

- `db/2024-04-03-patch.sql`

Changes:

- add delete account
- add admin panel search

## 2024-01-13

DB changes

- `db/2024-01-13-patch.sql`
