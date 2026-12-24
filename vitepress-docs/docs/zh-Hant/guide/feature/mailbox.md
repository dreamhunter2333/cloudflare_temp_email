# 郵箱使用指南

## 收信與查詢郵件 {#read-and-find-mail}

- 進入 **郵箱 → 收件箱**，選擇一封郵件即可閱讀。
- 透過發件人、標題和預覽區分相似郵件。
- 篩選框只篩選當前頁，舊郵件可翻頁查詢。
- 可開啟自動重新整理，也可透過批次操作選擇多封郵件。
- 站點啟用已讀狀態後，可以在郵件選單中標記已讀或未讀。

[![收件列表、當前郵件和閱讀工具欄](/screenshots/inbox-zh.webp)](/screenshots/inbox-zh.webp)

- 在閱讀區開啟 **更多** 檢視郵件操作。
- 站點開啟郵件 AI 後，可生成摘要、在原處翻譯正文，或切回原文。
- 自動提取驗證碼和連結另有配置。

[AI 識別、摘要與翻譯](./ai-extract)

## 新郵件通知 {#web-push}

透過 HTTPS 進入信箱設定，主動啟用「新郵件通知」後才會要求通知權限。iOS/iPadOS 16.4 以上請先將網站加入主畫面並從那裡開啟。每個信箱僅通知最後啟用的裝置。通知顯示主旨、寄件者和已擷取的驗證碼或內文預覽，鎖定畫面也可能顯示。點選即可開啟該郵件，未送達的推播最多保留一小時。

將 D1 升級至 `v0.0.13`。使用 `npx web-push generate-vapid-keys` 產生金鑰，透過 `wrangler secret put VAPID_PRIVATE_KEY` 儲存私鑰。 `ENABLE_WEB_PUSH=true` · `VAPID_PUBLIC_KEY` · `VAPID_SUBJECT=mailto:admin@example.com`

綁定最長有效 180 天，不超過信箱及瀏覽器訂閱的期限。在最後 30 天內再次開啟信箱會自動續期。關閉單一信箱的通知不會影響此裝置上的其他信箱。

## 寫信、回覆與轉發 {#compose-reply-and-forward}

- 在 **寫郵件** 中選擇發件郵箱，填寫收件人、主題和正文，可選擇純文字或 HTML。
- 開啟 **郵件範本**，輸入名稱後選擇 **儲存範本**。使用相同名稱可更新範本，套用時會保留寄件者和收件者。
  - 範本的主旨、內文和格式只會儲存在目前的瀏覽器中，每個信箱都有獨立的範本清單。刪除信箱後以相同地址重新建立，新信箱不會繼承舊範本。管理後台的範本也會分開儲存。
  - 登出或在伺服器上刪除信箱後，本機副本仍會保留。可按一下 **刪除範本** 逐一移除。若要清除已刪除信箱的遺留副本，可在瀏覽器中清除此網站的資料，這也會清除本站的所有範本和其他本機資料。
- 閱讀郵件時可直接回復或轉發，傳送後在 **發件箱** 檢視。
- 站點需配置發信方式，當前郵箱也需具備傳送許可權。

[配置傳送郵件](../config-send-mail) · [傳送郵件 API](./send-mail-api)

[![寫郵件頁面的發信地址、剩餘額度和正文編輯器](/screenshots/compose-zh.webp)](/screenshots/compose-zh.webp)

## 附件 {#attachments}

- 開啟郵件可檢視附件、預覽支援的圖片。
- 管理員配置 S3 或 R2 後，可從郵件中儲存附件，再到 **S3 附件** 頁下載或刪除儲存副本。

[儲存配置及圖解](./s3-attachment)

[![已儲存的附件及下載、刪除操作](/screenshots/attachments-zh.webp)](/screenshots/attachments-zh.webp)

## 自動回覆 {#automatic-replies}

- 開啟 **自動回覆**，啟用後填寫名稱、主題和回覆內容，然後儲存。
- 發件人過濾留空會匹配全部發件人，也可填寫字首或正規表示式。
- 新到且匹配的郵件會觸發回覆。

先在 Worker 中啟用 `ENABLE_AUTO_REPLY` 再設定郵箱規則。正規表示式用斜槓包住，例如 `/@example\.com$/`。

自動回覆要求來信帶有 Message-ID。內部轉發副本不會觸發目標郵箱的自動回覆。

[![自動回覆表單與發件人過濾條件](/screenshots/auto-reply-zh.webp)](/screenshots/auto-reply-zh.webp)

## 外觀與閱讀佈局 {#appearance-and-reading-layout}

- 頁首可切換主題和語言。
- 開啟 **外觀** 可調整雙欄寬度、全寬列表、正文預覽行數和重新整理間隔。
- 主信箱和極簡模式預設使用上一頁／下一頁。開啟**外觀**中的**顯示總頁數**後，桌面版主信箱顯示頁碼按鈕，行動版主信箱顯示頁碼輸入框和總頁數；極簡模式仍使用上一頁／下一頁，有多封郵件時會顯示目前位置和總數。舊版 Worker 傳回 `count` 時也沿用上述行為。設定只儲存在目前的瀏覽器。
- 極簡模式適合緊湊閱讀。
- HTML 郵件的樣式與網頁介面隔離顯示。

[![閱讀佈局、正文預覽和重新整理間隔設定](/screenshots/appearance-zh.webp)](/screenshots/appearance-zh.webp)

[![極簡模式下的單封郵件](/screenshots/simple-zh.webp)](/screenshots/simple-zh.webp)
