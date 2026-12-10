# 管理後臺指南

透過管理員密碼或具有管理員角色的賬號進入 `/admin`。[管理入口與許可權](./admin)

## 郵箱、使用者與角色 {#mailboxes-users-and-roles}

- 在 **郵箱管理** 中查詢或排序地址、檢視郵件數量、批次建立和管理郵箱。
- **郵件** 分割槽可檢視收件、未知地址郵件和已傳送郵件。
- 在發信許可權設定中開放或限制傳送。

[郵箱管理與批次匯出](./admin) · [發信配置](../config-send-mail)

[![管理員郵箱列表與各地址的操作入口](/screenshots/addresses-zh.webp)](/screenshots/addresses-zh.webp)

- 在 **使用者** 中檢視賬號繫結的郵箱、分配角色或管理訪問許可權。
- 角色配額控制使用者可繫結的地址數量，Worker 配置還可按角色限制域名和字首。

[使用者管理](./admin-user-management) · [Worker 變數](../worker-vars)

[![後臺使用者列表](/screenshots/users-zh.webp)](/screenshots/users-zh.webp)

[![為兩種示例角色分別設定郵箱數量上限](/screenshots/roles-zh.webp)](/screenshots/roles-zh.webp)

- 在 **使用者** 的 OAuth2 設定中新增服務提供方，並配置回撥地址。

[OAuth2 配置](./user-oauth2)

[![OAuth2 第三方登入配置](/screenshots/oauth-zh.webp)](/screenshots/oauth-zh.webp)

## 防濫用與 AI 配置 {#abuse-controls-and-ai}

- 郵箱管理提供 IP 和 ASN 限制、瀏覽器指紋遮蔽、請求限流和發信許可權控制。
- 站點還可以配置訪問密碼、Turnstile、反垃圾規則和轉發條件。

[後臺訪問控制](./admin) · [Worker 配置](../worker-vars) · [接收郵件發件人遮蔽](./admin#received-email-sender-blocklist)

[![IP 訪問控制與請求限制設定](/screenshots/access-zh.webp)](/screenshots/access-zh.webp)

白名單限制 Workers AI 識別，以及站點模型的摘要和翻譯。未命中白名單的郵箱仍可使用本地驗證碼規則，AI 模式也會回退到這些規則。

[AI 配置指南](./ai-extract)

[![AI 郵件識別的地址白名單](/screenshots/ai-zh.webp)](/screenshots/ai-zh.webp)

## 兌換碼 {#redemption-codes}

- 選擇權益型別，批次生成兌換碼，按需查詢、停用或匯出。
- 使用者可以在領取前先查詢權益。

[兌換碼指南](./redeem-code)

[![兌換碼型別和批次管理操作](/screenshots/redeem-zh.webp)](/screenshots/redeem-zh.webp)

## 資料庫、統計與清理 {#database-statistics-and-cleanup}

- **快速設定 → 資料庫** 顯示當前和程式碼所需的資料庫版本。
- 需要時可從此處初始化或升級 Schema。
- 選擇 D1 計劃後可檢視容量佔用。
- 地址過期或郵件原文分片儲存等可選功能可能要求先遷移資料庫。

[D1 配置](../ui/d1) · [Worker 功能開關](../worker-vars)

[![資料庫版本與 D1 容量佔用](/screenshots/database-zh.webp)](/screenshots/database-zh.webp)

- **統計** 顯示郵件、地址與賬號總數及每日趨勢。
- 切換日期範圍可以檢視收信、發信、註冊和新建郵箱數量的變化。

[統計說明](./admin)

[![基於示例資料的統計卡片和每日趨勢](/screenshots/statistics-zh.webp)](/screenshots/statistics-zh.webp)

- 在 **維護** 中選擇清理類別和天數，核對後再立即執行或開啟自動清理。
- 定時執行需配置 Worker cron 觸發器。
- 策略涵蓋舊郵件、不活躍及未繫結地址、過期地址等。

[定時任務配置](../worker-vars)

[![手動與定時清理的條件設定](/screenshots/cleanup-zh.webp)](/screenshots/cleanup-zh.webp)
