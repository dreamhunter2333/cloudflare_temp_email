# 前端變數說明

前端配置會公開在瀏覽器中，請勿填寫密碼、API 金鑰等敏感資訊。

## 配置方式

### ENV

透過 CLI 部署時，將變數寫入 `frontend/.env.prod`；Worker Assets 或 Page Functions 部署寫入 `frontend/.env.pages.local`。透過 GitHub Actions 的 `Deploy Frontend` workflow 部署時，將相同內容寫入 Repository Secret `FRONTEND_ENV`；`Deploy Frontend with page function` workflow 不讀取該 Secret。

```ini
VITE_API_BASE=https://temp-email-api.example.com
VITE_DEFAULT_LANG=en
```

完整步驟請檢視 [CLI 部署](/zh-Hant/guide/cli/pages) 和 [GitHub Actions 部署](/zh-Hant/guide/actions/github-action)。

### index.html

使用構建好的前端 ZIP 時，可以編輯 `index.html` 中的 `app-config`。欄位名不帶 `VITE_` 字首：

```html
<script id="app-config" type="application/json">
{
  "API_BASE": "https://temp-email-api.example.com",
  "DEFAULT_LANG": "en"
}
</script>
```

`app-config` 中存在的欄位會覆蓋建置時的環境變數。例如設定 `"API_BASE": ""` 會使請求採用同源地址，不會回退到 `VITE_API_BASE`。若要使用建置值，請移除 `API_BASE` 欄位或整個 `app-config`。完整流程請參考[手動部署 ZIP](/zh-Hant/guide/ui/pages)。

## 變數列表

沒有所有部署方式都必須配置的前端變數。`VITE_API_BASE` 僅在前後端分離、前端需要直接請求 Worker 域名時配置；Worker Assets 或 Page Functions 等同域部署應留空。

| ENV 變數 | `app-config` 欄位 | 是否必須 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- | --- | --- |
| `VITE_API_BASE` | `API_BASE` | 視部署方式 | 文字 | 空 | 以 `https://` 開頭的後端 API 根地址，不要帶結尾 `/`；空值表示使用同域 API |
| `VITE_DEFAULT_LANG` | `DEFAULT_LANG` | 否 | 文字 | `zh` | 預設語言，支援 `zh`、`zh-Hant`、`en`、`es`、`pt-BR`、`ja`、`de`、`ar`、`fr`、`ru`、`it` |
| `VITE_CF_WEB_ANALY_TOKEN` | `CF_WEB_ANALY_TOKEN` | 否 | 文字 | 空 | Cloudflare Web Analytics Token |
| `VITE_IS_TELEGRAM` | `IS_TELEGRAM` | 否 | 布林值 | `false` | 是否啟用 Telegram Mini App，詳見 [Telegram 配置](/zh-Hant/guide/feature/telegram) |
| `VITE_GOOGLE_AD_CLIENT` | `GOOGLE_AD_CLIENT` | 否 | 文字 | 空 | Google AdSense Client ID，詳見 [Google Ads 配置](/zh-Hant/guide/feature/google-ads) |
| `VITE_GOOGLE_AD_SLOT` | `GOOGLE_AD_SLOT` | 否 | 文字 | 空 | Google AdSense Slot ID，詳見 [Google Ads 配置](/zh-Hant/guide/feature/google-ads) |
