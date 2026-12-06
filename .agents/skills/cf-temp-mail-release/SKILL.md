---
name: cf-temp-mail-release
description: Create a GitHub release for cloudflare_temp_email project. Use when the user asks to create a release, publish a version, tag a release, or make a new release. Synthesizes release changes and merged PRs into a bilingual GitHub release summary.
---

# Release Workflow

## Steps

1. **Read version**: Get current version from `worker/package.json` (`"version"` field) and the latest release tag via `gh release list --limit 1`.
2. **Read CHANGELOG**: Read `CHANGELOG.md` for the current version section (e.g. `## v1.4.0(main)`). Verify content matches `CHANGELOG.ZH-CN.md` and the four editions in `docs/changelog/`. If entries are missing from any edition, notify the user.
3. **Collect PRs**: Get the last release tag timestamp, then filter merged PRs by time:
   ```bash
   TAG="$(gh release list --limit 1 --json tagName --jq '.[0].tagName')"
   SINCE="$(git show -s --format=%cI "$TAG")"
   gh pr list --state merged --search "is:pr is:merged merged:>$SINCE base:main" --json number,title,author --limit 200
   ```
   Sort by PR number ascending.
4. **Check database upgrades**: Compare the previous release tag with the exact release target, including `db/` migrations, `db/schema.sql`, and the Admin database-update implementation. Use `git diff <previous-tag> <target> -- db/` (fetch missing refs first), not PR timestamps alone. Read each changed migration to determine required upgrade steps and effects on existing data. Only recommend the Admin database-update button after verifying it applies these migrations. Do not execute database changes as part of release preparation.
5. **Compose release body**: Follow the template in [references/release-template.md](references/release-template.md). Key rules:
   - Write visible `## 中文` and `## English` sections, in that order. Use the same topics and upgrade requirements in both.
   - Use the changelogs and merged PRs as source material. Write a concise summary from the user's perspective and group related features, fixes, and follow-ups under one topic. Explain the combined outcome and any action users need to take. Keep individual changelog entries, commit prefixes, and module tags in the full changelog. Include internal tests or refactors only when they explain a user-visible change.
   - Give required upgrade and compatibility changes their own heading when present. For an optional feature that needs a migration, keep the enablement switch, release-tag-pinned SQL link or verified Admin action, and effect together under that feature. Say when the migration applies and include any data impact. Verify existing schema versions and avoid recommending reapplication of a non-idempotent migration.
   - Credit contributors and link relevant PRs in a short visible reference section. Keep the cache-clearing discussion link and end with the `**Full Changelog**` comparison link.
6. **Create release**:
   - Write body to a temp file (e.g. `/tmp/release-notes.md`)
   - Run: `gh release create vX.Y.Z --title "vX.Y.Z" --notes-file /tmp/release-notes.md --target main`
7. **Verify**: Read back the published body, verify all required migration links and bilingual upgrade instructions are present, then confirm the release URL and ask the user to review.
