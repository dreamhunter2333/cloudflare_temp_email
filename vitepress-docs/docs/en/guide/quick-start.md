# Quick Start

## Deploy with an AI agent {#deploy-with-an-ai-agent}

Copy this prompt into your AI agent:

```text
Help me deploy dreamhunter2333/cloudflare_temp_email using the official deployment guide:
https://temp-mail-docs.awsl.uk/en/guide/quick-start
First confirm my Cloudflare account, mail domain, and whether this is a new deployment or an upgrade.
Show me the plan and resources you would change, then wait for my approval before making changes. Do not expose secrets in chat or commits.
After deployment, verify the frontend and backend and give me their URLs.
```

## Before You Begin

> [!IMPORTANT] A domain is required first
> This project relies on Cloudflare Email Routing to receive emails, so **a domain is a hard prerequisite for deployment**.
> Enable Cloudflare Email Routing and provision its DNS records. After deploying the Worker, route mail to it. See [Email Routing](./email-routing) for apex and subdomain routes.
> See [Cloudflare Email Routing](/en/guide/email-routing) for the full setup.

You need a `good network environment` and a `Cloudflare account`. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/)

Please choose one of the three deployment methods below:

- [Deploy via Command Line](/en/guide/cli/pre-requisite)
- [Deploy via User Interface](/en/guide/ui/d1)
- [Deploy via Github Actions](/en/guide/actions/pre-requisite)

### You can also refer to detailed tutorials provided by the community

- [【Tutorial】Beginner-Friendly Guide to Building Your Own Cloudflare Temporary Email (Domain Email)](https://linux.do/t/topic/316819/1)

## Upgrade Process

First, confirm your current version, then visit the [Release page](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) and [CHANGELOG page](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md) to find your current version.

> [!WARNING] Warning
> Pay attention to `Breaking Changes` which require `database SQL execution` or `configuration changes`.

Then review all changes from your current version onwards. Note that `Breaking Changes` require `database SQL execution` or `configuration changes`, while other feature updates can be configured as needed.

Then refer to the documentation below to use `CLI` or `UI` to redeploy the `worker` and `pages` over the previous deployment.

Upgrading does not mean editing the old code already running in the Cloudflare console. It means redeploying the new version artifacts over the existing Worker and Pages deployment:

- If you use UI deployment, download the latest release `worker.js` and `frontend.zip`, then upload them again using the same deployment method.
- If you use GitHub Actions, sync your fork first and rerun the corresponding workflow.
- If the changelog lists database changes, run the upgrade in `Admin -> Quick Setup -> Database`, or execute the corresponding SQL according to the D1 guide.
- If the frontend still shows an old error after upgrading, test in an incognito window or clear browser cache so it stops loading the old frontend assets.

### CLI Deployment

- [Update D1 via Command Line](/en/guide/cli/d1)
- [Deploy Worker via Command Line](/en/guide/cli/worker)
- [Deploy Pages via Command Line](/en/guide/cli/pages)

### UI Deployment

- [Update D1 via User Interface](/en/guide/ui/d1)
- [Deploy Worker via User Interface](/en/guide/ui/worker)
- [Deploy Pages via User Interface](/en/guide/ui/pages)

### Github Actions Deployment

- [How to Configure Auto-Update with Github Actions](/en/guide/actions/auto-update)
