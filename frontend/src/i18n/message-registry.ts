export const MESSAGE_REGISTRY = {
  "components.FilterEditor": {
    "hint": { "zh": "未设置条件时全部通过", "en": "No conditions: match everything" },
    "visual": { "zh": "可视化", "en": "Visual" },
    "invalid": { "zh": "规则无效，请检查结构、操作符、选项和正则；最多 8 层、100 个节点", "en": "Invalid rule: check structure, operators, options and regex. Maximum 8 levels and 100 nodes." },
    "and": { "zh": "与：全部满足", "en": "AND: all match" },
    "or": { "zh": "或：任一满足", "en": "OR: any match" },
    "not": { "zh": "非：取反", "en": "NOT: negate" },
    "logic": { "zh": "规则类型", "en": "Rule type" },
    "condition": { "zh": "匹配条件", "en": "Condition" },
    "remove": { "zh": "移除", "en": "Remove" },
    "field": { "zh": "字段", "en": "Field" },
    "operator": { "zh": "操作符", "en": "Operator" },
    "value": { "zh": "匹配值", "en": "Value" },
  },
  "components.WebhookComponent": {
    "filter": { "zh": "过滤条件", "en": "Filter" },
    "filterHelp": { "zh": "可输入 header.List-ID 等字段。文本默认忽略大小写；正则使用 JavaScript 语法，flags 可选 i、m、s。", "en": "Custom headers: e.g. header.List-ID. Text ignores case by default; regex uses JavaScript syntax with optional i, m, s flags." },
    "filter_from": { "zh": "发件人", "en": "Sender" },
    "filter_to": { "zh": "实际收件邮箱", "en": "Delivery address" },
    "filter_subject": { "zh": "主题", "en": "Subject" },
    "filter_text": { "zh": "纯文本正文", "en": "Plain text" },
    "filter_html": { "zh": "HTML 正文", "en": "HTML body" },
    "filter_equals": { "zh": "等于", "en": "Equals" },
    "filter_contains": { "zh": "包含", "en": "Contains" },
    "filter_startsWith": { "zh": "开头匹配", "en": "Starts with" },
    "filter_endsWith": { "zh": "结尾匹配", "en": "Ends with" },
    "filter_regex": { "zh": "正则匹配", "en": "Regular expression" },
    "filter_caseSensitive": { "zh": "区分大小写", "en": "Case sensitive" },
    "filter_flags": { "zh": "正则标志", "en": "Regex flags" },
    "filterSkipped": { "zh": "条件不匹配，未发送 Webhook", "en": "Conditions did not match; webhook not sent" },
    "filterMatched": { "zh": "条件匹配（仅检查，未发送）", "en": "Conditions match (check only; not sent)" },
    "checkFilter": { "zh": "仅检查规则", "en": "Check only" },
    "filterCheckTip": { "zh": "仅检查是否匹配，不发送 Webhook。“测试”按原配置真实发送，不检查过滤条件。", "en": "Checks matching only; no webhook is sent. Test sends using the existing settings without applying filters." },
    "randomMail": { "en": "Random email", "zh": "随机邮件" },
    "specifiedMail": { "en": "Specify ID", "zh": "指定 ID" },
    "mailId": { "en": "Email ID", "zh": "邮件 ID" },
    "invalidMailId": { "en": "Enter a valid positive integer email ID", "zh": "请输入有效的正整数邮件 ID" },
    "cancel": { "en": "Cancel", "zh": "取消" },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "fillInDemoTip": {
      "en": "Please modify the URL and other settings to your own",
      "zh": "请修改URL和其他设置为您自己的配置"
    },
    "notEnabled": {
      "en": "Webhook is not enabled for you",
      "zh": "Webhook 未开启，请联系管理员开启"
    },
    "presets": {
      "en": "Presets",
      "zh": "示例模板"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    },
    "test": {
      "en": "Test",
      "zh": "测试"
    },
    "urlMissing": {
      "en": "URL is required",
      "zh": "URL 不能为空"
    }
  },
  "components.MailBox": {
    "attachments": {
      "en": "Show Attachments",
      "zh": "查看附件"
    },
    "autoRefresh": {
      "en": "Auto Refresh",
      "zh": "自动刷新"
    },
    "backToList": {
      "en": "Back to List",
      "zh": "返回列表"
    },
    "cancelMultiAction": {
      "en": "Cancel Multi Action",
      "zh": "取消多选"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteMailTip": {
      "en": "Are you sure you want to delete mail?",
      "zh": "确定要删除邮件吗?"
    },
    "downloadMail": {
      "en": "Download Mail",
      "zh": "下载邮件"
    },
    "emptyInbox": {
      "en": "Your inbox is empty",
      "zh": "收件箱为空"
    },
    "forwardMail": {
      "en": "Forward",
      "zh": "转发"
    },
    "keywordQueryTip": {
      "en": "Filter current page",
      "zh": "过滤当前页"
    },
    "multiAction": {
      "en": "Multi Action",
      "zh": "多选"
    },
    "nextMail": {
      "en": "Next",
      "zh": "下一封"
    },
    "pleaseSelectMail": {
      "en": "Please select mail",
      "zh": "请选择邮件"
    },
    "prevMail": {
      "en": "Previous",
      "zh": "上一封"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "refresh": {
      "en": "Refresh",
      "zh": "刷新"
    },
    "refreshAfter": {
      "en": "Refresh After {msg} Seconds",
      "zh": "{msg}秒后刷新"
    },
    "reply": {
      "en": "Reply",
      "zh": "回复"
    },
    "saveToS3": {
      "en": "Save to S3",
      "zh": "保存到S3"
    },
    "selectAll": {
      "en": "Select All of This Page",
      "zh": "全选本页"
    },
    "showHtmlMail": {
      "en": "Show Html Mail",
      "zh": "显示HTML邮件"
    },
    "showTextMail": {
      "en": "Show Text Mail",
      "zh": "显示纯文本邮件"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    },
    "unselectAll": {
      "en": "Unselect All",
      "zh": "取消全选"
    }
  },
  "components.AiExtractInfo": {
    "authCode": {
      "en": "Verification Code",
      "zh": "验证码"
    },
    "authLink": {
      "en": "Authentication Link",
      "zh": "认证链接"
    },
    "copyFailed": {
      "en": "Copy failed",
      "zh": "复制失败"
    },
    "copySuccess": {
      "en": "Copied successfully",
      "zh": "复制成功"
    },
    "open": {
      "en": "Open",
      "zh": "打开"
    },
    "otherLink": {
      "en": "Other Link",
      "zh": "其他链接"
    },
    "serviceLink": {
      "en": "Service Link",
      "zh": "服务链接"
    },
    "subscriptionLink": {
      "en": "Subscription Link",
      "zh": "订阅链接"
    }
  },
  "components.MailProcessing": {
    customSetupRequired: { zh: "请先在邮箱设置中保存自定义模型和 API Key。", en: "Save a custom model and API key in Mailbox Settings first." },
    customProxyUnavailable: { zh: "此 API 地址无法使用服务端代理。要改用浏览器直连，请在「邮件 AI 助手」中取消勾选「使用服务端代理」并保存。", en: "The server-side proxy is unavailable for this API address. To connect directly, uncheck “Use server-side proxy” in Mail AI Assistant and save." },
    customEmptyMail: { zh: "这封邮件没有可处理的内容。", en: "This email has no content to process." },
    customMailTooLong: { zh: "邮件超过自定义模型 24,000 字符的输入限制。", en: "This email exceeds the custom model’s 24,000-character input limit." },
    customRequestFailed: { zh: "无法使用自定义模型。请检查连接设置，并确认服务允许本站跨域访问。", en: "Could not use the custom model. Check the connection settings and whether the provider allows requests from this site." },
    summarize: { zh: '摘要', en: 'Summarize' },
    translate: { zh: '翻译', en: 'Translate' },
    summary: { zh: '邮件摘要', en: 'Email summary' },
    showOriginal: { zh: '查看原文', en: 'Show original' },
    failed: { zh: '无法处理邮件，请重试。', en: 'Could not process the email. Try again.' },
  },
  "components.MailContentRenderer": {
    "from": {
      "en": "From",
      "zh": "发件人"
    },
    "to": {
      "en": "To",
      "zh": "收件人"
    },
    "mailDetails": {
      "en": "Mail details",
      "zh": "邮件详情"
    },
    "moreActions": {
      "en": "More actions",
      "zh": "更多操作"
    },
    "more": { "en": "More", "zh": "更多" },
    "attachments": {
      "en": "Attachments",
      "zh": "附件"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteMailTip": {
      "en": "Are you sure you want to delete mail?",
      "zh": "确定要删除邮件吗?"
    },
    "downloadMail": {
      "en": "Download Mail",
      "zh": "下载邮件"
    },
    "forward": {
      "en": "Forward",
      "zh": "转发"
    },
    "fullscreen": {
      "en": "Fullscreen",
      "zh": "全屏"
    },
    "markAsRead": {
      "en": "Mark as Read",
      "zh": "标为已读"
    },
    "markAsUnread": {
      "en": "Mark as Unread",
      "zh": "标为未读"
    },
    "loadRemoteImages": {
      "en": "Load Images",
      "zh": "加载图片"
    },
    "remoteImagesBlocked": {
      "en": "{count} remote resources blocked to protect your privacy",
      "zh": "已阻止 {count} 项外部资源以保护隐私"
    },
    "reply": {
      "en": "Reply",
      "zh": "回复"
    },
    "saveToS3": {
      "en": "Save to S3",
      "zh": "保存到S3"
    },
    "showHtmlMail": {
      "en": "Show HTML Mail",
      "zh": "显示HTML邮件"
    },
    "showTextMail": {
      "en": "Show Text Mail",
      "zh": "显示纯文本邮件"
    },
    "size": {
      "en": "Size",
      "zh": "大小"
    }
  },
  "components.Turnstile": {
    "refresh": {
      "en": "Refresh",
      "zh": "刷新"
    }
  },
  "components.SendBox": {
    "cancelMultiAction": {
      "en": "Cancel Multi Action",
      "zh": "取消多选"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteMailTip": {
      "en": "Are you sure you want to delete mail?",
      "zh": "确定要删除邮件吗?"
    },
    "emptySent": {
      "en": "No sent emails",
      "zh": "发件箱为空"
    },
    "multiAction": {
      "en": "Multi Action",
      "zh": "多选"
    },
    "pleaseSelectMail": {
      "en": "Please select a mail to view.",
      "zh": "请选择一封邮件查看。"
    },
    "refresh": {
      "en": "Refresh",
      "zh": "刷新"
    },
    "selectAll": {
      "en": "Select All of This Page",
      "zh": "全选本页"
    },
    "showCode": {
      "en": "Change View Original Code",
      "zh": "切换查看元数据"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    },
    "unselectAll": {
      "en": "Unselect All",
      "zh": "取消全选"
    }
  },
  "components.AddressSelect": {
    "allMailboxes": {
      "en": "All Mailboxes",
      "zh": "全部邮箱"
    },
    "selectMailbox": {
      "en": "Select Mailbox",
      "zh": "选择邮箱"
    },
    "copied": {
      "en": "Copied",
      "zh": "已复制"
    },
    "copy": {
      "en": "Copy",
      "zh": "复制"
    },
    "localAddresses": {
      "en": "Local Email Addresses",
      "zh": "本地邮箱地址"
    },
    "linkedMailboxes": {
      "en": "Linked Mailboxes",
      "zh": "已绑定邮箱"
    }
  },
  "components.AddressCredentialModal": {
    "passwordOnlyTip": {
      "en": "Sign in with the mailbox password to view a session token.",
      "zh": "请使用邮箱密码登录后查看当前会话 Token。"
    },
    "sessionToken": {
      "en": "Session Token",
      "zh": "会话 Token"
    },
    "expiresAt": {
      "en": "Expires at",
      "zh": "到期时间"
    },
    "sessionTokenTip": {
      "en": "This token expires at the time shown above. Sign in again after expiry. Auto-login links and QR codes use the same token and expire with it.",
      "zh": "此 Token 在上述时间到期，过期后请重新登录。自动登录链接和二维码使用同一个 Token，并在同一时间失效。"
    },
    "addressCredential": {
      "en": "Address Credential",
      "zh": "地址凭证"
    },
    "addressCredentialLabel": {
      "en": "Mailbox access credential",
      "zh": "邮箱访问凭证"
    },
    "addressPassword": {
      "en": "Mailbox Password",
      "zh": "邮箱密码"
    },
    "agentAccess": {
      "en": "AI Agent",
      "zh": "AI Agent"
    },
    "agentAccessTip": {
      "en": "Use this mailbox from an AI agent with the Address JWT and parsed-mail APIs.",
      "zh": "AI Agent 可使用 Address JWT 和 parsed-mail API 读取这个邮箱。"
    },
    "agentConfig": {
      "en": "Agent config",
      "zh": "Agent 配置"
    },
    "agentSkill": {
      "en": "Agent skill",
      "zh": "Agent skill"
    },
    "apiBase": {
      "en": "API Base",
      "zh": "API 地址"
    },
    "autoLoginLink": {
      "en": "Auto-login link",
      "zh": "自动登录链接"
    },
    "autoLoginQrCode": {
      "en": "Scan to open on mobile",
      "zh": "手机扫码打开"
    },
    "autoLoginQrCodeTip": {
      "en": "Anyone with this QR code can access this mailbox. Do not share it.",
      "zh": "任何获取此二维码的人都可以访问该邮箱，请勿分享。"
    },
    "copyFailed": {
      "en": "Copy failed",
      "zh": "复制失败"
    },
    "copySection": {
      "en": "Copy",
      "zh": "复制"
    },
    "copySuccess": {
      "en": "Copied",
      "zh": "已复制"
    },
    "currentAddress": {
      "en": "Email address",
      "zh": "邮箱地址"
    },
    "docs": {
      "en": "Docs",
      "zh": "文档"
    },
    "imapHost": {
      "en": "IMAP host",
      "zh": "IMAP 主机"
    },
    "imapPort": {
      "en": "IMAP port",
      "zh": "IMAP 端口"
    },
    "password": {
      "en": "Password",
      "zh": "密码"
    },
    "plainOrProxyTls": {
      "en": "Plain or proxy TLS",
      "zh": "明文或代理层 TLS"
    },
    "security": {
      "en": "Security",
      "zh": "安全"
    },
    "smtpHost": {
      "en": "SMTP host",
      "zh": "SMTP 主机"
    },
    "smtpImapAccess": {
      "en": "SMTP / IMAP",
      "zh": "SMTP / IMAP"
    },
    "smtpImapTip": {
      "en": "Use these values in mail clients after the administrator configures the SMTP/IMAP proxy. The password can be the Address JWT shown here, or the mailbox password when you have it.",
      "zh": "管理员配置 SMTP/IMAP 代理后，可在邮件客户端中使用这些信息。密码可使用这里展示的 Address JWT，也可使用你持有的邮箱密码。"
    },
    "smtpPort": {
      "en": "SMTP port",
      "zh": "SMTP 端口"
    },
    "starttls": {
      "en": "STARTTLS",
      "zh": "STARTTLS"
    },
    "tip": {
      "en": "Use these credentials only with clients and agents you trust.",
      "zh": "请只在可信的客户端和 Agent 中使用这些凭证。"
    },
    "title": {
      "en": "Address Credentials & Connection Methods",
      "zh": "地址凭证与连接方式"
    },
    "username": {
      "en": "Username",
      "zh": "用户名"
    }
  },
  "views.user.UserMailBox": {
    "addressQueryTip": {
      "en": "Leave blank to query all addresses",
      "zh": "留空查询所有地址"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    }
  },
  "views.Index": {
    missingMail: { zh: "当前邮箱中未找到这封邮件。请切换到收件邮箱，或检查邮件是否已删除。", en: "Message not found in this mailbox. Switch to the receiving mailbox or check whether the message was deleted." },
    "mailboxSettings": {
      "en": "Mailbox Settings",
      "zh": "邮箱设置"
    },
    "appearance": {
      "en": "Appearance",
      "zh": "外观"
    },
    "auto_reply": {
      "en": "Auto Reply",
      "zh": "自动回复"
    },
    "enterSimpleMode": {
      "en": "Simple Mode",
      "zh": "极简模式"
    },
    "inbox": {
      "en": "Inbox",
      "zh": "收件箱"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "s3Attachment": {
      "en": "S3 Attachment",
      "zh": "S3附件"
    },
    "saveToS3Success": {
      "en": "save to s3 success",
      "zh": "保存到s3成功"
    },
    "sendbox": {
      "en": "Sent",
      "zh": "发件箱"
    },
    "sendmail": {
      "en": "Send Mail",
      "zh": "发送邮件"
    },
    "webhookSettings": {
      "en": "Webhook Settings",
      "zh": "Webhook 设置"
    }
  },
  "views.Footer": {
    "copyright": {
      "en": "Copyright",
      "zh": "版权所有"
    }
  },
  "views.user.UserSettings": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "createPasskey": {
      "en": "Create Passkey",
      "zh": "创建 Passkey"
    },
    "created_at": {
      "en": "Created At",
      "zh": "创建时间"
    },
    "deletePasskey": {
      "en": "Delete Passkey",
      "zh": "删除 Passkey"
    },
    "logout": {
      "en": "Logout",
      "zh": "退出登录"
    },
    "logoutConfirm": {
      "en": "Are you sure you want to logout?",
      "zh": "确定要退出登录吗？"
    },
    "passkeyCreated": {
      "en": "Passkey created successfully",
      "zh": "Passkey 创建成功"
    },
    "passkeyNamePlaceholder": {
      "en": "Please enter the passkey name or leave it empty to generate a random one",
      "zh": "请输入 Passkey 名称或者留空自动生成"
    },
    "passkey_name": {
      "en": "Passkey Name",
      "zh": "Passkey 名称"
    },
    "passordTip": {
      "en": "The server will only receive the hash value of the password, and will not receive the plaintext password, so it cannot view or retrieve your password. If the administrator enables email verification, you can reset the password in incognito mode",
      "zh": "服务器只会接收到密码的哈希值，不会接收到明文密码，因此无法查看或者找回您的密码, 如果管理员启用了邮件验证您可以在无痕模式重置密码"
    },
    "renamePasskey": {
      "en": "Rename Passkey",
      "zh": "重命名 Passkey"
    },
    "renamePasskeyNamePlaceholder": {
      "en": "Please enter the new passkey name",
      "zh": "请输入新的 Passkey 名称"
    },
    "showPasskeyList": {
      "en": "Show Passkey List",
      "zh": "查看 Passkey 列表"
    },
    "updated_at": {
      "en": "Updated At",
      "zh": "更新时间"
    }
  },
  "views.Header": {
    "admin": {
      "en": "Admin Console",
      "zh": "管理后台"
    },
    "accessHeader": {
      "en": "Access Password",
      "zh": "访问密码"
    },
    "accessTip": {
      "en": "Please enter the correct access password",
      "zh": "请输入站点访问密码"
    },
    "dark": {
      "en": "Dark",
      "zh": "深色"
    },
    "mailbox": {
      "en": "Mailbox",
      "zh": "邮箱"
    },
    "light": {
      "en": "Light",
      "zh": "浅色"
    },
    "theme": { "en": "Theme", "zh": "主题" },
    "support": { "en": "Support", "zh": "支持" },
    "themeAuto": {
      "en": "Auto",
      "zh": "自动"
    },
    "aboutAndSupport": {
      "en": "About & Support",
      "zh": "关于和支持"
    },
    "menu": {
      "en": "Menu",
      "zh": "菜单"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "status": {
      "en": "Status",
      "zh": "状态"
    },
    "title": {
      "en": "Cloudflare Temp Email",
      "zh": "Cloudflare 临时邮件"
    },
    "userCenter": {
      "en": "User Center",
      "zh": "用户中心"
    }
  },
  "views.user.BindAddress": {
    "logout": {
      "en": "Logout",
      "zh": "退出登录"
    }
  },
  "views.Admin": {
    "about": {
      "en": "About",
      "zh": "关于"
    },
    "accessHeader": {
      "en": "Admin Password",
      "zh": "管理员密码"
    },
    "accessTip": {
      "en": "Please enter the admin password",
      "zh": "请输入管理员密码"
    },
    "mailbox_management": {
      "en": "Mailbox Management",
      "zh": "邮箱管理"
    },
    "mailbox_list": {
      "en": "Mailboxes",
      "zh": "邮箱列表"
    },
    "mailbox_create": {
      "en": "Create Email Address",
      "zh": "创建邮箱"
    },
    "mailbox_settings": {
      "en": "Global Mailbox Settings",
      "zh": "全局邮箱设置"
    },
    "adminAccount": {
      "en": "Admin",
      "zh": "管理员"
    },
    "aiExtractSettings": {
      "en": "AI Extract Settings",
      "zh": "AI 提取设置"
    },
    "appearance": {
      "en": "Appearance",
      "zh": "外观"
    },
    "confirm": {
      "en": "Confirm",
      "zh": "确认"
    },
    "database": {
      "en": "Database",
      "zh": "数据库"
    },
    "groupExtensions": {
      "en": "Extensions & Analytics",
      "zh": "扩展与统计"
    },
    "groupMails": {
      "en": "Mail Management",
      "zh": "邮件管理"
    },
    "groupSystem": {
      "en": "System & Security",
      "zh": "系统与安全"
    },
    "ipBlacklistSettings": {
      "en": "IP Blacklist",
      "zh": "IP 黑名单"
    },
    "loginMethod": {
      "en": "Login Method",
      "zh": "登录方式"
    },
    "loginViaDisabledCheck": {
      "en": "Disabled Password Check",
      "zh": "已禁用密码检查"
    },
    "loginViaPassword": {
      "en": "Admin Password Login",
      "zh": "管理员密码登录"
    },
    "loginViaUserAdmin": {
      "en": "User Account (Admin Role)",
      "zh": "用户账号（管理员权限）"
    },
    "logout": {
      "en": "Logout",
      "zh": "退出登录"
    },
    "logoutConfirmContent": {
      "en": "Are you sure you want to log out of the admin console?",
      "zh": "确定要退出管理后台吗？"
    },
    "logoutConfirmTitle": {
      "en": "Confirm Logout",
      "zh": "确认退出"
    },
    "logoutSuccess": {
      "en": "Logout successful",
      "zh": "退出成功"
    },
    "mailWebhook": {
      "en": "Mail Webhook",
      "zh": "邮件 Webhook"
    },
    "mails": {
      "en": "Emails",
      "zh": "邮件"
    },
    "maintenance": {
      "en": "Maintenance",
      "zh": "维护"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "qucickSetup": {
      "en": "Quick Setup",
      "zh": "快速设置"
    },
    "redeemCodes": {
      "en": "Redemption Codes",
      "zh": "兑换码"
    },
    "roleAddressConfig": {
      "en": "Role Address Config",
      "zh": "角色地址配置"
    },
    "sendBox": {
      "en": "Sent",
      "zh": "发件箱"
    },
    "sendMail": {
      "en": "Send Mail",
      "zh": "发送邮件"
    },
    "senderAccess": {
      "en": "Sender Access Control",
      "zh": "发件权限控制"
    },
    "statistics": {
      "en": "Statistics",
      "zh": "统计"
    },
    "telegram": {
      "en": "Telegram Bot",
      "zh": "电报机器人"
    },
    "unknow": {
      "en": "Mails with unknow receiver",
      "zh": "无收件人邮件"
    },
    "user": {
      "en": "User",
      "zh": "用户"
    },
    "userOauth2Settings": {
      "en": "Oauth2 Settings",
      "zh": "Oauth2 设置"
    },
    "user_management": {
      "en": "User Management",
      "zh": "用户管理"
    },
    "user_settings": {
      "en": "User Settings",
      "zh": "用户设置"
    },
    "webhookSettings": {
      "en": "Webhook Settings",
      "zh": "Webhook 设置"
    },
    "workerconfig": {
      "en": "Worker Config",
      "zh": "Worker 配置"
    }
  },
  "views.admin.RedeemCodes": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "amount": {
      "en": "Sending credits",
      "zh": "发信额度"
    },
    "batchCreate": {
      "en": "Batch Generate",
      "zh": "批量生成"
    },
    "countLimit": {
      "en": "Generate 1-{max} codes at a time.",
      "zh": "每次可生成 1-{max} 个兑换码。"
    },
    "createdResult": {
      "en": "Redemption codes generated: {created}.",
      "zh": "已生成兑换码：{created} 个。"
    },
    "copy": {
      "en": "Copy",
      "zh": "复制"
    },
    "copied": {
      "en": "Redemption code copied",
      "zh": "兑换码已复制"
    },
    "copyFailed": {
      "en": "Unable to copy the redemption code",
      "zh": "复制兑换码失败"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteConfirm": {
      "en": "Delete this redemption code?",
      "zh": "确定删除这个兑换码吗？"
    },
    "downloadCsv": {
      "en": "Download CSV",
      "zh": "下载 CSV"
    },
    "edit": {
      "en": "Edit",
      "zh": "编辑"
    },
    "emptyPrefix": {
      "en": "No prefix",
      "zh": "无前缀"
    },
    "emptyPrefixTip": {
      "en": "Leave empty to redeem a mailbox without a prefix",
      "zh": "留空即兑换无前缀邮箱地址"
    },
    "enabled": {
      "en": "Enabled",
      "zh": "启用"
    },
    "expiresAt": {
      "en": "Expires at",
      "zh": "有效期至"
    },
    "expired": {
      "en": "Expired",
      "zh": "已过期"
    },
    "export": {
      "en": "Export",
      "zh": "导出"
    },
    "exportLimit": {
      "en": "Export rows (maximum {max})",
      "zh": "导出条数（上限 {max}）"
    },
    "generationCount": {
      "en": "Number to generate",
      "zh": "生成数量"
    },
    "generate": {
      "en": "Generate",
      "zh": "生成"
    },
    "invalidExpiration": {
      "en": "Select a future expiration time",
      "zh": "请选择未来的有效期"
    },
    "invalidPrefix": {
      "en": "Use only letters and digits, up to {max} characters. Leave empty for no prefix.",
      "zh": "前缀仅支持英文字母和数字，最多 {max} 个字符；留空表示无前缀。"
    },
    "roleRequired": {
      "en": "Select a role",
      "zh": "请选择角色"
    },
    "code": {
      "en": "Redemption code",
      "zh": "兑换码"
    },
    "no": {
      "en": "No",
      "zh": "否"
    },
    "prefix": {
      "en": "Address prefix",
      "zh": "地址前缀"
    },
    "redeemedAt": {
      "en": "Redeemed at",
      "zh": "兑换时间"
    },
    "redeemedUser": {
      "en": "Recipient account",
      "zh": "兑换账号"
    },
    "resultAddress": {
      "en": "Redeemed mailbox",
      "zh": "已兑换邮箱"
    },
    "role": {
      "en": "Role",
      "zh": "角色"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "saved": {
      "en": "Saved",
      "zh": "保存成功"
    },
    "search": {
      "en": "Search",
      "zh": "查询"
    },
    "searchPlaceholder": {
      "en": "Search redemption code",
      "zh": "搜索兑换码"
    },
    "targetAddress": {
      "en": "Recipient mailbox",
      "zh": "兑换邮箱"
    },
    "type": {
      "en": "Type",
      "zh": "类型"
    },
    "typeFilter": {
      "en": "Redemption code type",
      "zh": "兑换码类型"
    },
    "typeAddress": {
      "en": "Custom mailbox",
      "zh": "专属邮箱"
    },
    "typeBalance": {
      "en": "Sending credits",
      "zh": "发信额度"
    },
    "typeRole": {
      "en": "Role benefits",
      "zh": "角色权益"
    },
    "valid": {
      "en": "Active",
      "zh": "有效"
    },
    "yes": {
      "en": "Yes",
      "zh": "是"
    }
  },
  "views.User": {
    "address_management": {
      "en": "Mailbox Management",
      "zh": "邮箱管理"
    },
    "bind_address": {
      "en": "Link Email Address",
      "zh": "绑定邮箱地址"
    },
    "send_mail": {
      "en": "Send Mail",
      "zh": "发送邮件"
    },
    "user_mail_box_tab": {
      "en": "Inbox",
      "zh": "收件箱"
    },
    "user_settings": {
      "en": "User Settings",
      "zh": "用户设置"
    }
  },
  "views.user.UserSendBox": {
    "noAddress": {
      "en": "Select a bound email address to continue",
      "zh": "请选择一个已绑定的邮箱地址"
    },
    "sendbox": {
      "en": "Sent",
      "zh": "发件箱"
    }
  },
  "views.user.UserLogin": {
    "cannotForgotPassword": {
      "en": "Mail verification is disabled or register is disabled, cannot reset password, please contact administrator",
      "zh": "未开启邮箱验证或未开启注册功能，无法重置密码，请联系管理员"
    },
    "email": {
      "en": "Account Email",
      "zh": "用户邮箱"
    },
    "forgotPassword": {
      "en": "Forgot Password",
      "zh": "忘记密码"
    },
    "login": {
      "en": "Login",
      "zh": "登录"
    },
    "loginWith": {
      "en": "Login with {provider}",
      "zh": "使用 {provider} 登录"
    },
    "loginWithPasskey": {
      "en": "Login with Passkey",
      "zh": "使用 Passkey 登录"
    },
    "password": {
      "en": "Password",
      "zh": "密码"
    },
    "pleaseCompleteTurnstile": {
      "en": "Please complete turnstile",
      "zh": "请完成人机验证"
    },
    "pleaseInput": {
      "en": "Please enter the account email and password",
      "zh": "请输入用户邮箱和密码"
    },
    "pleaseInputCode": {
      "en": "Please input code",
      "zh": "请输入验证码"
    },
    "pleaseInputEmail": {
      "en": "Please enter the account email",
      "zh": "请输入用户邮箱"
    },
    "pleaseLogin": {
      "en": "Please login",
      "zh": "请登录"
    },
    "register": {
      "en": "Register",
      "zh": "注册"
    },
    "resetPassword": {
      "en": "Reset Password",
      "zh": "重置密码"
    },
    "sendVerificationCode": {
      "en": "Send Verification Code",
      "zh": "发送验证码"
    },
    "verifyCode": {
      "en": "Verification Code",
      "zh": "验证码"
    },
    "verifyCodeSent": {
      "en": "Verification Code Sent, expires in {timeout} seconds",
      "zh": "验证码已发送, {timeout} 秒后失效"
    },
    "waitforVerifyCode": {
      "en": "Wait for {timeout} seconds",
      "zh": "等待{timeout}秒"
    }
  },
  "views.user.UserBar": {
    "currentUser": {
      "en": "Current User",
      "zh": "当前用户"
    },
    "fetchUserSettingsError": {
      "en": "Login password is invalid or account not exist, it may be network connection issue, please try again later.",
      "zh": "登录信息已过期或账号不存在，也可能是网络连接异常，请稍后再尝试。"
    }
  },
  "views.user.AddressManagement": {
    "expires_at": {
      "en": "Expires At",
      "zh": "过期时间"
    },
    "expiredPendingDeletion": {
      "en": "Expired (Pending Deletion)",
      "zh": "已过期（待删除）"
    },
    "neverExpires": {
      "en": "Never",
      "zh": "永不过期"
    },
    "unbindPasswordTip": {
      "en": "Save the mailbox password before unlinking so you can log in again.",
      "zh": "解绑前请保存邮箱密码，以便之后重新登录。"
    },
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "addressQueryTip": {
      "en": "Leave blank to query all email addresses",
      "zh": "留空查询所有邮箱地址"
    },
    "address": {
      "en": "Mailboxes",
      "zh": "邮箱列表"
    },
    "openMailbox": {
      "en": "Open Mailbox",
      "zh": "进入邮箱"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "create_or_bind": {
      "en": "Add Mailbox",
      "zh": "添加邮箱"
    },
    "mail_count": {
      "en": "Mail Count",
      "zh": "邮件数量"
    },
    "itemCount": {
      "en": "Total",
      "zh": "总数"
    },
    "invalidQuery": {
      "en": "Search term must be at most 100 characters and cannot contain % or _",
      "zh": "搜索词最长 100 个字符，且不能包含 % 或 _"
    },
    "emailAddress": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "send_count": {
      "en": "Send Count",
      "zh": "发送数量"
    },
    "success": {
      "en": "success",
      "zh": "成功"
    },
    "targetUserEmail": {
      "en": "Target User Email",
      "zh": "目标用户邮箱"
    },
    "transferAddress": {
      "en": "Transfer Mailbox",
      "zh": "转移邮箱"
    },
    "transferAddressTip": {
      "en": "Transfer address to another user will remove the address from your account and transfer it to another user. Are you sure to transfer the address?",
      "zh": "转移地址到其他用户将会从你的账户中移除此地址并转移给其他用户。确定要转移地址吗？"
    },
    "unbindAddress": {
      "en": "Unlink Mailbox",
      "zh": "解绑邮箱"
    },
    "unbindAddressTip": {
      "en": "Before unbinding, please switch to this email address and save the email address credential.",
      "zh": "解绑前请切换到此邮箱地址并保存邮箱地址凭证。"
    }
  },
  "views.index.AccountSettings": {
    pushTitle: { zh: "新邮件通知", en: "New mail notifications" },
    pushEnable: { zh: "开启", en: "Enable" },
    cancel: { zh: "取消", en: "Cancel" },
    pushConfirm: { zh: "开启后，此设备将接收 {address} 的新邮件通知。", en: "This device will receive new mail notifications for {address}." },
    pushDisable: { zh: "关闭", en: "Disable" },
    pushUnconfirmed: { zh: "订阅状态未确认，可关闭通知取消订阅。", en: "Subscription unconfirmed. Disable notifications to unsubscribe." },
    pushInstall: { zh: "请先将网站添加到主屏幕，再从主屏幕打开并开启通知。", en: "Add this site to your Home Screen and open it there to enable notifications." },
    pushUnsupported: { zh: "请使用 HTTPS 和支持推送的浏览器。", en: "Web Push requires HTTPS and a supported browser." },
    pushPermission: { zh: "请在浏览器或系统设置中允许通知。", en: "Allow notifications in your browser or device settings." },
    pushKeyChanged: { zh: "推送密钥已更换。请先关闭此浏览器中其他邮箱的通知，再重新开启。", en: "The push key changed. Turn off notifications for other mailboxes in this browser before enabling them again." },
    pushError: { zh: "无法更新通知设置，请重试。", en: "Could not update notifications. Try again." },
    pushRevokeFailed: { zh: "此设备仍可能收到通知，请重新登录邮箱后关闭通知。", en: "Notifications may still arrive on this device. Sign back in to turn them off." },
    customAiModel: { zh: "自定义模型", en: "Custom model" },
    customAiDescription: { zh: "使用自己的模型生成邮件摘要和翻译，需要模型地址和 API Key。", en: "Summarize and translate emails with your own model. Requires an API URL and key." },
    customAiConfigure: { zh: "配置模型", en: "Configure model" },
    customAiUseProxy: { zh: "使用服务端代理", en: "Use server-side proxy" },
    customAiProxyHelp: { zh: "本站服务端只会向公网 HTTPS 模型地址转发邮件内容和 API Key，不会保存。", en: "The site server forwards the email content and API key only to a public HTTPS model endpoint, without saving them." },
    customAiNotice: { zh: "浏览器会将选中的邮件直接发给该服务。请使用允许本站跨域访问的可信 HTTPS 接口及专用密钥。密钥仅保留在当前标签页会话中。", en: "The browser sends the selected email directly to this provider. Use a trusted HTTPS endpoint that allows requests from this site and a dedicated key. The key stays in this tab session." },
    customAiProtocol: { zh: "接口协议", en: "Protocol" },
    customAiModelName: { zh: "模型名称", en: "Model name" },
    customAiSummaryPrompt: { zh: "摘要提示词（可选）", en: "Summary prompt (optional)" },
    customAiInvalidUrl: { zh: "请输入不含凭据、查询参数或片段的 HTTPS API 地址。", en: "Enter an HTTPS API base URL without credentials, a query, or a fragment." },
    customAiSave: { zh: "保存模型", en: "Save model" },
    customAiClear: { zh: "移除模型", en: "Remove model" },
    customAiSaved: { zh: "已保存在当前浏览器", en: "Saved in this browser" },
    customAiCleared: { zh: "模型已移除", en: "Model removed" },
    "mailAiAssistant": {
      "en": "Mail AI Assistant",
      "zh": "邮件 AI 助手"
    },
    "translationLanguage": {
      "en": "Translation language",
      "zh": "翻译目标语言"
    },
    "followInterfaceLanguage": {
      "en": "Follow interface language",
      "zh": "跟随界面语言"
    },
    "changePassword": {
      "en": "Change Mailbox Password",
      "zh": "修改邮箱密码"
    },
    "clearInbox": {
      "en": "Clear Inbox",
      "zh": "清空收件箱"
    },
    "clearInboxConfirm": {
      "en": "Are you sure to clear all emails in your inbox?",
      "zh": "确定要清空你收件箱中的所有邮件吗？"
    },
    "clearSentItems": {
      "en": "Clear Sent Items",
      "zh": "清空发件箱"
    },
    "clearSentItemsConfirm": {
      "en": "Are you sure to clear all emails in your sent items?",
      "zh": "确定要清空你发件箱中的所有邮件吗？"
    },
    "confirmPassword": {
      "en": "Confirm Password",
      "zh": "确认密码"
    },
    "deleteMailbox": {
      "en": "Delete Mailbox",
      "zh": "删除邮箱"
    },
    "deleteAccountConfirm": {
      "en": "Are you sure you want to delete this email address and all of its emails? This does not delete your user account.",
      "zh": "确定要删除当前邮箱地址及其中的所有邮件吗？此操作不会删除你的用户账号。"
    },
    "logout": {
      "en": "Log Out of Mailbox",
      "zh": "退出邮箱登录"
    },
    "logoutConfirm": {
      "en": "Are you sure you want to log out of the current email address?",
      "zh": "确定要退出当前邮箱地址的登录吗？"
    },
    "newPassword": {
      "en": "New Password",
      "zh": "新密码"
    },
    "passwordChanged": {
      "en": "Password changed successfully",
      "zh": "密码修改成功"
    },
    "passwordMismatch": {
      "en": "Passwords do not match",
      "zh": "密码不匹配"
    },
    "showAddressCredential": {
      "en": "Credentials & Connection Methods",
      "zh": "地址凭证与连接方式"
    },
    "showSessionToken": {
      "en": "View Session Token",
      "zh": "查看当前会话 Token"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    }
  },
  "views.user.UserOauth2Callback": {
    "codeNotFound": {
      "en": "code not found",
      "zh": "未找到授权码"
    },
    "logging": {
      "en": "Logging in...",
      "zh": "登录中..."
    },
    "stateNotMatch": {
      "en": "state not match",
      "zh": "state 不匹配"
    }
  },
  "views.index.Attachment": {
    "action": {
      "en": "Action",
      "zh": "操作"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteConfirm": {
      "en": "Are you sure to delete this attachment?",
      "zh": "确定要删除此附件吗？"
    },
    "deleteSuccess": {
      "en": "Deleted successfully",
      "zh": "删除成功"
    },
    "download": {
      "en": "Download",
      "zh": "下载"
    }
  },
  "views.index.AutoReply": {
    "autoReply": {
      "en": "Auto Reply",
      "zh": "自动回复"
    },
    "enableAutoReply": {
      "en": "Enable Auto Reply",
      "zh": "启用自动回复"
    },
    "name": {
      "en": "Name",
      "zh": "名称"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "settings": {
      "en": "Settings",
      "zh": "设置"
    },
    "sourcePrefix": {
      "en": "Sender Filter",
      "zh": "发件人过滤"
    },
    "sourcePrefixPlaceholder": {
      "en": "Empty=all, prefix match, or /regex/",
      "zh": "留空=全部匹配，前缀匹配，或 /正则/"
    },
    "subject": {
      "en": "Subject",
      "zh": "主题"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    }
  },
  "components.MailTemplates": {
    "title": { "en": "Templates", "zh": "邮件模板" },
    "localOnly": { "en": "Templates save the subject, message and format only in this browser.", "zh": "仅在当前浏览器保存邮件主题、正文和格式。" },
    "name": { "en": "Template name", "zh": "模板名称" },
    "save": { "en": "Save template", "zh": "保存模板" },
    "saved": { "en": "Template saved", "zh": "模板已保存" },
    "overwrite": { "en": "Replace the saved template with this draft?", "zh": "用当前草稿覆盖同名模板？" },
    "use": { "en": "Use", "zh": "使用" },
    "replaceDraft": { "en": "Replace the draft’s subject, message and format?", "zh": "替换当前草稿的主题、正文和格式？" },
    "delete": { "en": "Delete template", "zh": "删除模板" },
    "confirmDelete": { "en": "Delete this template?", "zh": "删除这个模板？" },
    "emptyDraft": { "en": "Enter a subject or message to save a template.", "zh": "填写主题或正文后即可保存为模板。" },
    "storageError": { "en": "Could not access templates. Check your browser storage.", "zh": "无法读写模板，请检查浏览器存储空间。" },
  },
  "views.index.SendMail": {
    "retryBalance": {"en": "Retry loading credits", "zh": "重新获取额度"},
    "loginForBalance": {"en": "Log in to claim credits", "zh": "登录获取额度"},
    "bindForBalance": {"en": "Link this mailbox", "zh": "绑定当前邮箱"},
    "bindTip": {"en": "Link this mailbox to claim send credits.", "zh": "绑定当前邮箱，可领取发件额度。"},
    "claimTip": {"en": "Log in and link this mailbox to claim send credits.", "zh": "登录并绑定邮箱，可领取发件额度。"},
    "pending": {"en": "Pending review", "zh": "待审核"},
    "revokedTip": {"en": "The previous mailbox was deleted. You can request approval again, but default credits are not granted twice.", "zh": "原邮箱已删除，可重新申请人工审核，默认额度不会重复发放。"},
    "balanceUnavailable": {
      "en": "No send balance for this address",
      "zh": "当前地址暂无发信额度"
    },
    "composeMail": {
      "en": "Compose email",
      "zh": "写邮件"
    },
    "content": {
      "en": "Content",
      "zh": "内容"
    },
    "contentEmpty": {
      "en": "Content is empty",
      "zh": "内容不能为空"
    },
    "contentPlaceholder": {
      "en": "Write your message...",
      "zh": "输入邮件正文..."
    },
    "draftSaved": {
      "en": "Draft saved in this browser",
      "zh": "草稿已保存在当前浏览器"
    },
    "edit": {
      "en": "Edit",
      "zh": "编辑"
    },
    "fromName": {
      "en": "Your Name and Address, leave Name blank to use email address",
      "zh": "你的名称和地址，名称不填写则使用邮箱地址"
    },
    "html": {
      "en": "HTML",
      "zh": "HTML"
    },
    "options": {
      "en": "Options",
      "zh": "选项"
    },
    "preview": {
      "en": "Preview",
      "zh": "预览"
    },
    "requestAccess": {
      "en": "Request send access",
      "zh": "申请发信权限"
    },
    "requestAccessTip": {
      "en": "Send permission and balance are managed separately for each email address. The current address, {address}, has no available balance. Request permission for this address or contact the admin.",
      "zh": "发信权限和额度按邮箱地址独立管理。当前地址 {address} 暂无可用额度，请为此地址申请发信权限或联系管理员。"
    },
    "requestSuccess": {
      "en": "Send permission requested for the current address",
      "zh": "已为当前地址提交发信权限申请"
    },
    "recipientAddress": {
      "en": "Recipient address",
      "zh": "收件人邮箱"
    },
    "recipientName": {
      "en": "Recipient name (optional)",
      "zh": "收件人名称（可选）"
    },
    "rich text": {
      "en": "Rich Text",
      "zh": "富文本"
    },
    "send": {
      "en": "Send",
      "zh": "发送"
    },
    "send_balance": {
      "en": "Current Address Send Balance",
      "zh": "当前地址剩余发信额度"
    },
    "senderAddress": {
      "en": "Sender address",
      "zh": "发件邮箱"
    },
    "senderName": {
      "en": "Sender name (optional)",
      "zh": "发件人名称（可选）"
    },
    "subject": {
      "en": "Subject",
      "zh": "主题"
    },
    "subjectEmpty": {
      "en": "Subject is empty",
      "zh": "主题不能为空"
    },
    "successSend": {
      "en": "Please check your sendbox. If failed, please check your balance or try again later.",
      "zh": "请查看您的发件箱, 如果失败, 请检查您的余额或稍后重试。"
    },
    "text": {
      "en": "Text",
      "zh": "纯文本"
    },
    "toMailEmpty": {
      "en": "Recipient address is empty",
      "zh": "收件人地址不能为空"
    },
    "toName": {
      "en": "Recipient Name and Address, leave Name blank to use email address",
      "zh": "收件人名称和地址，名称不填写则使用邮箱地址"
    },
    "tooLarge": {
      "en": "Too large file, please upload file less than 1MB.",
      "zh": "文件过大, 请上传小于1MB的文件。"
    }
  },
  "views.index.SimpleIndex": {
    "mailboxSettings": {
      "en": "Mailbox Settings",
      "zh": "邮箱设置"
    },
    "addressCopied": {
      "en": "Address copied successfully",
      "zh": "地址复制成功"
    },
    "addressCredential": {
      "en": "Mail Address Credential",
      "zh": "邮箱地址凭证"
    },
    "addressCredentialTip": {
      "en": "Please copy the Mail Address Credential and you can use it to login",
      "zh": "请复制邮箱地址凭证，你可以使用它登录你的邮箱。"
    },
    "copyAddress": {
      "en": "Copy",
      "zh": "复制"
    },
    "deleteSuccess": {
      "en": "Mail deleted successfully",
      "zh": "邮件删除成功"
    },
    "exitSimpleIndex": {
      "en": "Exit Simple",
      "zh": "退出极简"
    },
    "mailCount": {
      "en": "{current} / {total} emails",
      "zh": "{current} / {total} 封邮件"
    },
    "nextPage": {
      "en": "Next",
      "zh": "下一页"
    },
    "noMails": {
      "en": "No mails found",
      "zh": "暂无邮件"
    },
    "prevPage": {
      "en": "Previous",
      "zh": "上一页"
    },
    "readStatusUpdated": {
      "en": "Read status updated",
      "zh": "已读状态已更新"
    },
    "refreshAfter": {
      "en": "Refresh After {msg} Seconds",
      "zh": "{msg}秒后刷新"
    },
    "refreshMails": {
      "en": "Refresh",
      "zh": "刷新"
    },
    "refreshSuccess": {
      "en": "Mails refreshed successfully",
      "zh": "邮件刷新成功"
    }
  },
  "views.index.TelegramAddress": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "address": {
      "en": "Address",
      "zh": "地址"
    },
    "bind": {
      "en": "Bind",
      "zh": "绑定"
    },
    "bindAddressSuccess": {
      "en": "Bind Address Success",
      "zh": "绑定地址成功"
    },
    "changeMailAddress": {
      "en": "Change Mail Address",
      "zh": "切换邮箱地址"
    },
    "success": {
      "en": "success",
      "zh": "成功"
    },
    "unbindMailAddress": {
      "en": "Unbind Mail Address",
      "zh": "解绑邮箱地址"
    }
  },
  "views.index.AddressBar": {
    "addressCredential": {
      "en": "Mail Address Credential",
      "zh": "邮箱地址凭证"
    },
    "addressCredentialTip": {
      "en": "Please copy the Mail Address Credential and you can use it to login to your email account.",
      "zh": "请复制邮箱地址凭证，你可以使用它登录你的邮箱。"
    },
    "addressManage": {
      "en": "Mailbox Management",
      "zh": "邮箱管理"
    },
    "addressPassword": {
      "en": "Mailbox Password",
      "zh": "邮箱密码"
    },
    "fetchAddressError": {
      "en": "Mail address credential is invalid or account not exist, it may be network connection issue, please try again later.",
      "zh": "邮箱地址凭证无效或邮箱地址不存在，也可能是网络连接异常，请稍后再尝试。"
    },
    "linkWithAddressCredential": {
      "en": "Open to auto login email link",
      "zh": "打开即可自动登录邮箱的链接"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "userCenter": {
      "en": "User Center",
      "zh": "用户中心"
    }
  },
  "views.admin.SendBox": {
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "queryTip": {
      "en": "Please input address to query, leave blank to query all",
      "zh": "请输入地址查询, 留空则查询所有"
    }
  },
  "views.admin.AiExtractSettings": {
    "allowList": {
      "en": "Address Allowlist (Enter address and press Enter, wildcards supported)",
      "zh": "地址白名单 (请输入地址并回车，支持通配符)"
    },
    "allowListTip": {
      "en": "Wildcard * matches any characters, e.g. *{'@'}example.com matches all addresses under example.com domain",
      "zh": "通配符 * 可匹配任意字符，如 *{'@'}example.com 可匹配 example.com 域名下的所有地址"
    },
    "disabledTip": {
      "en": "When disabled, AI extraction will process all email addresses",
      "zh": "未启用时，所有邮箱地址都可使用 AI 提取功能"
    },
    "enableAllowList": {
      "en": "Enable Address Allowlist",
      "zh": "启用地址白名单"
    },
    "enableAllowListTip": {
      "en": "When enabled, AI extraction will only process emails sent to addresses in the allowlist",
      "zh": "启用后，AI 提取功能仅对白名单中的邮箱地址生效"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    },
    "title": {
      "en": "AI Email Extraction Settings",
      "zh": "AI 邮件提取设置"
    }
  },
  "views.admin.SendMail": {
    "adminComposeTip": {
      "en": "Send from a configured email address",
      "zh": "使用已配置的邮箱地址发信"
    },
    "composeMail": {
      "en": "Compose email",
      "zh": "写邮件"
    },
    "content": {
      "en": "Content",
      "zh": "内容"
    },
    "contentEmpty": {
      "en": "Content is empty",
      "zh": "内容不能为空"
    },
    "contentPlaceholder": {
      "en": "Write your message...",
      "zh": "输入邮件正文..."
    },
    "draftSaved": {
      "en": "Draft saved in this browser",
      "zh": "草稿已保存在当前浏览器"
    },
    "edit": {
      "en": "Edit",
      "zh": "编辑"
    },
    "fromMailEmpty": {
      "en": "Sender address is empty",
      "zh": "发件人地址不能为空"
    },
    "fromName": {
      "en": "Your Name and Address, leave Name blank to use email address",
      "zh": "你的名称和地址，名称不填写则使用邮箱地址"
    },
    "html": {
      "en": "HTML",
      "zh": "HTML"
    },
    "options": {
      "en": "Options",
      "zh": "选项"
    },
    "preview": {
      "en": "Preview",
      "zh": "预览"
    },
    "recipientAddress": {
      "en": "Recipient address",
      "zh": "收件人邮箱"
    },
    "recipientName": {
      "en": "Recipient name (optional)",
      "zh": "收件人名称（可选）"
    },
    "rich text": {
      "en": "Rich Text",
      "zh": "富文本"
    },
    "send": {
      "en": "Send",
      "zh": "发送"
    },
    "senderAddress": {
      "en": "Sender address",
      "zh": "发件邮箱"
    },
    "senderName": {
      "en": "Sender name (optional)",
      "zh": "发件人名称（可选）"
    },
    "subject": {
      "en": "Subject",
      "zh": "主题"
    },
    "subjectEmpty": {
      "en": "Subject is empty",
      "zh": "主题不能为空"
    },
    "successSend": {
      "en": "Please check your sendbox. If failed, please try again later.",
      "zh": "请查看您的发件箱, 如果失败, 请检查稍后重试。"
    },
    "text": {
      "en": "Text",
      "zh": "纯文本"
    },
    "toMailEmpty": {
      "en": "Recipient address is empty",
      "zh": "收件人地址不能为空"
    },
    "toName": {
      "en": "Recipient Name and Address, leave Name blank to use email address",
      "zh": "收件人名称和地址，名称不填写则使用邮箱地址"
    },
    "tooLarge": {
      "en": "Too large file, please upload file less than 1MB.",
      "zh": "文件过大, 请上传小于1MB的文件。"
    }
  },
  "views.admin.Account": {
    "expires_at": {
      "en": "Expires At",
      "zh": "过期时间"
    },
    "expiredPendingDeletion": {
      "en": "Expired (Pending Deletion)",
      "zh": "已过期（待删除）"
    },
    "neverExpires": {
      "en": "Never",
      "zh": "永不过期"
    },
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "addressCredential": {
      "en": "Mail Address Credential",
      "zh": "邮箱地址凭证"
    },
    "addressCredentialTip": {
      "en": "Please copy the Mail Address Credential and you can use it to login to your email account.",
      "zh": "请复制邮箱地址凭证，你可以使用它登录你的邮箱。"
    },
    "addressQueryTip": {
      "en": "Leave blank to query all email addresses",
      "zh": "留空查询所有邮箱地址"
    },
    "clearInbox": {
      "en": "Clear Inbox",
      "zh": "清空收件箱"
    },
    "clearInboxTip": {
      "en": "Are you sure to clear inbox for this email?",
      "zh": "确定要清空这个邮箱的收件箱吗？"
    },
    "clearSentItems": {
      "en": "Clear Sent Items",
      "zh": "清空发件箱"
    },
    "clearSentItemsTip": {
      "en": "Are you sure to clear sent items for this email?",
      "zh": "确定要清空这个邮箱的发件箱吗？"
    },
    "created_at": {
      "en": "Created At",
      "zh": "创建时间"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteMailbox": {
      "en": "Delete Mailbox",
      "zh": "删除邮箱"
    },
    "deleteTip": {
      "en": "Are you sure you want to delete this mailbox?",
      "zh": "确定要删除这个邮箱吗？"
    },
    "itemCount": {
      "en": "itemCount",
      "zh": "总数"
    },
    "mail_count": {
      "en": "Mail Count",
      "zh": "邮件数量"
    },
    "multiClearInbox": {
      "en": "Multi Clear Inbox",
      "zh": "批量清空收件箱"
    },
    "multiClearInboxTip": {
      "en": "Are you sure to clear inbox for selected addresses?",
      "zh": "确定要清空选中邮箱的收件箱吗？"
    },
    "multiClearSentItems": {
      "en": "Multi Clear Sent Items",
      "zh": "批量清空发件箱"
    },
    "multiClearSentItemsTip": {
      "en": "Are you sure to clear sent items for selected addresses?",
      "zh": "确定要清空选中邮箱的发件箱吗？"
    },
    "multiDelete": {
      "en": "Multi Delete",
      "zh": "批量删除"
    },
    "multiDeleteTip": {
      "en": "Are you sure to delete selected addresses?",
      "zh": "确定要删除选中的邮箱吗？"
    },
    "emailAddress": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "newPassword": {
      "en": "New Password",
      "zh": "新密码"
    },
    "passwordResetSuccess": {
      "en": "Password reset successfully",
      "zh": "密码重置成功"
    },
    "pleaseSelectAddress": {
      "en": "Please select a mailbox",
      "zh": "请选择邮箱"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "resetPassword": {
      "en": "Reset Password",
      "zh": "重置密码"
    },
    "selectAll": {
      "en": "Select All of This Page",
      "zh": "全选本页"
    },
    "selectedItems": {
      "en": "Selected",
      "zh": "已选择"
    },
    "send_count": {
      "en": "Send Count",
      "zh": "发送数量"
    },
    "showCredential": {
      "en": "Show Mail Address Credential",
      "zh": "查看邮箱地址凭证"
    },
    "source_meta": {
      "en": "Source",
      "zh": "来源"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    },
    "unselectAll": {
      "en": "Unselect All",
      "zh": "取消全选"
    },
    "updated_at": {
      "en": "Update At",
      "zh": "更新时间"
    },
    "viewMails": {
      "en": "View Mails",
      "zh": "查看邮件"
    },
    "viewSendBox": {
      "en": "View SendBox",
      "zh": "查看发件箱"
    }
  },
  "views.admin.UserOauth2Settings": {
    "addOauth2": {
      "en": "Add Oauth2",
      "zh": "添加 Oauth2"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "enableEmailFormat": {
      "en": "Enable Email Format",
      "zh": "启用邮箱格式转换"
    },
    "enableMailAllowList": {
      "en": "Enable Mail Address Allow List(Manually enterable)",
      "zh": "启用邮件地址白名单(可手动输入, 回车增加)"
    },
    "icon": {
      "en": "Icon (SVG, please ensure trusted source)",
      "zh": "图标 (SVG, 请确保来源可信)"
    },
    "iconPreview": {
      "en": "Preview",
      "zh": "预览"
    },
    "mailAllowList": {
      "en": "Mail Address Allow List",
      "zh": "邮件地址白名单"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "name": {
      "en": "Name",
      "zh": "名称"
    },
    "oauth2Type": {
      "en": "Oauth2 Type",
      "zh": "Oauth2 类型"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Save Success",
      "zh": "保存成功"
    },
    "tip": {
      "en": "Third-party login will automatically use the user's email to register an account (the same email will be regarded as the same account), this account is the same as the registered account, and you can also set the password through the forget password",
      "zh": "第三方登录会自动使用用户邮箱注册账号(邮箱相同将视为同一账号), 此账号和注册的账号相同, 也可以通过忘记密码设置密码"
    },
    "userEmailFormat": {
      "en": "Email Regex Pattern",
      "zh": "邮箱正则表达式"
    },
    "userEmailFormatTip": {
      "en": "Use regex to transform email. Example: ^(.+){'@'}old\\.com$ with $1{'@'}new.com",
      "zh": "使用正则转换邮箱。示例: ^(.+){'@'}old\\.com$ 配合 $1{'@'}new.com"
    },
    "userEmailReplace": {
      "en": "Replace Template",
      "zh": "替换模板"
    }
  },
  "views.admin.Statistics": {
    "refresh": { "en": "Refresh", "zh": "刷新" },
    "dateRange": { "en": "Time range", "zh": "时间范围" },
    "days7": { "en": "Last 7 days", "zh": "近 7 天" },
    "days30": { "en": "Last 30 days", "zh": "近 30 天" },
    "today": { "en": "Today", "zh": "今天" },
    "rangeLimit": { "en": "Select a range of up to 30 days.", "zh": "单次最多查看 30 天，请缩小日期范围。" },
    "rangeHelp": { "en": "Up to 30 days", "zh": "最多 30 天" },
    "applyRange": { "en": "Apply", "zh": "应用" },
    "received": { "en": "Incoming mail", "zh": "接收邮件数" },
    "newAddresses": { "en": "Mailboxes created", "zh": "邮箱创建数" },
    "sent": { "en": "Outgoing mail", "zh": "发送邮件数" },
    "newUsers": { "en": "User registrations", "zh": "用户注册数" },
    "chartLabel": { "en": "{title}: {count}", "zh": "{title}：{count}" },
    "loadError": { "en": "Could not load statistics. Try refreshing.", "zh": "统计加载失败，请刷新重试。" },
    "activeAddressCount7days": { "en": "Active mailboxes (7 days)", "zh": "7 天活跃邮箱" },
    "activeAddressCount30days": { "en": "Active mailboxes (30 days)", "zh": "30 天活跃邮箱" },
    "activeUserCount7days": { "en": "Active users (7 days)", "zh": "7 天活跃用户" },
    "activeUserCount30days": { "en": "Active users (30 days)", "zh": "30 天活跃用户" },
    "addressCount": {
      "en": "Total mailboxes",
      "zh": "邮箱总数"
    },
    "mailCount": {
      "en": "Total mail",
      "zh": "邮件总数"
    },
    "sendMailCount": {
      "en": "Total sent",
      "zh": "发件总数"
    },
    "userCount": {
      "en": "Total users",
      "zh": "用户总数"
    }
  },
  "views.admin.SenderAccess": {
    "reviewStatus": {
      "en": "Review status",
      "zh": "审核状态"
    },
    "pending": {
      "en": "Pending",
      "zh": "待审核"
    },
    "reviewed": {
      "en": "Reviewed",
      "zh": "已审核"
    },
    "revoked": {
      "en": "Revoked",
      "zh": "已失效"
    },
    "action": {
      "en": "Action",
      "zh": "操作"
    },
    "address": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "balance": {
      "en": "Balance",
      "zh": "余额"
    },
    "created_at": {
      "en": "Created At",
      "zh": "创建时间"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteTip": {
      "en": "Are you sure to delete this?",
      "zh": "确定删除吗？"
    },
    "disable": {
      "en": "Disable",
      "zh": "禁用"
    },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "is_enabled": {
      "en": "Is Enabled",
      "zh": "是否启用"
    },
    "itemCount": {
      "en": "itemCount",
      "zh": "总数"
    },
    "modalTip": {
      "en": "Please input the sender balance",
      "zh": "请输入发件额度"
    },
    "modify": {
      "en": "Modify",
      "zh": "修改"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    }
  },
  "views.index.LocalAddress": {
    "loginMethod": {
      "en": "Login Method",
      "zh": "登录方式"
    },
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "address": {
      "en": "Address",
      "zh": "地址"
    },
    "bindAddressSuccess": {
      "en": "Bind Address Success",
      "zh": "绑定地址成功"
    },
    "changeMailAddress": {
      "en": "Change Mail Address",
      "zh": "切换邮箱地址"
    },
    "create_or_bind": {
      "en": "Create or Bind",
      "zh": "创建或绑定"
    },
    "success": {
      "en": "success",
      "zh": "成功"
    },
    "tip": {
      "en": "These addresses are stored in your browser, maybe loss if you clear the browser cache.",
      "zh": "这些地址存储在您的浏览器中，如果您清除浏览器缓存，可能会丢失。"
    },
    "unbindMailAddress": {
      "en": "Unbind Mail Address credential",
      "zh": "解绑邮箱地址"
    }
  },
  "views.admin.DatabaseManager": {
    "code_db_version": {
      "en": "Code Needed DB Version",
      "zh": "需要的数据库版本"
    },
    "current_db_version": {
      "en": "Current DB Version",
      "zh": "当前数据库版本"
    },
    "current_database_size": {
      "en": "Current Database Size",
      "zh": "当前数据库大小"
    },
    "free_plan": {
      "en": "Free",
      "zh": "Free"
    },
    "init": {
      "en": "Initialize Database",
      "zh": "初始化数据库"
    },
    "initializationSuccess": {
      "en": "Database initialized successfully",
      "zh": "数据库初始化成功"
    },
    "migration": {
      "en": "Migrate Database",
      "zh": "升级数据库 Schema"
    },
    "migrationSuccess": {
      "en": "Database migrated successfully",
      "zh": "数据库升级成功"
    },
    "need_initialization_tip": {
      "en": "Database initialization is required. Please initialize the database.",
      "zh": "需要初始化数据库，请初始化数据库"
    },
    "need_migration_tip": {
      "en": "Database migration is required. Please migrate the database.",
      "zh": "需要迁移数据库，请迁移数据库"
    },
    "paid_plan": {
      "en": "Workers Paid",
      "zh": "Workers Paid"
    },
    "plan": {
      "en": "Workers Plan",
      "zh": "Workers 套餐"
    },
    "plan_placeholder": {
      "en": "Select your Cloudflare Workers plan",
      "zh": "请选择 Cloudflare Workers 套餐"
    },
    "planSaved": {
      "en": "Workers plan saved",
      "zh": "Workers 套餐已保存"
    },
    "single_database_limit": {
      "en": "Database Capacity Limit",
      "zh": "数据库容量上限"
    },
    "storage_description": {
      "en": "Compare the current database size with your plan limits.",
      "zh": "将当前数据库大小与套餐容量上限进行对比"
    },
    "storage_tip": {
      "en": "Usage is calculated from the current database size and the selected plan limit.",
      "zh": "使用率按当前数据库大小与所选套餐的数据库容量上限计算。"
    },
    "storage_title": {
      "en": "D1 Storage Capacity",
      "zh": "D1 存储容量"
    },
    "storage_usage": {
      "en": "Capacity Usage",
      "zh": "容量使用率"
    },
    "unavailable": {
      "en": "Unavailable",
      "zh": "暂不可用"
    }
  },
  "views.admin.IpBlacklistSettings": {
    "asn_blacklist": {
      "en": "ASN Organization Blacklist",
      "zh": "ASN 组织（运营商）黑名单"
    },
    "asn_blacklist_placeholder": {
      "en": "Enter ASN organization (e.g., Google, Amazon)",
      "zh": "输入 ASN 组织名称（例如：Google, Amazon）"
    },
    "daily_request_limit": {
      "en": "Daily Request Limit",
      "zh": "每日请求次数上限"
    },
    "daily_request_limit_placeholder": {
      "en": "Enter limit (e.g., 1000)",
      "zh": "输入限制次数（例如：1000）"
    },
    "enable_daily_limit": {
      "en": "Enable Daily Request Limit",
      "zh": "启用每日请求限流"
    },
    "enable_daily_limit_tip": {
      "en": "Limit the number of API requests per IP address per day",
      "zh": "限制每个 IP 地址每天的 API 请求次数"
    },
    "enable_ip_blacklist": {
      "en": "Enable IP Blacklist",
      "zh": "启用 IP 黑名单"
    },
    "enable_ip_whitelist": {
      "en": "Enable IP Whitelist (Strict)",
      "zh": "启用 IP 白名单（严格模式）"
    },
    "enable_tip": {
      "en": "Block IPs matching blacklist patterns from accessing rate-limited APIs",
      "zh": "阻止匹配黑名单的 IP 访问限流 API"
    },
    "enable_whitelist_tip": {
      "en": "Strict mode: ONLY IPs matching the whitelist can access rate-limited APIs. All other IPs will be denied.",
      "zh": "严格模式：仅允许匹配白名单的 IP 访问限流 API，其他所有 IP 将被拒绝"
    },
    "fingerprint_blacklist": {
      "en": "Browser Fingerprint Blacklist",
      "zh": "浏览器指纹黑名单"
    },
    "fingerprint_blacklist_placeholder": {
      "en": "Enter fingerprint ID (e.g., a1b2c3d4e5f6g7h8)",
      "zh": "输入指纹 ID（例如：a1b2c3d4e5f6g7h8）"
    },
    "ip_blacklist": {
      "en": "IP Blacklist Patterns",
      "zh": "IP 黑名单匹配模式"
    },
    "ip_blacklist_placeholder": {
      "en": "Enter pattern (e.g., 192.168.1 or ^10\\.0\\.0\\.5$)",
      "zh": "输入匹配模式（例如：192.168.1 或 ^10\\.0\\.0\\.5$）"
    },
    "ip_whitelist": {
      "en": "IP Whitelist Patterns",
      "zh": "IP 白名单匹配模式"
    },
    "ip_whitelist_placeholder": {
      "en": "Exact IP (e.g., 1.2.3.4) or anchored regex (e.g., ^192\\.168\\.1\\.\\d+$)",
      "zh": "精确 IP(如 1.2.3.4)或锚定正则(如 ^192\\.168\\.1\\.\\d+$)"
    },
    "manualInputPrompt": {
      "en": "Type pattern and press Enter to add",
      "zh": "输入匹配模式后按回车键添加"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Save Success",
      "zh": "保存成功"
    },
    "tip_asn": {
      "en": "ASN Organization: Block by ISP/provider. Case-insensitive text matching or regex.",
      "zh": "ASN 组织：根据运营商/ISP 拉黑。支持不区分大小写的文本匹配或正则表达式。"
    },
    "tip_daily_limit": {
      "en": "Daily Limit: Restrict the maximum number of requests per IP address per day (1-1000000).",
      "zh": "每日限流：限制单个 IP 地址每天最多请求次数（1-1000000）。"
    },
    "tip_fingerprint": {
      "en": "Browser Fingerprint: Block by browser fingerprint. Supports exact matching or regex patterns.",
      "zh": "浏览器指纹：根据浏览器指纹拉黑。支持完全匹配或正则表达式。"
    },
    "tip_ip": {
      "en": "IP Blacklist: Supports text matching (e.g., \"192.168.1\") or regex (e.g., \"^10\\.0\\.0\\.5$\").",
      "zh": "IP 黑名单：支持文本匹配（如 \"192.168.1\"）或正则表达式（如 \"^10\\.0\\.0\\.5$\"）。"
    },
    "tip_scope": {
      "en": "Applies to: Create Address, Send Mail, External Send Mail API, User Registration, Verify Code",
      "zh": "作用范围：创建邮箱地址、发送邮件、外部发送邮件 API、用户注册、验证码验证"
    },
    "tip_whitelist": {
      "en": "IP Whitelist: Strict allowlist — plain entries must be EXACT IP matches (no substring). Use anchored regex (^...$) for ranges. Whitelisted IPs skip blacklist checks.",
      "zh": "IP 白名单: 严格放行名单——纯文本必须是精确 IP(不支持子串匹配), 批量放行请用锚定正则 ^...$. 命中白名单的 IP 将跳过黑名单检查."
    },
    "title": {
      "en": "IP Blacklist Settings",
      "zh": "IP 黑名单设置"
    },
    "whitelist_empty_warning": {
      "en": "IP whitelist is enabled but the list is empty. This is ignored by the server to prevent lockout. Please add at least one entry before enabling.",
      "zh": "IP 白名单已启用但列表为空，服务端将忽略该开关以防止锁死。请先添加至少一条白名单条目再启用。"
    }
  },
  "views.admin.UserAddressManagement": {
    "mail_count": {
      "en": "Mail Count",
      "zh": "邮件数量"
    },
    "emailAddress": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "send_count": {
      "en": "Send Count",
      "zh": "发送数量"
    },
    "success": {
      "en": "success",
      "zh": "成功"
    }
  },
  "views.admin.UserManagement": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "address_count": {
      "en": "Mailbox Count",
      "zh": "邮箱数量"
    },
    "changeRole": {
      "en": "Change Role",
      "zh": "更改角色"
    },
    "createUser": {
      "en": "Create User",
      "zh": "创建用户"
    },
    "created_at": {
      "en": "Created At",
      "zh": "创建时间"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteUser": {
      "en": "Delete User",
      "zh": "删除用户"
    },
    "deleteUserTip": {
      "en": "Are you sure you want to delete this user?",
      "zh": "确定要删除此用户吗？"
    },
    "domains": {
      "en": "Domains",
      "zh": "域名"
    },
    "email": {
      "en": "Account Email",
      "zh": "用户邮箱"
    },
    "itemCount": {
      "en": "itemCount",
      "zh": "总数"
    },
    "password": {
      "en": "Password",
      "zh": "密码"
    },
    "pleaseInput": {
      "en": "Please input complete information",
      "zh": "请输入完整信息"
    },
    "prefix": {
      "en": "Prefix",
      "zh": "前缀"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "resetPassword": {
      "en": "Reset Password",
      "zh": "重置密码"
    },
    "role": {
      "en": "Role",
      "zh": "角色"
    },
    "roleDonotExist": {
      "en": "Current Role does not exist",
      "zh": "当前角色不存在"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    },
    "userAddressManagement": {
      "en": "Mailbox Management",
      "zh": "邮箱管理"
    },
    "user_email": {
      "en": "User Email",
      "zh": "用户邮箱"
    }
  },
  "views.admin.Telegram": {
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "enableGlobalMailPush": {
      "en": "Enable Global Mail Push(Manually input telegram Chat ID)",
      "zh": "启用全局邮件推送(手动输入邮箱管理员的 telegram Chat ID, 回车增加)"
    },
    "enableTelegramAllowList": {
      "en": "Enable Telegram Allow List(Manually input Chat ID)",
      "zh": "启用 Telegram 白名单(手动输入 Chat ID, 回车增加)"
    },
    "globalMailPushList": {
      "en": "Global Mail Push Chat ID List",
      "zh": "全局邮件推送 Chat ID 列表"
    },
    "globalMailPushListTip": {
      "en": "Support chat_id of private chat/group/channel. You can send a message to your bot, then visit this link to see chat_id, https://api.telegram.org/bot<Replace with your BOT TOKEN>/getUpdates",
      "zh": "支持对话/群组/频道的 Chat ID, 您可以发送一条消息给您的机器人，然后访问此链接来查看 chat_id, https://api.telegram.org/bot<这里替换成您的 BOT TOKEN>/getUpdates"
    },
    "init": {
      "en": "Init",
      "zh": "初始化"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "miniAppUrl": {
      "en": "Telegram Mini App URL",
      "zh": "电报小程序 URL(请输入你部署的电报小程序网页地址)"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "status": {
      "en": "Check Status",
      "zh": "查看状态"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    },
    "telegramAllowList": {
      "en": "Telegram Allow List(Manually input telegram Chat ID)",
      "zh": "Telegram 白名单(手动输入 Chat ID, 回车增加)"
    }
  },
  "views.admin.BatchExportModal": {
    "title": {
      "en": "Export login links",
      "zh": "导出登录链接"
    },
    "spreadsheet": {
      "en": "Spreadsheet-safe CSV (Excel, Google Sheets)",
      "zh": "电子表格安全 CSV（Excel、Google 表格）"
    },
    "spreadsheetTip": {
      "en": "Cells that start with =, +, -, {'@'}, tab or carriage return get a leading ' so spreadsheets keep them as text. Programs reading this file will see the ' as part of the value.",
      "zh": "以 =、+、-、{'@'}、制表符或回车开头的单元格会加上前导 '，使表格软件将其作为文本显示。程序读取此文件时，' 会成为值的一部分。"
    },
    "raw": {
      "en": "Lossless CSV (scripts and programs)",
      "zh": "无损 CSV（脚本和程序）"
    },
    "rawTip": {
      "en": "Standard CSV with the original addresses and login links unchanged. Do not open it in a spreadsheet if an address starts with =, +, - or {'@'}.",
      "zh": "标准 CSV，原样保留地址和登录链接。如果地址以 =、+、- 或 {'@'} 开头，请勿用表格软件打开。"
    },
    "download": {
      "en": "Download CSV",
      "zh": "下载 CSV"
    },
    "close": {
      "en": "Close",
      "zh": "关闭"
    }
  },
  "views.admin.BatchCreate": {
    "oneLetterLimit": {
      "en": "For one-letter names on the same domain, request at most 26 mailboxes.",
      "zh": "同一域名下，使用 1 位随机字母时最多可创建 26 个邮箱。"
    },
    "randomNameTip": { "en": "Mailbox names are generated randomly.", "zh": "邮箱名称将随机生成。" },
    "batchCount": {
      "en": "Number to create (1–100)",
      "zh": "创建数量（1-100）"
    },
    "createBatch": {
      "en": "Create batch",
      "zh": "批量创建"
    },
    "batchValidation": {
      "en": "Choose a domain and an integer count from 1 to 100. Custom subdomains cannot be empty.",
      "zh": "请选择域名并输入 1–100 的整数数量，自定义子域名不能为空。"
    },
    "batchProgress": {
      "en": "Completed: {completed} / {requested}",
      "zh": "已完成：{completed} / {requested}"
    },
    "batchStopped": {
      "en": "Batch stopped. Interrupted requests may have created a mailbox with an unknown outcome. Known successes can still be exported.",
      "zh": "批量创建已停止。中断的请求可能已创建邮箱，结果未知。仍可导出已确认成功的记录。"
    },
    "exportCsv": {
      "en": "Export CSV",
      "zh": "导出 CSV"
    },
    "clearResults": {
      "en": "Clear results",
      "zh": "清空结果"
    },
    "batchTotal": {
      "en": "Saved results: {count}",
      "zh": "已保存结果：{count}"
    },
    "batchSecurity": {
      "en": "Anyone holding these links can access the mailboxes. Private deployments still require site-access credentials. Results stay in memory until you leave this view or clear them.",
      "zh": "任何持有这些链接的人都可访问邮箱。私有部署仍需要站点访问凭据。结果仅保存在内存中，离开此页面或清空后即消失。"
    },
  },
  "views.admin.CreateAccount": {
    "customPrefix": {
      "en": "Custom prefix",
      "zh": "自定义前缀"
    },
    "customPrefixTip": {
      "en": "Leave blank to use the site prefix. The prefix and name together follow the site’s character rules and can be up to 30 characters.",
      "zh": "留空时使用站点前缀。自定义前缀与名称合计最多 30 位，字符须符合站点规则。"
    },
    "nameMode": {
      "en": "Email address",
      "zh": "邮箱地址"
    },
    "manualName": {
      "en": "Manual name",
      "zh": "手动填写"
    },
    "randomName": {
      "en": "Random address",
      "zh": "随机地址"
    },
    "randomNameUnavailable": {
      "en": "Could not generate a valid random address. Try again or change the prefix or length.",
      "zh": "本次未能生成有效的随机地址。请重试，或修改前缀或位数。"
    },
    "invalidCombinedName": {
      "en": "The prefix and name together must follow the site’s character rules and fit within 30 characters.",
      "zh": "自定义前缀和名称合计最多 30 位，字符须符合站点规则。"
    },
    "randomNameLength": {
      "en": "Random address length (1–30)",
      "zh": "生成邮箱地址的位数（1–30）："
    },
    "expiresAt": {
      "en": "Expiration (Optional)",
      "zh": "过期时间（可选）"
    },
    "neverExpires": {
      "en": "Never expires",
      "zh": "永不过期"
    },
    "expiry1h": {
      "en": "1 hour",
      "zh": "1 小时"
    },
    "expiry24h": {
      "en": "24 hours",
      "zh": "24 小时"
    },
    "expiry3d": {
      "en": "3 days",
      "zh": "3 天"
    },
    "expiry7d": {
      "en": "1 week",
      "zh": "1 周"
    },
    "expiry30d": {
      "en": "30 days",
      "zh": "30 天"
    },
    "expiryCustom": {
      "en": "Custom date & time (YYYY-MM-DD HH:mm:ss)",
      "zh": "自定义日期时间 (YYYY-MM-DD HH:mm:ss)"
    },
    "selectExpiryDateTime": {
      "en": "YYYY-MM-DD HH:mm:ss",
      "zh": "YYYY-MM-DD HH:mm:ss"
    },
    "invalidExpiryDateTime": {
      "en": "Please select a valid future expiration date & time",
      "zh": "请选择将来的有效过期日期时间"
    },
    "creationMode": { "en": "Creation mode", "zh": "创建方式" },
    "singleMode": { "en": "Single creation", "zh": "单个创建" },
    "batchMode": { "en": "Batch creation", "zh": "批量创建" },
    "domain": { "en": "Domain", "zh": "域名" },
    "address": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "addressCredential": {
      "en": "Mail Address Credential",
      "zh": "邮箱地址凭证"
    },
    "addressCredentialTip": {
      "en": "Please copy the Mail Address Credential and you can use it to login to your email account.",
      "zh": "请复制邮箱地址凭证，你可以使用它登录你的邮箱。"
    },
    "addressPassword": {
      "en": "Mailbox Password",
      "zh": "邮箱密码"
    },
    "createEmailAddress": {
      "en": "Create Email Address",
      "zh": "创建邮箱"
    },
    "enableCustomSubdomain": {
      "en": "Use Custom Subdomain",
      "zh": "使用自定义子域名"
    },
    "enablePrefix": {
      "en": "If enable Prefix",
      "zh": "是否启用前缀"
    },
    "enableRandomSubdomain": {
      "en": "Use Random Subdomain",
      "zh": "启用随机子域名"
    },
    "fillInAllFields": {
      "en": "Please fill in all fields",
      "zh": "请填写完整信息"
    },
    "generateName": {
      "en": "Generate random address",
      "zh": "生成随机地址"
    },
    "linkWithAddressCredential": {
      "en": "Open to auto login email link",
      "zh": "打开即可自动登录邮箱的链接"
    },
    "normalSubdomain": {
      "en": "Normal Domain",
      "zh": "普通域名"
    },
    "randomSubdomainTip": {
      "en": "When enabled, the created address will use a random subdomain. Recommended for receiving only. Requires a wildcard MX DNS record on the base domain — see the random subdomain docs.",
      "zh": "启用后，创建出来的地址会自动挂在随机子域名下，建议仅用于收件。需要在基础域名 DNS 中配置通配 MX 记录，详见随机子域名文档。"
    },
    "successTip": {
      "en": "Success Created",
      "zh": "创建成功"
    }
  },
  "views.admin.UserSettings": {
    "emailCheckRegex": {
      "en": "Email Check Regex (e.g. ^[^.]+{'@'}.+$ to disallow dots before {'@'})",
      "zh": "邮箱正则校验 (例如 ^[^.]+{'@'}.+$ 禁止{'@'}前面有.)"
    },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "enableEmailCheckRegex": {
      "en": "Enable Email Check Regex",
      "zh": "启用邮箱正则校验"
    },
    "enableMailAllowList": {
      "en": "Enable Mail Address Allow List(Manually enterable)",
      "zh": "启用邮件地址白名单(可手动输入, 回车增加)"
    },
    "enableMailVerify": {
      "en": "Enable Mail Verify (Send address must be an address in the system with a balance and can send mail normally)",
      "zh": "启用邮件验证(发送地址必须是系统中能有余额且能正常发送邮件的地址)"
    },
    "enableUserRegister": {
      "en": "Allow User Register",
      "zh": "允许用户注册"
    },
    "mailAllowList": {
      "en": "Mail Address Allow List",
      "zh": "邮件地址白名单"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "maxAddressCount": {
      "en": "Maximum number of email addresses that can be binded (0 = Unlimited)",
      "zh": "可绑定最大邮箱地址数量（0 为不限制）"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Save Success",
      "zh": "保存成功"
    },
    "verifyMailSender": {
      "en": "Verify Mail Sender",
      "zh": "验证邮件发送地址"
    },
    "fallbackEmailSenders": {
      "en": "Fallback email senders",
      "zh": "备用验证码发件人"
    }
  },
  "views.admin.RoleAddressConfig": {
    "maxAddressCount": {
      "en": "Max Address Count (0 = Unlimited)",
      "zh": "最大地址数量（0 为不限制）"
    },
    "noRolesAvailable": {
      "en": "No roles available in system config",
      "zh": "系统配置中没有可用的角色"
    },
    "notConfigured": {
      "en": "Not Configured (Use Global Settings)",
      "zh": "未配置（使用全局设置）"
    },
    "role": {
      "en": "Role",
      "zh": "角色"
    },
    "roleConfigDesc": {
      "en": "Configure maximum address count for each user role. Role-based limits take priority over global settings. Set 0 for unlimited.",
      "zh": "为每个用户角色配置最大地址数量。角色配置优先于全局设置。设置为 0 表示不限制。"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    }
  },
  "views.common.Appearance": {
    "inboxShowTotal": {
      "en": "Show total pages",
      "zh": "显示总页数"
    },
    "autoLoadRemoteImages": {
      "en": "Automatically load external images in mail body",
      "zh": "自动加载邮件正文中的外部图片"
    },
    "autoRefreshInterval": {
      "en": "Auto Refresh Interval(Sec)",
      "zh": "自动刷新间隔(秒)"
    },
    "bottom": {
      "en": "bottom",
      "zh": "底部"
    },
    "globalTabplacement": {
      "en": "Global Tab Placement",
      "zh": "全局选项卡位置"
    },
    "left": {
      "en": "left",
      "zh": "左侧"
    },
    "themeSettings": {
      "en": "Theme & Colors",
      "zh": "主题与配色"
    },
    "themeMode": {
      "en": "Theme Mode",
      "zh": "主题模式"
    },
    "themeModeAuto": {
      "en": "Auto",
      "zh": "自动"
    },
    "themeModeLight": {
      "en": "Light",
      "zh": "浅色"
    },
    "themeModeDark": {
      "en": "Dark",
      "zh": "深色"
    },
    "lightTheme": {
      "en": "Light Theme",
      "zh": "浅色主题"
    },
    "darkTheme": {
      "en": "Dark Theme",
      "zh": "深色主题"
    },
    "emerald-light": { "en": "Emerald", "zh": "翡翠绿" },
    "monochrome-light": { "en": "Minimal", "zh": "极简" },
    "apple-light": { "en": "Apple Blue", "zh": "苹果蓝" },
    "indigo-light": { "en": "Indigo", "zh": "靛蓝" },
    "amber-light": { "en": "Amber", "zh": "琥珀色" },
    "emerald-dark": { "en": "Supabase Emerald", "zh": "Supabase 翡翠绿" },
    "monochrome-dark": { "en": "Minimal Dark", "zh": "极简深色" },
    "apple-dark": { "en": "Apple Graphite", "zh": "苹果石墨灰" },
    "indigo-dark": { "en": "Obsidian Indigo", "zh": "黑曜靛蓝" },
    "amber-dark": { "en": "Warm Amber", "zh": "暖琥珀色" },
    "mailboxSplitSize": {
      "en": "Left list width in two-column mailbox view",
      "zh": "邮箱双栏视图左侧列表宽度占比"
    },
    "mailListView": {
      "en": "Full-width mailbox list view",
      "zh": "邮箱全宽列表视图"
    },
    "mailListPreviewLineClamp": {
      "en": "Body Preview Lines",
      "zh": "正文预览行数"
    },
    "off": {
      "en": "Off",
      "zh": "关闭"
    },
    "preferShowTextMail": {
      "en": "Display text Mail by default",
      "zh": "默认以文本显示邮件"
    },
    "right": {
      "en": "right",
      "zh": "右侧"
    },
    "top": {
      "en": "top",
      "zh": "顶部"
    },
    "useIframeShowMail": {
      "en": "Use iframe Show HTML Mail",
      "zh": "使用iframe显示HTML邮件"
    },
    "useSideMargin": {
      "en": "Turn on the side margins on the left and right sides of the page",
      "zh": "开启页面左右两侧侧边距"
    },
    "useSimpleIndex": {
      "en": "Use Simple Index",
      "zh": "使用极简主页"
    },
    "useUTCDate": {
      "en": "Use UTC Date",
      "zh": "使用 UTC 时间"
    }
  },
  "views.admin.AccountSettings": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "add": {
      "en": "Add",
      "zh": "添加"
    },
    "address_block_list": {
      "en": "Address Block Keywords for Users(Admin can skip)",
      "zh": "邮件地址屏蔽关键词(管理员可跳过检查)"
    },
    "address_block_list_placeholder": {
      "en": "Please enter the keywords you want to block",
      "zh": "请输入您想要屏蔽的关键词"
    },
    "block_receive_unknow_address_email": {
      "en": "Block receive unknow address email",
      "zh": "禁止接收未知地址邮件"
    },
    "cancel": {
      "en": "Cancel",
      "zh": "取消"
    },
    "config": {
      "en": "Config",
      "zh": "配置"
    },
    "create_address_subdomain_match": {
      "en": "Allow Subdomain Suffix Match When Creating Address",
      "zh": "创建邮箱时允许子域名后缀匹配"
    },
    "create_address_subdomain_match_env_locked": {
      "en": "Worker env ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH is currently false. The saved admin switch can be modified, but it will not take effect until env is enabled or removed.",
      "zh": "当前 Worker 环境变量 ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH 为 false。后台开关仍可保存，但在 env 打开或移除前不会生效。"
    },
    "create_address_subdomain_match_follow_env": {
      "en": "Follow Environment Variable",
      "zh": "跟随环境变量"
    },
    "create_address_subdomain_match_follow_env_note": {
      "en": "Choosing \"Follow Environment Variable\" clears the admin override and returns to the unset state. The effective result is still controlled by the Worker env and the precedence rules.",
      "zh": "选择“跟随环境变量”会清空后台覆盖，恢复为未设置状态；最终是否开启仍由 Worker env 和优先级规则决定。"
    },
    "create_address_subdomain_match_force_disable": {
      "en": "Force Disable",
      "zh": "强制关闭"
    },
    "create_address_subdomain_match_force_enable": {
      "en": "Force Enable",
      "zh": "强制开启"
    },
    "create_address_subdomain_match_note": {
      "en": "RANDOM_SUBDOMAIN_DOMAINS already allows random or manual subdomains for listed base domains. This switch additionally allows API callers to specify subdomains under other allowed base domains.",
      "zh": "RANDOM_SUBDOMAIN_DOMAINS 已允许在所列基础域名下随机生成或手动输入子域名；此开关额外允许 API 在其他已授权基础域名下指定子域名。"
    },
    "create_address_subdomain_match_tip": {
      "en": "Only affects /api/new_address and /admin/new_address domain validation. Example: when enabled, foo.example.com can match configured base domain example.com.",
      "zh": "仅影响 /api/new_address 和 /admin/new_address 的域名校验。例如开启后，foo.example.com 可以匹配已配置的基础域名 example.com。"
    },
    "delete_original": {
      "en": "Delete original after forwarding",
      "zh": "转发成功后删除原邮件"
    },
    "delete_rule": {
      "en": "Delete",
      "zh": "删除"
    },
    "delete_rule_confirm": {
      "en": "Are you sure you want to delete this rule?",
      "zh": "确定要删除这条规则吗？"
    },
    "delete_success": {
      "en": "Delete Success",
      "zh": "删除成功"
    },
    "domain_list": {
      "en": "Domain List (Optional)",
      "zh": "域名列表（可选）"
    },
    "email_forwarding_config": {
      "en": "Email Forwarding Configuration",
      "zh": "邮件转发配置"
    },
    "forward_address": {
      "en": "Forward Address",
      "zh": "转发地址"
    },
    "forward_address_required": {
      "en": "Forward address is required",
      "zh": "转发地址不能为空"
    },
    "forward_placeholder": {
      "en": "forward{'@'}example.com",
      "zh": "forward{'@'}example.com"
    },
    "forwarding_rule_warning": {
      "en": "Each rule will run independently. Forward address needs to be a verified address.",
      "zh": "每条规则独立运行，转发地址需要为已验证的地址。"
    },
    "fromBlockList": {
      "en": "Block Keywords for receive email",
      "zh": "接收邮件地址屏蔽关键词"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "match_all": {
      "en": "All",
      "zh": "全部"
    },
    "match_any": {
      "en": "Any",
      "zh": "任一"
    },
    "noLimitSendAddressList": {
      "en": "No Balance Limit Send Address List",
      "zh": "无余额限制发送地址列表"
    },
    "regex_invalid": {
      "en": "Invalid regex pattern",
      "zh": "无效的正则表达式"
    },
    "regex_too_long": {
      "en": "Regex pattern too long (max 200 characters)",
      "zh": "正则表达式过长（最大200字符）"
    },
    "rule_index": {
      "en": "Rule",
      "zh": "规则"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "select_domain": {
      "en": "Select Domain",
      "zh": "选择域名"
    },
    "send_address_block_list": {
      "en": "Address Block Keywords for send email",
      "zh": "发送邮件地址屏蔽关键词"
    },
    "send_mail_daily_limit": {
      "en": "Daily Limit",
      "zh": "每日额度"
    },
    "send_mail_daily_limit_invalid": {
      "en": "Daily limit must be an integer greater than or equal to -1",
      "zh": "每日额度必须是大于等于 -1 的整数"
    },
    "send_mail_limit": {
      "en": "Send Mail Limit",
      "zh": "发信额度"
    },
    "send_mail_limit_tip": {
      "en": "This applies to all send channels. Use -1 for unlimited and 0 to block sending.",
      "zh": "对全部发信渠道生效。-1 表示无限，0 表示禁止发送。"
    },
    "send_mail_monthly_limit": {
      "en": "Monthly Limit",
      "zh": "每月额度"
    },
    "send_mail_monthly_limit_invalid": {
      "en": "Monthly limit must be an integer greater than or equal to -1",
      "zh": "每月额度必须是大于等于 -1 的整数"
    },
    "source_match_mode": {
      "en": "Match Mode",
      "zh": "匹配模式"
    },
    "source_patterns": {
      "en": "Source Address Regex (Optional)",
      "zh": "来源地址正则（可选）"
    },
    "source_patterns_placeholder": {
      "en": "e.g. gmail.com",
      "zh": "例如: gmail.com"
    },
    "recipient_patterns": {
      "en": "Recipient Address Regex (Optional)",
      "zh": "收件人地址正则（可选）"
    },
    "recipient_patterns_placeholder": {
      "en": "e.g. admin",
      "zh": "例如: admin"
    },
    "source_patterns_tip": {
      "en": "Domain, sender regex and recipient regex filters must all match. Empty filters are ignored. Regex matching is case-insensitive and uses the full envelope address, not the message headers.",
      "zh": "域名、来源正则和收件人正则需同时满足，留空则跳过该条件。正则不区分大小写，匹配完整的信封地址，而非邮件头。"
    },
    "successTip": {
      "en": "Save Success",
      "zh": "保存成功"
    },
    "tip": {
      "en": "You can manually input the following multiple select input and enter",
      "zh": "您可以手动输入以下多选输入框, 回车增加"
    },
    "verified_address_list": {
      "en": "Verified Address List(Can send email by cf internal api)",
      "zh": "已验证地址列表(可通过 cf 内部 api 发送邮件)"
    }
  },
  "views.admin.Mails": {
    "addressQueryTip": {
      "en": "Leave blank to query all addresses",
      "zh": "留空查询所有地址"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    }
  },
  "views.admin.Maintenance": {
    "expiredAddressLabel": {
      "en": "Cleanup expired addresses",
      "zh": "清理已过期的邮箱地址"
    },
    "addCustomSql": {
      "en": "Add Custom SQL",
      "zh": "添加自定义 SQL"
    },
    "addressCreateLabel": {
      "en": "Cleanup the address created before n days",
      "zh": "清理 n 天前创建的地址"
    },
    "autoCleanup": {
      "en": "Auto cleanup",
      "zh": "自动清理"
    },
    "basicCleanup": {
      "en": "Basic Cleanup",
      "zh": "基础清理"
    },
    "cleanupNow": {
      "en": "Cleanup now",
      "zh": "立即清理"
    },
    "cleanupSuccess": {
      "en": "Cleanup success",
      "zh": "清理成功"
    },
    "cronTip": {
      "en": "Enable cron cleanup, need to configure [crons] in worker, please refer to the document, setting 0 days means clear all",
      "zh": "启用定时清理, 需在 worker 配置 [crons] 参数, 请参考文档, 配置为 0 天表示全部清空"
    },
    "customSqlCleanup": {
      "en": "Custom SQL Cleanup",
      "zh": "自定义 SQL 清理"
    },
    "customSqlTip": {
      "en": "Add custom DELETE SQL statements for scheduled cleanup. Only single DELETE statement is allowed per entry.",
      "zh": "添加自定义 DELETE SQL 语句进行定时清理。每条记录仅允许单条 DELETE 语句。"
    },
    "deleteCustomSql": {
      "en": "Delete",
      "zh": "删除"
    },
    "emptyAddressLabel": {
      "en": "Cleanup the empty address before n days",
      "zh": "清理 n 天前空邮件的邮箱地址"
    },
    "inactiveAddressLabel": {
      "en": "Cleanup the inactive address before n days",
      "zh": "清理 n 天前的未活跃地址"
    },
    "mailBoxLabel": {
      "en": "Cleanup the inbox before n days",
      "zh": "清理 n 天前的收件箱"
    },
    "mailUnknowLabel": {
      "en": "Cleanup the unknow mail before n days",
      "zh": "清理 n 天前的无收件人邮件"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "saveSuccess": {
      "en": "Save success",
      "zh": "保存成功"
    },
    "sendBoxLabel": {
      "en": "Cleanup the sendbox before n days",
      "zh": "清理 n 天前的发件箱"
    },
    "sqlName": {
      "en": "Name",
      "zh": "名称"
    },
    "sqlNamePlaceholder": {
      "en": "e.g. Clean old logs",
      "zh": "例如: 清理旧日志"
    },
    "sqlPlaceholder": {
      "en": "e.g. DELETE FROM raw_mails WHERE source GLOB '*{'@'}example.com' AND created_at < datetime('now', '-3 day')",
      "zh": "例如: DELETE FROM raw_mails WHERE source GLOB '*{'@'}example.com' AND created_at < datetime('now', '-3 day')"
    },
    "sqlStatement": {
      "en": "SQL Statement (DELETE only)",
      "zh": "SQL 语句 (仅限 DELETE)"
    },
    "tip": {
      "en": "Please input the days",
      "zh": "请输入天数"
    },
    "unboundAddressLabel": {
      "en": "Cleanup the unbound address before n days",
      "zh": "清理 n 天前的未绑定用户地址"
    }
  },
  "views.common.Login": {
    "expiresAt": {
      "en": "Expiration (Optional)",
      "zh": "过期时间（可选）"
    },
    "neverExpires": {
      "en": "Never expires",
      "zh": "永不过期"
    },
    "expiry1h": {
      "en": "1 hour",
      "zh": "1 小时"
    },
    "expiry24h": {
      "en": "24 hours",
      "zh": "24 小时"
    },
    "expiry3d": {
      "en": "3 days",
      "zh": "3 天"
    },
    "expiry7d": {
      "en": "1 week",
      "zh": "1 周"
    },
    "expiry30d": {
      "en": "30 days",
      "zh": "30 天"
    },
    "expiryCustom": {
      "en": "Custom date & time (YYYY-MM-DD HH:mm:ss)",
      "zh": "自定义日期时间 (YYYY-MM-DD HH:mm:ss)"
    },
    "selectExpiryDateTime": {
      "en": "YYYY-MM-DD HH:mm:ss",
      "zh": "YYYY-MM-DD HH:mm:ss"
    },
    "invalidExpiryDateTime": {
      "en": "Please select a valid future expiration date & time",
      "zh": "请选择将来的有效过期日期时间"
    },
    "autoGeneratedName": {
      "en": "Auto-generated name",
      "zh": "自动生成名称"
    },
    "bindUserAddressError": {
      "en": "Error when bind email address to user",
      "zh": "绑定邮箱地址到用户时错误"
    },
    "bindUserInfo": {
      "en": "Logged in user, login without binding email or create new email address will bind to current user",
      "zh": "已登录用户, 登录未绑定邮箱或创建新邮箱地址将绑定到当前用户"
    },
    "credential": {
      "en": "Email Address Credential",
      "zh": "邮箱地址凭据"
    },
    "credentialInput": {
      "en": "Please input the Mail Address Credential",
      "zh": "请输入邮箱地址凭据"
    },
    "credentialLogin": {
      "en": "Credential Login",
      "zh": "凭据登录"
    },
    "email": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "emailPasswordRequired": {
      "en": "Email address and mailbox password are required",
      "zh": "邮箱地址和邮箱密码不能为空"
    },
    "enableRandomSubdomain": {
      "en": "Use Random Subdomain",
      "zh": "启用随机子域名"
    },
    "enableCustomSubdomain": {
      "en": "Use Custom Subdomain",
      "zh": "使用自定义子域名"
    },
    "generateName": {
      "en": "Generate Fake Name",
      "zh": "生成随机名字"
    },
    "getNewEmail": {
      "en": "Create Email Address",
      "zh": "创建邮箱"
    },
    "useRedeemCode": {
      "en": "Use Redemption Code",
      "zh": "使用兑换码"
    },
    "redeemEntryTip": {
      "en": "Use a redemption code to unlock advanced access.",
      "zh": "使用兑换码可解锁高级权限"
    },
    "normalSubdomain": {
      "en": "Normal Domain",
      "zh": "普通域名"
    },
    "getNewEmailTip1": {
      "en": "Please input the email you want to use. only allow: ",
      "zh": "请输入你想要使用的邮箱地址, 只允许: "
    },
    "getNewEmailTip2": {
      "en": "Levaing it blank will generate a random email address.",
      "zh": "留空将会生成一个随机的邮箱地址。"
    },
    "getNewEmailTip3": {
      "en": "You can choose a domain from the dropdown list.",
      "zh": "你可以从下拉列表中选择一个域名。"
    },
    "help": {
      "en": "Help",
      "zh": "帮助"
    },
    "login": {
      "en": "Log In to Mailbox",
      "zh": "登录邮箱"
    },
    "loginAndBind": {
      "en": "Login and Bind",
      "zh": "登录并绑定"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "password": {
      "en": "Mailbox Password",
      "zh": "邮箱密码"
    },
    "passwordLogin": {
      "en": "Password Login",
      "zh": "密码登录"
    },
    "pleaseGetNewEmail": {
      "en": "Please login or click \"Get New Email\" button to get a new email address",
      "zh": "请\"登录\"或点击 \"注册新邮箱\" 按钮来获取一个新的邮箱地址"
    },
    "randomSubdomainTip": {
      "en": "When enabled, the created address will use a random subdomain. Recommended for receiving only. Requires a wildcard MX DNS record on the base domain — see the random subdomain docs.",
      "zh": "启用后，创建出来的地址会自动挂在随机子域名下，建议仅用于收件。需要在基础域名 DNS 中配置通配 MX 记录，详见随机子域名文档。"
    }
  },
  "views.Redeem": {
    "address": {
      "en": "Email address",
      "zh": "邮箱地址"
    },
    "addressCredential": {
      "en": "Mailbox access credential",
      "zh": "邮箱访问凭证"
    },
    "addressPassword": {
      "en": "Address password",
      "zh": "邮箱密码"
    },
    "addressSuccess": {
      "en": "Redemption complete. Keep the mailbox credentials below secure.",
      "zh": "兑换成功，请妥善保存以下邮箱凭证。"
    },
    "autoName": {
      "en": "Generated automatically",
      "zh": "自动生成"
    },
    "back": {
      "en": "Back to mailbox",
      "zh": "返回邮箱"
    },
    "balanceDescription": {
      "en": "Redeem {amount} sending credits for a mailbox.",
      "zh": "为指定邮箱兑换 {amount} 次发信额度。"
    },
    "balanceSuccess": {
      "en": "Added {amount} sending credits to {address}.",
      "zh": "已为 {address} 增加 {amount} 次发信额度。"
    },
    "balanceTitle": {
      "en": "Sending credits",
      "zh": "发信额度"
    },
    "checkCode": {
      "en": "Look up code",
      "zh": "查询兑换码"
    },
    "codeLabel": {
      "en": "Redemption code",
      "zh": "兑换码"
    },
    "codePlaceholder": {
      "en": "Enter your code",
      "zh": "输入你的兑换码"
    },
    "categoryTitle": {
      "en": "Available benefits",
      "zh": "可兑换权益"
    },
    "confirmBalance": {
      "en": "Confirm redemption",
      "zh": "确认兑换"
    },
    "confirmRole": {
      "en": "Confirm redemption",
      "zh": "确认兑换"
    },
    "createAddress": {
      "en": "Redeem mailbox",
      "zh": "兑换邮箱地址"
    },
    "customSubdomain": {
      "en": "Custom subdomain",
      "zh": "自定义子域名"
    },
    "expired": {
      "en": "Expired",
      "zh": "已过期"
    },
    "getCode": {
      "en": "Get a redemption code",
      "zh": "获取兑换码"
    },
    "noPrefixDescription": {
      "en": "Redeem one mailbox without a prefix.",
      "zh": "可兑换 1 个无前缀邮箱地址。"
    },
    "normalDomain": {
      "en": "Normal domain",
      "zh": "普通域名"
    },
    "openAddress": {
      "en": "Open mailbox",
      "zh": "打开邮箱"
    },
    "prefixDescription": {
      "en": "Redeem one mailbox beginning with {prefix}.",
      "zh": "可兑换 1 个以 {prefix} 开头的邮箱地址。"
    },
    "prefixTitle": {
      "en": "Custom mailbox",
      "zh": "专属邮箱"
    },
    "randomName": {
      "en": "Generate name",
      "zh": "随机生成"
    },
    "randomSubdomain": {
      "en": "Random subdomain",
      "zh": "随机子域名"
    },
    "redeemAnother": {
      "en": "Redeem another code",
      "zh": "继续兑换"
    },
    "redeemed": {
      "en": "Used",
      "zh": "已使用"
    },
    "redeemNow": {
      "en": "Redeem now",
      "zh": "立即兑换"
    },
    "roleDescription": {
      "en": "Grant the {role} benefits to a specified account.",
      "zh": "为指定账号开通 {role} 角色权益。"
    },
    "roleSuccess": {
      "en": "The {role} benefits are now active for {email}.",
      "zh": "已为 {email} 开通 {role} 角色权益。"
    },
    "roleTitle": {
      "en": "Role benefits",
      "zh": "角色权益"
    },
    "targetAddress": {
      "en": "Target email address",
      "zh": "目标邮箱地址"
    },
    "unused": {
      "en": "Unused",
      "zh": "未使用"
    },
    "success": {
      "en": "Redemption complete",
      "zh": "兑换成功"
    },
    "title": {
      "en": "Redeem benefits",
      "zh": "兑换权益"
    },
    "userEmail": {
      "en": "Recipient account",
      "zh": "接收账号"
    },
    "viewResult": {
      "en": "View redemption result",
      "zh": "查看兑换结果"
    },
    "userEmailPlaceholder": {
      "en": "Enter the account email",
      "zh": "请输入账号邮箱"
    }
  },
  "views.admin.Webhook": {
    "enableAllowList": {
      "en": "Enable Allow List (Restrict webhook access to specific users)",
      "zh": "启用白名单 (限制 webhook 访问权限，只有白名单中的用户可以使用)"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "notEnabled": {
      "en": "Webhook is not enabled",
      "zh": "Webhook 未开启"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    },
    "webhookAllowList": {
      "en": "Webhook Allow List(Enter the mail address that is allowed to use webhook and enter)",
      "zh": "Webhook 白名单(请输入允许使用webhook 的邮箱地址, 回车增加)"
    }
  },
  "views.admin.WorkerConfig": {
    "copied": {
      "en": "Copied",
      "zh": "已复制"
    },
    "copyJson": {
      "en": "Copy JSON",
      "zh": "复制 JSON"
    },
    "filterPlaceholder": {
      "en": "Filter key or value...",
      "zh": "筛选配置项或值..."
    },
    "jsonView": {
      "en": "JSON",
      "zh": "JSON"
    },
    "key": {
      "en": "Key",
      "zh": "配置项"
    },
    "refresh": {
      "en": "Refresh",
      "zh": "刷新"
    },
    "tableView": {
      "en": "Table",
      "zh": "表格"
    },
    "type": {
      "en": "Type",
      "zh": "类型"
    },
    "typeArray": {
      "en": "Array",
      "zh": "数组"
    },
    "typeBoolean": {
      "en": "Boolean",
      "zh": "布尔值"
    },
    "typeEmpty": {
      "en": "Empty",
      "zh": "空值"
    },
    "typeNumber": {
      "en": "Number",
      "zh": "数字"
    },
    "typeObject": {
      "en": "Object",
      "zh": "对象"
    },
    "typeString": {
      "en": "String",
      "zh": "字符串"
    },
    "value": {
      "en": "Value",
      "zh": "配置值"
    }
  },
  "views.common.AdminContact": {
    "adminContact": {
      "en": "If you need help, please contact the administrator ({msg})",
      "zh": "如果你需要帮助，请联系管理员 ({msg})"
    }
  },
  "components.ui": {
    "clear": {
      "en": "Clear",
      "zh": "清除"
    },
    "close": {
      "en": "Close",
      "zh": "关闭"
    },
    "dismiss": {
      "en": "Dismiss",
      "zh": "关闭提示"
    },
    "showPassword": {
      "en": "Show password",
      "zh": "显示密码"
    },
    "hidePassword": {
      "en": "Hide password",
      "zh": "隐藏密码"
    },
    "page": {
      "en": "page",
      "zh": "页"
    },
    "pageSize": {
      "en": "Page size",
      "zh": "每页条数"
    },
    "previousPage": {
      "en": "Previous page",
      "zh": "上一页"
    },
    "nextPage": {
      "en": "Next page",
      "zh": "下一页"
    },
    "selectAll": {
      "en": "Select all",
      "zh": "全选"
    },
    "selectRow": {
      "en": "Select row",
      "zh": "选择此行"
    }
  }
} as const

type MessageRegistry = typeof MESSAGE_REGISTRY

export type MessageNamespace = keyof MessageRegistry
export type MessageKey<N extends MessageNamespace> = keyof MessageRegistry[N]

export const getMessageSource = <N extends MessageNamespace>(
  namespace: N,
  key: MessageKey<N>,
  locale: 'en' | 'zh',
) => {
  return (MESSAGE_REGISTRY[namespace]?.[key] as Record<'en' | 'zh', string> | undefined)?.[locale]
}
