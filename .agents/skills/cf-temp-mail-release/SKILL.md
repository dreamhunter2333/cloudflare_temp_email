---
name: cf-temp-mail-release
description: Create a GitHub release for cloudflare_temp_email project. Use when the user asks to create a release, publish a version, tag a release, or make a new release. Synthesizes release changes and merged PRs into a bilingual GitHub release summary.
---

# Release Workflow

## Steps

1. **Pin the release commit**: Fetch the current remote main branch and release tags. Use the full SHA throughout preparation and publication.
   ```bash
   if [ "$(git rev-parse --is-shallow-repository)" = true ]; then
     git fetch --unshallow origin
   fi
   git fetch origin main --tags
   RELEASE_TARGET="$(git rev-parse origin/main)"
   PREVIOUS_TAG="$(gh release view --json tagName --jq '.tagName')"
   git show "${RELEASE_TARGET}:worker/package.json"
   ```
   Read the `version` field from that file. Verify that the intended release tag is new. If it already exists, confirm it resolves to `RELEASE_TARGET` before publishing.
2. **Read CHANGELOG**: Read `CHANGELOG.md` at `RELEASE_TARGET` for the current version section (e.g. `## v1.4.0(main)`). Verify it matches `CHANGELOG.ZH-CN.md` and the four editions in `docs/changelog/` from the same commit. If entries are missing from any edition, notify the user.
3. **Collect PRs**: Use the previous tag's commit timestamp to find candidate merged PRs.
   ```bash
   SINCE="$(git show -s --format=%cI "$PREVIOUS_TAG")"
   gh pr list --state merged --search "merged:>=$SINCE base:main" --json number,title,author,mergeCommit --limit 200
   ```
   Keep only PRs whose merge commits are in the range `PREVIOUS_TAG..RELEASE_TARGET`. Sort by PR number ascending.
4. **Check database upgrades**: Use `git diff "$PREVIOUS_TAG" "$RELEASE_TARGET" -- db/` and inspect the Admin database-update implementation at `RELEASE_TARGET`. Read each changed migration to determine required upgrade steps and effects on existing data. Only recommend the Admin database-update button after verifying it applies those migrations. Keep database changes separate from release preparation.
5. **Compose release body**: Follow the template in [references/release-template.md](references/release-template.md). Key rules:
   - Write visible `## 中文` and `## English` sections, in that order. Use the same topics and upgrade requirements in both.
   - Use the changelogs and merged PRs as source material. Write a concise summary from the user's perspective and group related features, fixes, and follow-ups under one topic. Explain the combined outcome and any action users need to take. Keep individual changelog entries, commit prefixes, and module tags in the full changelog. Include internal tests or refactors only when they explain a user-visible change.
   - Give required upgrade and compatibility changes their own heading when present. For an optional feature that needs a migration, keep the enablement switch, release-tag-pinned SQL link or verified Admin action, and effect together under that feature. Say when the migration applies and include any data impact. Verify existing schema versions and avoid recommending reapplication of a non-idempotent migration.
   - Credit contributors and link relevant PRs in a short visible reference section. Keep the cache-clearing discussion link and end with the `**Full Changelog**` comparison link.
6. **Create release**:
   - Write body to a temp file (e.g. `/tmp/release-notes.md`)
   - Run: `gh release create vX.Y.Z --title "vX.Y.Z" --notes-file /tmp/release-notes.md --target "$RELEASE_TARGET"`
7. **Verify**: Read back the published body, verify all required migration links and bilingual upgrade instructions are present, then confirm the release URL and ask the user to review.
