# mail-parser-wasm-worker

> [!NOTE]
> 如果你使用了 webhook 轉發，或者 telegram bot 接受郵件，但是郵件內容是亂碼，或者無法解析，你對解析的需要更高的要求，可以使用這個功能。

## UI 部署

1. 下載 [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. 回到 `Overview`，找到剛剛建立的 worker，點選 `Edit Code`, 刪除原來的檔案，上傳 `worker.js` 和 `wasm` 字尾的檔案, 點選 `Deploy`

    > [!NOTE]
    > 上傳需要先點選左側選單的 Explorer,
    > 在檔案列表的視窗裡點選滑鼠右鍵，在右鍵選單裡找到 `Upload`,
    > 請參考下面的截圖
    >
    > 參考: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker2](/ui_install/worker-2.png)
    ![worker-upload](/ui_install/worker-upload.png)

## CLI 部署

### 修改程式碼

在倉庫根目錄應用釋出工作流使用的同一份解析器補丁。

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

每次檢出只需應用一次補丁。請在倉庫根目錄執行第二段命令安裝依賴。若補丁已經應用但安裝失敗，只需重試第二段。

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### 部署

```bash
cd worker && pnpm run deploy
```
