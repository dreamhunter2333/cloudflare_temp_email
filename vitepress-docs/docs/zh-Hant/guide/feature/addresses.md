# 郵箱地址 {#mailbox-addresses}

## 建立和重新開啟郵箱 {#create-and-reopen-a-mailbox}

- 在郵箱入口選擇允許的域名，可生成或填寫名稱。
- 按站點配置，還可選擇子域名或過期時間。
- 儲存郵箱憑證，或設定郵箱密碼，以便下次登入。
- 管理員可以在後臺單個或批次建立地址。

[登入方式](../login) · [子域名郵箱](./subdomain) · [建立地址 API](./new-address-api)

啟用 `ENABLE_ADDRESS_PASSWORD` 後才可使用郵箱密碼。在僅密碼登入模式下，會話令牌有效期為 30 天，續期可延長。請儲存郵箱密碼，以便令牌過期後重新登入。

[![登入單個郵箱或建立新地址](/screenshots/mailbox-login-zh.webp)](/screenshots/mailbox-login-zh.webp)

[![管理後臺的郵箱地址建立表單](/screenshots/create-zh.webp)](/screenshots/create-zh.webp)

## 郵箱設定 {#mailbox-settings}

- 開啟 **郵箱設定**，可以檢視當前可用憑證、修改郵箱密碼、清空收件箱或發件箱。
- 站點允許時也可刪除郵箱。
- 清空郵件或刪除地址都會影響已存資料。

[郵箱 API 與會話續期](./mail-api) · [刪除地址](./delete-address)

[![郵箱憑證、密碼和清理操作入口](/screenshots/mailbox-settings-zh.webp)](/screenshots/mailbox-settings-zh.webp)
