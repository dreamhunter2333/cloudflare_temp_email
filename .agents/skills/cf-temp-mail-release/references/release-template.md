# Release Notes Template

根据当前版本的中英文更新日志和合并的 PR 提炼发布摘要。同一功能的新增能力、后续修复和体验优化归到一个主题，写清用户能做什么、现有行为如何变化、升级时要做什么。完整变更记录由末尾的对比链接提供。

```markdown
## 中文

### <面向用户的主题>

<用一段话概括同一主题的功能、修复和结果。>

- <需要操作时，说明启用条件、迁移步骤和生效后的行为。>

### 升级与兼容性

<存在必需的升级步骤或兼容性变化时，说明受影响的部署和要采取的操作。>

## English

### <Matching user-facing topic>

<Summarize the related changes and their combined effect in one paragraph.>

- <Where action is required, explain how to enable the feature, apply a verified migration, and confirm the resulting behavior.>

### Upgrade and compatibility

<For required upgrades or compatibility changes, identify affected deployments and what users should do.>

## Contributors and pull requests

<Credit contributors and link the related PRs together by topic.>

[更新或部署后刷新缓存 · Clear the frontend cache after updating](https://github.com/dreamhunter2333/cloudflare_temp_email/discussions/487)

**Full Changelog**: https://github.com/dreamhunter2333/cloudflare_temp_email/compare/vOLD...vNEW
```

- 中英文均直接展开，主题与升级提示保持对应。省略无内容的标题。
- 同类变更合写，正文无需逐项复制 CHANGELOG。按用户实际受到的影响排序。
- 对需要迁移的可选功能，把开关、已验证的迁移操作和使用条件放在对应主题下。使用发布标签固定 SQL 链接。
- Release 标题与标签使用 `vX.Y.Z`。
