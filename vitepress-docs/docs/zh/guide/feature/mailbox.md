# 邮箱使用指南

## 收信与查找邮件 {#read-and-find-mail}

- 进入 **邮箱 → 收件箱**，选择一封邮件即可阅读。
- 通过发件人、标题和预览区分相似邮件。
- 筛选框只筛选当前页，旧邮件可翻页查找。
- 可开启自动刷新，也可通过批量操作选择多封邮件。
- 站点启用已读状态后，可以在邮件菜单中标记已读或未读。

[![收件列表、当前邮件和阅读工具栏](/screenshots/inbox-zh.webp)](/screenshots/inbox-zh.webp)

- 在阅读区打开 **更多** 查看邮件操作。
- 站点开启邮件 AI 后，可生成摘要、在原处翻译正文，或切回原文。
- 自动提取验证码和链接另有配置。

[AI 识别、摘要与翻译](./ai-extract)

## 新邮件通知 {#web-push}

通过 HTTPS 访问邮箱设置，主动开启“新邮件通知”后才会申请通知权限。iOS/iPadOS 16.4 及以上请先将网站添加到主屏幕并从那里打开。每个邮箱仅通知最后开启的设备。通知显示主题、发件人和已提取的验证码或正文预览，锁屏上也可能可见。点击打开对应邮件，未送达的推送最多保留一小时。

将 D1 升级至 `v0.0.13`。用 `npx web-push generate-vapid-keys` 生成密钥，通过 `wrangler secret put VAPID_PRIVATE_KEY` 保存私钥。 `ENABLE_WEB_PUSH=true` · `VAPID_PUBLIC_KEY` · `VAPID_SUBJECT=mailto:admin@example.com`

绑定最长有效 180 天，不超过邮箱和浏览器订阅的有效期。最后 30 天内再次访问邮箱会自动续期。关闭单个邮箱的通知不会影响本设备上的其他邮箱。

## 写信、回复与转发 {#compose-reply-and-forward}

- 在 **写邮件** 中选择发件邮箱，填写收件人、主题和正文，可选择纯文本或 HTML。
- 打开 **邮件模板**，输入名称后选择 **保存模板**。用同名保存可更新模板，套用时会保留发件人和收件人。
  - 模板的主题、正文和格式仅保存在当前浏览器中，每个邮箱都有独立的模板列表。删除邮箱后用相同地址重新创建，新的邮箱不会继承旧模板。管理后台的模板也单独保存。
  - 退出登录或在服务端删除邮箱后，本地副本仍会保留。可点击 **删除模板** 逐个移除。要清除已删除邮箱的遗留副本，可在浏览器中清除此站点的数据，这会一并清除本站的全部模板和其他本地数据。
- 阅读邮件时可直接回复或转发，发送后在 **发件箱** 查看。
- 站点需配置发信方式，当前邮箱也需具备发送权限。

[配置发送邮件](../config-send-mail) · [发送邮件 API](./send-mail-api)

[![写邮件页面的发信地址、剩余额度和正文编辑器](/screenshots/compose-zh.webp)](/screenshots/compose-zh.webp)

## 附件 {#attachments}

- 打开邮件可查看附件、预览支持的图片。
- 管理员配置 S3 或 R2 后，可从邮件中保存附件，再到 **S3 附件** 页下载或删除存储副本。

[存储配置及图解](./s3-attachment)

[![已保存的附件及下载、删除操作](/screenshots/attachments-zh.webp)](/screenshots/attachments-zh.webp)

## 自动回复 {#automatic-replies}

- 打开 **自动回复**，启用后填写名称、主题和回复内容，然后保存。
- 发件人过滤留空会匹配全部发件人，也可填写前缀或正则表达式。
- 新到且匹配的邮件会触发回复。

先在 Worker 中启用 `ENABLE_AUTO_REPLY` 再设置邮箱规则。正则表达式用斜杠包住，例如 `/@example\.com$/`。

自动回复要求来信带有 Message-ID。内部转发副本不会触发目标邮箱的自动回复。

[![自动回复表单与发件人过滤条件](/screenshots/auto-reply-zh.webp)](/screenshots/auto-reply-zh.webp)

## 外观与阅读布局 {#appearance-and-reading-layout}

- 页首可切换主题和语言。
- 打开 **外观** 可调整双栏宽度、全宽列表、正文预览行数和刷新间隔。
- 主邮箱和极简模式默认使用上一页／下一页。开启**外观**里的**显示总页数**后，桌面端主邮箱显示页码按钮，移动端主邮箱显示页码输入框和总页数；极简模式仍用上一页／下一页，有多封邮件时显示当前位置和总数。旧版 Worker 返回 `count` 时也沿用上述行为。设置只保存在当前浏览器。
- 极简模式适合紧凑阅读。
- HTML 邮件的样式与网页界面隔离显示。

[![阅读布局、正文预览和刷新间隔设置](/screenshots/appearance-zh.webp)](/screenshots/appearance-zh.webp)

[![极简模式下的单封邮件](/screenshots/simple-zh.webp)](/screenshots/simple-zh.webp)
