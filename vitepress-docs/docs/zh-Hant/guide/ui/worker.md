# Cloudflare workers 後端

> [!warning] 注意
> `worker.dev` 域名在中國無法訪問，請自定義域名

1. 點選 `Compute (Workers)` -> `Workers & Pages` -> `Create`

    ![create worker](/ui_install/worker_home.png)

2. 選擇 `Worker`，點選 `Create Worker`, 修改名稱然後點選 `Deploy`

    ![worker1](/ui_install/worker-1.png)
    ![worker2](/ui_install/worker-2.png)

3. 回到 `Workers & Pages`，找到剛剛建立的 Worker，點選 `Settings` -> `Runtime`，確認相容日期。

    ![worker-runtime](/ui_install/worker-runtime.png)

    > [!NOTE]
    > 相容日期為 `2026-08-04` 或更晚時，Cloudflare 預設啟用 Node.js 相容，無需手動新增 `nodejs_compat`。如果現有 Worker 使用更早的相容日期，請在測試後更新相容日期，或繼續手動新增 `nodejs_compat`；已有配置無需專門刪除該標記。
    >
    > 較早的相容日期又沒有該標記時，常見錯誤是 `No such module "path"`、`No such module "node:stream"`，前端也可能只顯示 `Network Error`。參見 [Cloudflare Node.js compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/)。

4. 下載 [worker.js](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker.js)

5. 回到 `Overview`，找到剛剛建立的 worker，點選 `Edit Code`, 刪除原來的檔案，上傳 `worker.js`, 點選 `Deploy`

    > [!NOTE]
    > 上傳需要先點選左側選單的 Explorer,
    > 在檔案列表的視窗裡點選滑鼠右鍵，在右鍵選單裡找到 `Upload`,
    > 請參考下面的截圖。不要在編輯器中手動建立 `\worker.js` 這類帶反斜槓的路徑；如果儲存時報 `No file system handle registered (\worker.js)`，請回到 Explorer 檔案列表右鍵上傳根目錄的 `worker.js`，然後再點選 `Deploy`。
    >
    > 參考: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker3](/ui_install/worker-3.png)

    ![worker-upload](/ui_install/worker-upload.png)

6. 點選 `Settings` -> `Variables and Secrets`, 如圖所示新增變數

    ![worker-var](/ui_install/worker-var.png)

    > [!NOTE] 注意
    > 更多變數的配置請檢視 [worker變數說明](/zh-Hant/guide/worker-vars)
    >
    > 注意字串格式的變數的最外層的引號是不需要的
    >
    > 對於 `USER_ROLES` 請配置為此格式 `[{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"vip","prefix":"vip"},{"domains":["awsl.uk","dreamhunter2333.xyz"],"role":"admin","prefix":""}]`

    建議配置的變數列表

    | 變數名                     | 型別        | 說明                                       | 示例                                 |
    | -------------------------- | ----------- | ------------------------------------------ | ------------------------------------ |
    | `PREFIX`                   | 文字        | 新建郵箱名稱預設字首，不需要字首可不配置   | `tmp`                                |
    | `DOMAINS`                  | JSON        | 用於臨時郵箱的所有域名, 支援多個域名       | `["awsl.uk", "dreamhunter2333.xyz"]` |
    | `JWT_SECRET`               | 文字/Secret | 用於生成 jwt 的金鑰, jwt 用於登入以及鑑權  | `xxx`                                |
    | `ADMIN_PASSWORDS`          | JSON        | admin 控制檯密碼, 不配置則不允許訪問控制檯 | `["123", "456"]`                     |
    | `ENABLE_USER_CREATE_EMAIL` | 文字/JSON   | 是否允許使用者建立郵箱, 不配置則不允許       | `true`                               |
    | `ENABLE_USER_DELETE_EMAIL` | 文字/JSON   | 是否允許使用者刪除郵件, 不配置則不允許       | `true`                               |

    用 `openssl rand -hex 32` 生成隨機的 `JWT_SECRET`。啟用管理員密碼登入時，請為 `ADMIN_PASSWORDS` 設定自己的密碼。

7. 點選 `Settings` -> `Bindings`, 點選 `Add Binding`, 名稱如圖，選擇剛剛建立的 D1 資料庫，點選 `Add Binding`

    > [!NOTE] 重要
    > 注意此處 `D1 Database` 的繫結名稱必須為 `DB`，必須是大寫。繫結名寫成 `db`、`DATABASE` 或其他值時，`/open_api/settings`、`/admin/*` 等介面會異常，前端常見表現是頁面初始化報 `map` 錯誤或 `Network Error`。

    ![worker-bindings](/ui_install/worker-bindings.png)

    ![worker-d1-1](/ui_install/worker-d1-1.png)

    ![worker-d1-2](/ui_install/worker-d1-2.png)

8. 點選 `Settings` -> `Triggers`, 這裡可以新增自己的域名，你也可以使用自動生成的 `*.workers.dev` 的域名。記錄下這個域名，後面部署前端會用到。

    > [!NOTE]
    > 開啟 `worker` 的 `url`，如果顯示 `OK` 說明部署成功
    >
    > 開啟 `/health_check`，如果顯示 `OK` 說明部署成功
    >
    > 開啟 `/open_api/settings`，如果返回 JSON，說明前端初始化依賴的公開配置介面可用。部署 Pages 前建議先確認這個地址正常。

    ![worker3](/ui_install/worker-3.png)

9. 如果你要啟用註冊使用者功能，並需要傳送郵件驗證，則需要建立 `KV` 快取, 不需要可跳過此步驟

    > [!NOTE] 重要
    > 如果你要啟用註冊使用者功能，並需要傳送郵件驗證，則需要建立 `KV` 快取, 不需要可跳過此步驟
    >
    > 注意此處 `KV` 的繫結名稱必須為 `KV`

    點選 `Storage & Databases` -> `KV` -> `Create Namespace`, 如圖，點選 `Create Namespace`

    ![worker-kv](/ui_install/worker-kv.png)

    ![worker-kv-0](/ui_install/worker-kv-0.png)

    然後點選 `Settings` -> `Bindings`, 點選 `Add Binding`, 名稱如圖，選擇剛剛建立的 KV,點選 `Add Binding`

    ![worker-bindings](/ui_install/worker-bindings.png)

    ![worker-kv-1](/ui_install/worker-kv-1.png)

    ![worker-kv-2](/ui_install/worker-kv-2.png)

10. Telegram Bot 配置

    > [!NOTE]
    > 如果不需要 Telegram Bot, 可跳過此步驟

    請先建立一個 Telegram Bot，然後獲取 `token`，將 `token` 新增到 `Variables and Secrets` 中, 變數名稱: `TELEGRAM_BOT_TOKEN`

11. 如果你想要使用 admin 頁面中的定時任務清理郵件，需要到 `Settings` -> `Trigger Events` -> `Cron Triggers` 中新增定時任務.

    > [!NOTE]
    > 選擇 `cron` 表示式，輸入 `0 0 * * *`（此表示式表示每天午夜執行），點選 `Add` 增加。請根據您的需求調整此表示式。
    >
    > 只在 admin 頁面開啟自動清理配置還不夠，必須新增 Cron Trigger 後 Worker 的 `scheduled` 事件才會執行。D1 到達容量上限後會出現 `D1_ERROR: Exceeded maximum DB size`，新郵件無法繼續寫入，表現為“突然收不到郵件；刪除幾封後恢復”。

測試收件前，請開啟郵件路由並將 Catch-all 規則指向已部署的 Worker。[配置郵件路由](../email-routing)
