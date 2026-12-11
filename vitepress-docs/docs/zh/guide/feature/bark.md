# 配置 Bark 推送通知

[Bark](https://github.com/Finb/Bark) 是 iOS 推送通知应用。原生 Bark 渠道把新邮件（包括识别出的验证码）直接推送到 iPhone，与 Telegram 和通用 Webhook 独立。

> [!NOTE]
> Bark 配置保存在 `KV` 中，请先绑定 `KV`。不需要配置 Worker 变量或密钥。

## 配置

打开管理后台，选择顶层 `Bark` 标签页：

1. 开启**启用 Bark**与**新邮件通知**。
2. 填入 Bark App 里的**设备 Key**。Key 保存在 KV 中，保存后不再回显，只放在 POST 请求体中发送，绝不出现在 URL 或日志里。
3. 设置**服务器地址**：官方 `https://api.day.app` 或自建 Bark 服务器。仅接受 `https`，带查询参数或片段的地址会被拒绝，内网/私有地址会被拦截。
4. 可选设置分组、铃声、级别（`active`、`timeSensitive`、`passive`、`critical`）与保存到历史。
5. 用占位符 `{to}`、`{from}`、`{subject}`、`{date}`、`{preview}`、`{code}` 自定义标题/正文模板。
6. 点击**测试推送**验证，再点**保存**。配置立即生效。

清除 Key 点**清除 Key**；保存时 Key 留空表示保持已存的 Key 不变。

## 验证码与二维码页

邮件中识别到验证码时，验证码会包含在推送中，可从通知直接复制（`copy` / `autoCopy`）。

开启**点击打开验证码二维码页**后，点击推送打开本站自己的 `/bark-qr` 页。二维码在浏览器本地生成，不经过任何第三方二维码服务。注意 Bark 服务器会收到验证码：它随推送请求体的 `copy` 字段和点击 URL 的片段一起发送。此功能需要为 Worker 配置 `FRONTEND_URL`。

设置页还会显示服务器地址的二维码，本地生成，绝不包含设备 Key。

## 故障隔离

Bark 推送失败不会影响收信或其他通知渠道。只有 Bark 服务器返回 HTTP 200 且业务 `code` 为数字 200 时，才报告推送成功。
