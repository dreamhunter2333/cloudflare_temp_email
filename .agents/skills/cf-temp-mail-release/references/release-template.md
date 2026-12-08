# Release Notes Template

根据中英文更新日志和已合并 PR 提炼发布摘要。保留现有分类和 `- 类型: |模块| 描述` 格式，只合并同类内容、缩短条目，不改写成分主题的长段落。

```markdown
## 中文

### Features

- feat: |模块| 一条概括同类功能及其效果。
- feat: |模块| 可选功能及其默认状态，见[配置文档](发布文档链接)。

### Bug Fixes

- fix: |模块| 一条说明合并后的修复。

### Improvements

- docs: |模块| 一条说明合并后的改进。

### Breaking Changes

- fix: |模块| 必须采取操作的变更及受影响范围。
  - 升级操作：写明适用条件和必需步骤。

## English

### Features

- feat: |Module| Summarize the related changes in one bullet.
- feat: |Module| Optional feature and its default state; see the [configuration guide](release-documentation-link).

### Bug Fixes

- fix: |Module| Summarize the combined fix in one bullet.

### Improvements

- docs: |Module| Summarize the combined improvement in one bullet.

### Breaking Changes

- fix: |Module| Breaking change and affected deployments.
  - Required action: state who must act and what they must do.

## Contributors and pull requests

<Credit contributors and link the related PRs together by topic.>

[更新或部署后刷新缓存 · Clear the frontend cache after updating](https://github.com/dreamhunter2333/cloudflare_temp_email/discussions/487)

**Full Changelog**: https://github.com/dreamhunter2333/cloudflare_temp_email/compare/vOLD...vNEW
```

- 中英文均直接展开，分类、条目与升级提示保持对应。省略无内容的标题。
- 每条尽量一句；不能合并的改动分开写。不要逐项复制 CHANGELOG，也不要按 PR 编号逐个解释。
- 可选功能只保留单条和文档链接，不展开配置或迁移。仅 Breaking Changes 单独分类，并用子条目写必需操作；没有就省略该分类。
- Release 标题与标签使用 `vX.Y.Z`。
