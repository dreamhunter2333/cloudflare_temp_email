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

## 寫信、回覆與轉發 {#compose-reply-and-forward}

- 在 **寫郵件** 中選擇發件郵箱，填寫收件人、主題和正文，可選擇純文字或 HTML。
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
- 主信箱和極簡模式預設以上一頁和下一頁翻閱郵件。在**外觀**開啟**顯示郵件總數**後，頁面會請求 `count`，根據傳回的總數恢復原有的頁碼控制項。舊版 Worker 傳回 `count` 時也會使用相同的分頁方式。此偏好儲存在目前的瀏覽器，僅適用於這兩個畫面。
- 極簡模式適合緊湊閱讀。
- HTML 郵件的樣式與網頁介面隔離顯示。

[![閱讀佈局、正文預覽和重新整理間隔設定](/screenshots/appearance-zh.webp)](/screenshots/appearance-zh.webp)

[![極簡模式下的單封郵件](/screenshots/simple-zh.webp)](/screenshots/simple-zh.webp)
