# 前提条件 {#prerequisites}

## wranglerのインストール {#installing-wrangler}

wranglerをインストールする

```bash
npm install -g pnpm@10 wrangler
```

## プロジェクトをクローンする {#clone-the-project}

```bash
git clone https://github.com/dreamhunter2333/cloudflare_temp_email.git
cd cloudflare_temp_email
# Switch to the latest tag or the branch you want to deploy, you can also use the main branch directly
# git checkout $(git describe --tags $(git rev-list --tags --max-count=1))
```
