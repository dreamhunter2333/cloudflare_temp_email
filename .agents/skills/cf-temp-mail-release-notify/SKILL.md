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

1. Read the requested GitHub release. Omit the tag argument to read the latest published release.
   ```bash
   gh release view vX.Y.Z --json tagName,name,body,url
   ```
2. Keep the announcement format: version on the first line, `中文` and `English` sections, and the release URL on the last line. Use plain-text bullets under short category headings, one short item per user-visible outcome. Summarize related changes without paragraphs or copying the whole changelog. Every item selected for the announcement must have a corresponding entry in both language sections. Include required upgrade actions and important compatibility notes in both languages. Only actual breaking changes get a separate `Breaking Changes` section with nested bullets for any required actions; keep other upgrade notes in the relevant bullet. For optional features, link the configuration docs without expanding the steps. Stay within Telegram's 4,096-character limit.
3. Save the final announcement to a temporary UTF-8 text file and send it from the repository root when the user has authorized posting.
   ```bash
   uv run .agents/skills/cf-temp-mail-release-notify/scripts/send_release_to_telegram.py /tmp/release-announcement.txt
   ```
4. Confirm the script returns `ok: message_id=<id>` and report the message ID.
