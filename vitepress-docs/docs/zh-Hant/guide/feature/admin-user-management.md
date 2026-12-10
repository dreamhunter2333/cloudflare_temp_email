# Admin 使用者相關

## 使用者管理頁面

![admin-user-management](/feature/admin-user-management.png)

## 使用者設定

此處配置使用者註冊及郵件驗證；關閉註冊不會關閉已有使用者登入

![admin-user-page](/feature/admin-user-page.png)

## 禁用使用者系統

在 Worker 中設定 `DISABLE_USER_SYSTEM = true` 可關閉整個使用者系統：所有 `/user_api/*` 介面統一返回 403，已有使用者管理員令牌不再用於後臺鑑權，前端隱藏使用者中心、使用者管理及使用者設定等使用者介面。預設不配置時保持原有行為。

匿名郵箱和管理員密碼登入仍可使用；請不要同時開啟 `DISABLE_ANONYMOUS_USER_CREATE_EMAIL`，否則將無法自助建立郵箱。關閉使用者系統不會刪除已有使用者或郵箱資料。
