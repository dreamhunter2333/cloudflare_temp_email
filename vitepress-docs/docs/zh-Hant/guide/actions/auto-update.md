# Github Actions 部署如何配置自動更新

::: warning 注意
有問題請透過 `Github Issues` 反饋，感謝。
自動更新不會執行 D1 資料庫的 sql 檔案，當資料庫 schema 變動時，需要手動執行。
:::

1. 開啟倉庫的 `Actions` 頁面，找到 `Upstream Sync`，點選 `enable workflow` 啟用 `workflow`
2. （可選）如需自動同步包含 `.github/workflows/*` 變更的提交，建立僅授權自己 Fork 倉庫的 Fine-grained personal access token，授予 `Contents: Read and write` 和 `Workflows: Read and write`，並在 Fork 倉庫的 `Settings → Secrets and variables → Actions` 中新增名為 `UPSTREAM_SYNC_TOKEN` 的 repository secret。請勿將 Token 寫入配置檔案或提交到倉庫。
3. 未配置時使用預設 `GITHUB_TOKEN`，工作流已顯式申請同步普通提交所需的 `contents: write` 許可權。如果報錯 `workflow scope or permission to merge`，表示 Token 無權同步 workflow 變更，請按上一步配置 `UPSTREAM_SYNC_TOKEN`，或到倉庫主頁點選 `Sync fork` 手動同步。
4. 修改 `Upstream Sync` 的 `schedule` 配置可自定義更新間隔，參考 [cron 表示式](https://crontab.guru/)

如果在 GitHub 上手動點選 `Sync fork`，同步後要手動執行後端及所用的前端部署工作流。
