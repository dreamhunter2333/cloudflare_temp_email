# 給網頁增加 Google Ads

Google Ads 使用以下兩個變數，具體值請參考 [Google AdSense](https://www.google.com/adsense/start/)：

```ini
VITE_GOOGLE_AD_CLIENT=ca-pub-123456
VITE_GOOGLE_AD_SLOT=123456
```

任意一個變數為空時都不會載入廣告。變數型別和預設值請檢視 [前端變數說明](/zh-Hant/guide/frontend-vars)。

## CLI 部署

在 `frontend/.env.prod` 中新增上述兩個變數，然後重新構建並部署：

```bash
pnpm build --emptyOutDir
# 第一次部署会提示创建项目, production 分支请填写 production
pnpm run deploy
```

完整步驟請檢視 [CLI 部署前端](/zh-Hant/guide/cli/pages)。

## GitHub Actions 部署

在已有的 `FRONTEND_ENV` Secret 中新增上述兩個變數，然後重新執行 `Deploy Frontend` workflow。

完整步驟請檢視 [GitHub Actions 部署](/zh-Hant/guide/actions/github-action)。

## 手動 ZIP 部署

編輯壓縮包中 `index.html` 的 `app-config`，使用不帶 `VITE_` 字首的欄位名：

```html
<script id="app-config" type="application/json">
{
  "GOOGLE_AD_CLIENT": "ca-pub-123456",
  "GOOGLE_AD_SLOT": "123456"
}
</script>
```

完整步驟請檢視 [手動 ZIP 部署](/zh-Hant/guide/ui/pages)。
