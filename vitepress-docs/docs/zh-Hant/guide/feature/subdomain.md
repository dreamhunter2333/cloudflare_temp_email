# 配置子域名郵箱

::: warning 注意
子域名郵箱傳送郵件可能無法傳送郵件，建議使用主域名郵箱傳送郵件，子域名郵箱僅用於接收郵件。

mail channel 已不被支援，下面參考中僅限收件部分。
:::

參考

- [配置子域名郵箱](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/164#issuecomment-2082612710)

## 建立隨機二級域名地址

如果你已經配置好了基礎域名的收件路由，還可以讓使用者在建立郵箱時，自動生成隨機二級域名地址，例如：

- 基礎域名：`abc.com`
- 建立結果：`name@x7k2p9q1.abc.com`

這適合做收件隔離、降低地址被重複命中的機率。

在 `worker` 變數中增加：

```toml
RANDOM_SUBDOMAIN_DOMAINS = ["abc.com"]
RANDOM_SUBDOMAIN_LENGTH = 8
```

- `RANDOM_SUBDOMAIN_DOMAINS`：允許使用隨機或手動子域名的基礎域名列表
- `RANDOM_SUBDOMAIN_LENGTH`：隨機串長度，範圍 `1-63`，預設 `8`

建立地址 API 需要顯式傳入 `enableRandomSubdomain: true` 才會生成隨機二級域名。前端勾選“啟用隨機二級域名”時會自動傳這個欄位；如果你自己呼叫 `/api/new_address` 或 `/admin/new_address`，也需要在請求體中傳入：

```json
{
  "name": "test",
  "domain": "abc.com",
  "enableRandomSubdomain": true
}
```

`domain` 必須傳 `RANDOM_SUBDOMAIN_DOMAINS` 中配置的基礎域名，例如 `abc.com`。如果要建立 `team.abc.com` 這種指定子域名地址，請不要傳 `enableRandomSubdomain: true`，而是使用下方“直接指定子域名”的流程。

對於 `RANDOM_SUBDOMAIN_DOMAINS` 中的基礎域名，網頁端和管理後臺會提供“普通域名”、
“啟用隨機子域名”和“使用自定義子域名”三種單選模式。自定義模式只需輸入 `team`，前端會組合成 `team.abc.com`。

> [!NOTE]
> 這個功能只是在“建立地址”時自動補一個隨機二級域名。
>
> 當前沒有“全域性強制隨機二級域名”的後端開關；未傳 `enableRandomSubdomain: true` 的 API 呼叫不會自動隨機。

> [!IMPORTANT] 隨機子域名需要 DNS 通配 MX 記錄
> 程式只負責生成 `name@<random>.abc.com` 這樣的地址，**能不能收到郵件完全取決於 DNS / Email Routing 是否覆蓋到 `*.abc.com`**；Cloudflare Email Routing 的子域名配置**不會**從基礎域名繼承。可參考 Cloudflare 的 [Email Routing — Subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/) 文件。
>
> 讓 `*.abc.com` 可投遞有兩種做法：
>
> 1. **DNS 通配 MX 記錄（最簡方案）** — 在 `abc.com` 的 DNS 中，把基礎域名上**現有的每一條 MX 記錄**都複製一份到 `*` 主機名上，**保留每條記錄的 priority 與 target**。這樣 `*.abc.com` 會解析到與 apex 相同的 MX 目標，郵件流向同一個 Cloudflare Email Routing zone，並由 apex 的 Catch-all 規則交給 Worker，**Cloudflare 側不需要額外配置**。
> 2. **Cloudflare 控制檯 “Add subdomain”** — 在 Email Routing 後臺顯式新增該子域名，並單獨配置其 DNS 與 Catch-all 路由規則。這隻覆蓋你新增的那個具體子域名，不適合隨機生成的任意子域名。
>
> 隨機子域名場景下推薦使用 **方案 (1)**。如果不做這一步，隨機子域名功能在前端看起來正常，但實際郵件不會進入 Worker。
>
> 參考 issue：[#1035](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/1035)

## 允許 API 直接指定其他子域名

如果基礎域名不在 `RANDOM_SUBDOMAIN_DOMAINS` 中，但仍希望 API 呼叫方直接指定
`team.abc.com` 這種子域名，可以開啟：

```toml
ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH = true
```

開啟後，只要允許域名裡包含基礎域名 `abc.com`，那麼：

- `name@team.abc.com`
- `name@dev.team.abc.com`

都可以透過 `/api/new_address` 或 `/admin/new_address` 建立。

> [!NOTE]
> 這個開關只放寬建立地址 API 的域名校驗，不會改動前端的域名範圍，也不會自動建立 Cloudflare 側的子域名郵箱路由。
>
> 如果你在管理後臺裡儲存過這個開關，後續也可以透過“跟隨環境變數”把它恢復到未設定狀態，再重新回退到 env 預設值。
