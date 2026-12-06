---
name: cf-temp-mail-release-notify
description: Summarize an existing cloudflare_temp_email GitHub release and announce it in Chinese and English in the project's Telegram channel topic. Use when the user asks to notify, announce, or broadcast a release to Telegram.
---

# Release Notify Workflow

The agent reads and summarizes the release. The sender accepts the finished plain-text message.

## Prerequisites

- The skill directory has a gitignored `config.json` with `token`, `chat_id`, and `message_thread_id`.
- `gh` is authenticated and `uv` is installed.

## Steps

1. Use the requested tag. When the user omits it, resolve the latest GitHub release.
   ```bash
   gh release list --limit 1 --json tagName --jq '.[0].tagName'
   gh release view vX.Y.Z --json tagName,name,body,url
   ```
2. Read the release body and write a concise bilingual announcement. Include the version, a Chinese summary, an English summary covering the same topics, and the release URL. Group related changes by user impact. Include any required upgrade actions and important compatibility changes. Use short headings and plain-text bullets. Keep the complete message within Telegram's 4,096-character limit by editing the draft.
3. Save the final announcement to a temporary UTF-8 text file and send it from the repository root when the user has authorized posting.
   ```bash
   uv run .agents/skills/cf-temp-mail-release-notify/scripts/send_release_to_telegram.py /tmp/release-announcement.txt
   ```
4. Confirm the script returns `ok: message_id=<id>` and report the message ID.
