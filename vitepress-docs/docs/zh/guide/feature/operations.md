# 管理后台指南

通过管理员密码或具有管理员角色的账号进入 `/admin`。[管理入口与权限](./admin)

## 邮箱、用户与角色 {#mailboxes-users-and-roles}

- 在 **邮箱管理** 中查询或排序地址、查看邮件数量、批量创建和管理邮箱。
- **邮件** 分区可查看收件、未知地址邮件和已发送邮件。
- 在发信权限设置中开放或限制发送。

[邮箱管理与批量导出](./admin) · [发信配置](../config-send-mail)

[![管理员邮箱列表与各地址的操作入口](/screenshots/addresses-zh.webp)](/screenshots/addresses-zh.webp)

- 在 **用户** 中查看账号绑定的邮箱、分配角色或管理访问权限。
- 角色配额控制用户可绑定的地址数量，Worker 配置还可按角色限制域名和前缀。

[用户管理](./admin-user-management) · [Worker 变量](../worker-vars)

[![后台用户列表](/screenshots/users-zh.webp)](/screenshots/users-zh.webp)

[![为两种示例角色分别设置邮箱数量上限](/screenshots/roles-zh.webp)](/screenshots/roles-zh.webp)

- 在 **用户** 的 OAuth2 设置中添加服务提供方，并配置回调地址。

[OAuth2 配置](./user-oauth2)

[![OAuth2 第三方登录配置](/screenshots/oauth-zh.webp)](/screenshots/oauth-zh.webp)

## 防滥用与 AI 配置 {#abuse-controls-and-ai}

- 邮箱管理提供 IP 和 ASN 限制、浏览器指纹屏蔽、请求限流和发信权限控制。
- 站点还可以配置访问密码、Turnstile、反垃圾规则和转发条件。

[后台访问控制](./admin) · [Worker 配置](../worker-vars) · [接收邮件发件人屏蔽](./admin#received-email-sender-blocklist)

[![IP 访问控制与请求限制设置](/screenshots/access-zh.webp)](/screenshots/access-zh.webp)

白名单限制 Workers AI 识别，以及站点模型的摘要和翻译。未命中白名单的邮箱仍可使用本地验证码规则，AI 模式也会回退到这些规则。

[AI 配置指南](./ai-extract)

[![AI 邮件识别的地址白名单](/screenshots/ai-zh.webp)](/screenshots/ai-zh.webp)

## 兑换码 {#redemption-codes}

- 选择权益类型，批量生成兑换码，按需查询、停用或导出。
- 用户可以在领取前先查询权益。

[兑换码指南](./redeem-code)

[![兑换码类型和批量管理操作](/screenshots/redeem-zh.webp)](/screenshots/redeem-zh.webp)

## 数据库、统计与清理 {#database-statistics-and-cleanup}

- **快速设置 → 数据库** 显示当前和代码所需的数据库版本。
- 需要时可从此处初始化或升级 Schema。
- 选择 D1 计划后可查看容量占用。
- 地址过期或邮件原文分片存储等可选功能可能要求先迁移数据库。

[D1 配置](../ui/d1) · [Worker 功能开关](../worker-vars)

[![数据库版本与 D1 容量占用](/screenshots/database-zh.webp)](/screenshots/database-zh.webp)

- **统计** 显示邮件、地址与账号总数及每日趋势。
- 切换日期范围可以查看收信、发信、注册和新建邮箱数量的变化。

[统计说明](./admin)

[![基于示例数据的统计卡片和每日趋势](/screenshots/statistics-zh.webp)](/screenshots/statistics-zh.webp)

- 在 **维护** 中选择清理类别和天数，核对后再立即执行或开启自动清理。
- 定时执行需配置 Worker cron 触发器。
- 策略涵盖旧邮件、不活跃及未绑定地址、过期地址等。

[定时任务配置](../worker-vars)

[![手动与定时清理的条件设置](/screenshots/cleanup-zh.webp)](/screenshots/cleanup-zh.webp)
