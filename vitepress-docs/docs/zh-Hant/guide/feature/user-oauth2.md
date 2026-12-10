# OAuth2 第三方登入

> [!WARNING] 注意
> 第三方登入會自動使用使用者郵箱註冊賬號(郵箱相同將視為同一賬號)
>
> 此賬號和註冊的賬號相同, 也可以透過忘記密碼設定密碼

## 在第三方平臺註冊 OAuth2

### GitHub

- 請先建立一個 OAuth App，然後獲取 `Client ID` 和 `Client Secret`
- 預設 GitHub 模板使用 `https://api.github.com/user` 作為使用者資訊介面，並讀取返回 JSON 的 `email` 欄位。GitHub 賬號如果隱藏公開郵箱，該欄位會是 `null`，登入會返回 `[400]: 从 Oauth2 提供商获取用户邮箱失败`。
- 解決方式是在 GitHub 個人資料中設定公開郵箱，或改成能返回郵箱的介面/提供商；如果返回值不是標準郵箱，可以使用下方“郵箱格式轉換”。

如果不想公開 GitHub 郵箱，可以改用 GitHub 郵箱列表介面：

| 欄位 | 值 |
|------|----|
| User Info URL | `https://api.github.com/user/emails` |
| User Email Key | `$[?(@.primary==true)].email` |
| Scope | `user:email` |

若使用 `https://api.github.com/user` 和 `User Email Key = email`，請在 GitHub 個人資料中選擇公開郵箱。如果介面返回 `email: null`，請改用上面的 `/user/emails` 配置。

參考 [Creating an OAuth App](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)

### Linux Do

- 在 [Linux Do Connect](https://connect.linux.do/) 建立應用獲取 `Client ID` 和 `Client Secret`
- Linux Do 返回的是使用者 ID 而非郵箱，需要啟用郵箱格式轉換功能

### Authentik

- [Authentik OAuth2 Provider](https://docs.goauthentik.io/docs/providers/oauth2/)

## Admin 後臺配置 OAuth2

![oauth2](/feature/oauth2.png)

### 配置欄位說明

| 欄位 | 說明 |
|------|------|
| Name | OAuth2 提供商名稱，顯示在登入頁面 |
| Client ID | OAuth2 應用 ID |
| Client Secret | OAuth2 應用金鑰 |
| Authorization URL | OAuth2 授權端點 |
| Access Token URL | 獲取 Access Token 的端點 |
| Access Token Params Format | Token 請求格式：`json` 或 `urlencoded` |
| User Info URL | 獲取使用者資訊的端點 |
| User Email Key | 使用者資訊中郵箱欄位的 key，支援 JSONPath (如 `$[0].email`) |
| Redirect URL | OAuth2 回撥地址 |
| Scope | OAuth2 許可權範圍 |

`Redirect URL` 必須和第三方平臺 OAuth App 中配置的回撥地址完全一致。前端預設回撥路徑為：

```text
https://你的前端域名/user/oauth2/callback
```

如果你的站點使用語言字首路由，也仍然建議在 OAuth 平臺中配置無語言字首的回撥地址，避免不同語言路徑導致回撥不一致。

### 郵箱格式轉換

當 OAuth2 返回的不是標準郵箱格式時（如返回使用者 ID），可以啟用郵箱格式轉換功能。

| 欄位 | 說明 |
|------|------|
| Enable Email Format | 啟用郵箱格式轉換 |
| Email Regex Pattern | 正規表示式，用於匹配原始值，使用捕獲組 `()` |
| Replace Template | 替換模板，使用 `$1`、`$2` 等引用捕獲組 |

**示例：**

| 場景 | 原始值 | 正規表示式 | 替換模板 | 結果 |
|------|--------|-----------|----------|------|
| ID 轉郵箱 | `12345` | `^(.+)$` | `linux_do_$1@oauth.linux.do` | `linux_do_12345@oauth.linux.do` |
| 換域名 | `john@old.com` | `^(.+)@old\.com$` | `$1@new.com` | `john@new.com` |
| 提取使用者名稱 | `john@corp.com` | `^(.+)@.*$` | `$1@mymail.com` | `john@mymail.com` |

### 郵件地址白名單

啟用後，只有指定域名的郵箱才能登入。

## 測試使用者登入頁面

![oauth2 login](/feature/oauth2-login.png)
