# Miuix 三欄信箱

Miuix 將信箱導覽、郵件清單與內文並排顯示，提供整合收件匣與獨立管理頁面（`/admin`）。介面支援簡體中文和英文。

[![Miuix 三欄信箱](/screenshots/miuix_frontend.webp)](/screenshots/miuix_frontend.webp)

## Cloudflare Pages

沿用現有的 Worker，或依照[快速開始](./quick-start)部署後端。在 Cloudflare Pages 建立專案並匯入存放庫，填入以下設定：

- 根目錄：`miuix_frontend`
- 建置指令：`npm run build`
- 輸出目錄：`dist`
- 環境變數：`VITE_API_BASE=https://your-backend.example.com`

將範例網址換成後端的 HTTPS 網址（不含 `/api`）。部署後，在瀏覽器開發人員工具中開啟「網路」面板，重新整理首頁，確認送往後端的 `/open_api/settings` 請求傳回 HTTP 200 和 JSON 資料。
