# Como configurar a atualização automática para a implantação do GitHub Actions {#how-to-configure-auto-update-for-github-actions-deployment}

::: warning Atenção
Se você encontrar qualquer problema, por favor relate-o através dos `GitHub Issues`. Obrigado.
A atualização automática não executará arquivos SQL para o banco de dados D1. Quando o esquema do banco de dados mudar, você precisará executá-los manualmente.
:::

1. Abra a página `Actions` do repositório, encontre `Upstream Sync` e clique em `enable workflow` para ativar o `workflow`.
2. (Opcional) Para sincronizar automaticamente compromete essa mudança `.github/workflows/*`, criar um token de acesso pessoal finamente desenhado apenas para o seu garfo com `Contents: Read and write` e `Workflows: Read and write`. Adicione como um segredo do repositório chamado `UPSTREAM_SYNC_TOKEN` na seção `Settings → Secrets and variables → Actions` do seu fork. Não coloque o token nos arquivos de configuração ou commit ele no repositório.
3. Quando não definido, o fluxo de trabalho usa o `GITHUB_TOKEN` padrão e solicita explicitamente `contents: write` para sincronizar commits comuns. Se reportar `workflow scope or permission to merge`, o token não pode sincronizar as mudanças de fluxo de trabalho. Configure `UPSTREAM_SYNC_TOKEN` conforme descrito acima, ou use `Sync fork` na página inicial do repositório para sincronizar manualmente.
4. Você pode personalizar o intervalo de atualização modificando a configuração `schedule` em `Upstream Sync`, consulte [expressões cron](https://crontab.guru/).

Se usar `Sync fork` no GitHub, execute manualmente os fluxos de implantação do backend e do frontend que estiver usando.
