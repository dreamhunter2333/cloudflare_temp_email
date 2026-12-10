# Comment configurer la mise à jour automatique pour le déploiement GitHub Actions {#how-to-configure-auto-update-for-github-actions-deployment}

::: warning Avis
Si vous rencontrez des problèmes, veuillez les signaler via `GitHub Issues` . Merci.
Auto-update n'exécute pas les fichiers SQL pour la base de données D1. Lorsque le schéma de base de données change, vous devez les exécuter manuellement.
:::

1. Ouvrez la page `Actions` du dépôt, trouvez `Upstream Sync` , et cliquez sur `enable workflow` pour activer `workflow`
2. (Facultatif) Pour synchroniser automatiquement les commits qui changent `.github/workflows/*`, créer un accès personnel à grain fin jeton scoped seulement à votre fourche avec `Contents: Read and write` et `Workflows: Read and write`. Ajoutez-le comme un secret de dépôt nommé `UPSTREAM_SYNC_TOKEN` sous ta fourchette `Settings → Secrets and variables → Actions`. Ne mettez pas le jeton dans les fichiers de configuration ou ne le commit pas au dépôt.
3. Lorsque le flux de travail est déréglé, il est utilisé par défaut. `GITHUB_TOKEN` et demandes explicites `contents: write` pour synchroniser les commits ordinaires. `workflow scope or permission to merge`, le jeton ne peut pas synchroniser les changements de flux de travail. `UPSTREAM_SYNC_TOKEN` comme décrit ci-dessus, ou l'utilisation `Sync fork` sur la page d'accueil du dépôt pour synchroniser manuellement.
4. Vous pouvez personnaliser l'intervalle de mise à jour en modifiant la `schedule` configuration dans `Upstream Sync`, voir [cron expressions](https://crontab.guru/)

Si vous utilisez `Sync fork` sur GitHub , exécutez manuellement les workflows de déploiement du moteur et du frontend.
