# 登入入口與憑據

前端的三個入口對應不同物件，使用的憑據也不同：

| 入口 | 用途 | 登入憑據 |
|------|------|----------|
| `/`（或 `/:lang/`） | 開啟單個郵箱，檢視收件箱、發件箱和郵箱設定 | 郵箱會話 Token（Address JWT）；啟用 `ENABLE_ADDRESS_PASSWORD` 後也可使用郵箱密碼；再同時啟用 `ADDRESS_PASSWORD_LOGIN_ONLY` 後，登入頁僅提供郵箱密碼登入 |
| `/user`（或 `/:lang/user`） | 登入使用者中心，管理一個使用者賬號下繫結的多個郵箱 | 未啟用 `DISABLE_USER_SYSTEM` 時可用；使用使用者賬號郵箱與密碼、Passkey 或已配置的 OAuth2 |
| `/admin`（或 `/:lang/admin`） | 進入管理後臺 | `ADMIN_PASSWORDS`；未啟用 `DISABLE_USER_SYSTEM` 時，也可使用具有 `ADMIN_USER_ROLE` 的使用者賬號 |

使用者賬號的登入郵箱不會自動成為收發郵件的郵箱地址。登入使用者中心後，可在“收件箱”頁籤檢視郵件；如需直接開啟單個郵箱，可從郵箱列表選擇“進入郵箱”。只登入某個郵箱也不會自動登入使用者中心。
