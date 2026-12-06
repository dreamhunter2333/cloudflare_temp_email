# mail-parser-wasm-worker

> [!NOTE]
> 如果你使用了 webhook 转发，或者 telegram bot 接受邮件，但是邮件内容是乱码，或者无法解析，你对解析的需要更高的要求，可以使用这个功能。

## UI 部署

1. 下载 [worker-with-wasm-mail-parser.zip](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest/download/worker-with-wasm-mail-parser.zip)

2. 回到 `Overview`，找到刚刚创建的 worker，点击 `Edit Code`, 删除原来的文件，上传 `worker.js` 和 `wasm` 后缀的文件, 点击 `Deploy`

    > [!NOTE]
    > 上传需要先点击左侧菜单的 Explorer,
    > 在文件列表的窗口里点击鼠标右键，在右键菜单里找到 `Upload`,
    > 请参考下面的截图
    >
    > 参考: [issues156](https://github.com/dreamhunter2333/cloudflare_temp_email/issues/156#issuecomment-2079453822)

    ![worker2](/ui_install/worker-2.png)
    ![worker-upload](/ui_install/worker-upload.png)

## CLI 部署

### 修改代码

在仓库根目录应用发布工作流使用的同一份解析器补丁。

```bash
git apply .github/config/mail-parser-wasm-worker.patch
```

每次检出只需应用一次补丁。请在仓库根目录运行第二段命令安装依赖。若补丁已经应用但安装失败，只需重试第二段。

```bash
(
  cd worker &&
  pnpm install &&
  pnpm add mail-parser-wasm-worker@0.2.3
)
```

### 部署

```bash
cd worker && pnpm run deploy
```
