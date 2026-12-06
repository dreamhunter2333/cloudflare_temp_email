# 邮箱地址 {#mailbox-addresses}

## 创建和重新打开邮箱 {#create-and-reopen-a-mailbox}

- 在邮箱入口选择允许的域名，可生成或填写名称。
- 按站点配置，还可选择子域名或过期时间。
- 保存邮箱凭证，或设置邮箱密码，以便下次登录。
- 管理员可以在后台单个或批量创建地址。

[登录方式](../login) · [子域名邮箱](./subdomain) · [创建地址 API](./new-address-api)

启用 `ENABLE_ADDRESS_PASSWORD` 后才可使用邮箱密码。在仅密码登录模式下，会话令牌有效期为 30 天，续期可延长。请保存邮箱密码，以便令牌过期后重新登录。

[![登录单个邮箱或创建新地址](/screenshots/mailbox-login-zh.webp)](/screenshots/mailbox-login-zh.webp)

[![管理后台的邮箱地址创建表单](/screenshots/create-zh.webp)](/screenshots/create-zh.webp)

## 邮箱设置 {#mailbox-settings}

- 打开 **邮箱设置**，可以查看当前可用凭证、修改邮箱密码、清空收件箱或发件箱。
- 站点允许时也可删除邮箱。
- 清空邮件或删除地址都会影响已存数据。

[邮箱 API 与会话续期](./mail-api) · [删除地址](./delete-address)

[![邮箱凭证、密码和清理操作入口](/screenshots/mailbox-settings-zh.webp)](/screenshots/mailbox-settings-zh.webp)
