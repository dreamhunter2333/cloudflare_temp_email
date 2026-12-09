<!-- markdownlint-disable-file MD033 MD045 -->
# Cloudflare Temp Email - Service d'email temporaire gratuit

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/fr/" target="_blank">
    <img alt="docs" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/releases/latest" target="_blank">
    <img alt="GitHub release" src="https://img.shields.io/github/v/release/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/dreamhunter2333/cloudflare_temp_email">
  </a>
  <a href="https://github.com/dreamhunter2333/cloudflare_temp_email/graphs/contributors" target="_blank">
   <img alt="GitHub contributors" src="https://img.shields.io/github/contributors/dreamhunter2333/cloudflare_temp_email">
  </a>
  <img alt="GitHub top language" src="https://img.shields.io/github/languages/top/dreamhunter2333/cloudflare_temp_email">
  <img alt="GitHub commit" src="https://img.shields.io/github/last-commit/dreamhunter2333/cloudflare_temp_email">
</p>

<p align="center">
  <a href="https://hellogithub.com/repository/2ccc64bb1ba346b480625f584aa19eb1" target="_blank">
    <img src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=2ccc64bb1ba346b480625f584aa19eb1&claim_uid=FxNypXK7UQ9OECT" alt="Featured｜HelloGitHub" height="30"/>
  </a>
</p>

<p align="center">
  <a href="../../README.md">English</a> |
  <a href="../../README.ZH-CN.md">简体中文</a> |
  <a href="README.JA.md">日本語</a> |
  <a href="README.ES.md">Español</a> |
  <a href="README.PT-BR.md">Português (Brasil)</a> |
  <a href="README.DE.md">Deutsch</a> |
  <a href="README.AR.md">العربية</a> |
  <a href="README.ZH-HANT.md">繁體中文</a> |
  <strong>Français</strong> |
  <a href="README.RU.md">Русский</a> |
  <a href="README.IT.md">Italiano</a>
</p>

<p align="center">
  <a href="https://temp-mail-docs.awsl.uk/fr/guide/quick-start"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-guide"><img src="../assets/readme/buttons.svg#en-guide" width="162" height="36" alt="Deployment guide"></picture></a>
  <a href="https://mail.awsl.uk/"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-demo"><img src="../assets/readme/buttons.svg#en-demo" width="112" height="36" alt="Live demo"></picture></a>
  <a href="https://t.me/cloudflare_temp_email"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-telegram"><img src="../assets/readme/buttons.svg#en-telegram" width="176" height="36" alt="Telegram community"></picture></a>
</p>

> Ce projet n'est destiné qu'à l'apprentissage et à l'usage personnel. Veuillez ne pas l'utiliser pour des activités illégales, ou vous serez responsable des conséquences.

**Un service d'email temporaire complet!**

- **Complètement libre** - Construit sur Cloudflare's services gratuits à coût nul
- **Haute performance** - La rouille WASM parsing email pour une réponse extrêmement rapide
- **UI moderne** - Design réceptif avec support multilingue et facilité d'utilisation
- **Adresse Mot de passe** - Aide à la définition de mots de passe individuels pour les adresses email pour améliorer la sécurité
- **Pour les agents** - Boîte aux lettres intégrée [`skill`](../../skills/cf-temp-mail-agent-mail/SKILL.md) pour les agents d'IA
- **Administrateur mobile** - Client communautaire [CloudMail](https://github.com/Lur1N77777/CloudMail) pour Android admin et gestion de boîte aux lettres

<details>
Historique des étoiles <summary> </summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=dreamhunter2333/cloudflare_temp_email&type=Date" />
</picture>

</details>

<details>
<summary> Table des matières </summary>

- [Cloudflare Temp Email - Service d'email temporaire gratuit](#cloudflare-temp-email---free-temporary-email-service)
  - [Documentation sur le déploiement - Démarrage rapide](#deployment-documentation---quick-start)
  - [Démo en direct](#live-demo)
  - [Caractéristiques essentielles](#core-features)
  - [Architecture technique](#technical-architecture)
  - [Changer de journal](#changelog)

</details>

## Documentation sur le déploiement - Démarrage rapide

<p>
  <a href="https://temp-mail-docs.awsl.uk/fr/guide/cli/pre-requisite"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-terminal"><img src="../assets/readme/buttons.svg#en-terminal" width="168" height="36" alt="Deploy with the CLI"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/fr/guide/ui/d1"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-cloudflare"><img src="../assets/readme/buttons.svg#en-cloudflare" width="259" height="36" alt="Deploy with Cloudflare Dashboard"></picture></a>
  <a href="https://temp-mail-docs.awsl.uk/fr/guide/actions/github-action"><picture><source media="(prefers-color-scheme: dark)" srcset="../assets/readme/buttons-dark.svg#en-github-actions"><img src="../assets/readme/buttons.svg#en-github-actions" width="217" height="36" alt="Deploy with GitHub Actions"></picture></a>
</p>

[Documentation](https://temp-mail-docs.awsl.uk/fr/) | [Guide des caractéristiques](https://temp-mail-docs.awsl.uk/fr/guide/features/overview)

## Démo en direct

Essayez maintenant → [https://mail.awsl.uk/](https://mail.awsl.uk/)

![Boîte de réception avec un exemple de message en anglais](../../vitepress-docs/docs/public/screenshots/inbox-en.webp)

<details>
Surveillance de l'état du service <summary> </summary>

[Statut de service en direct](https://uptime.aks.awsl.icu/status/temp-email)

| Services | Surveillance |
| --- | --- |
| [Moteur](https://temp-email-api.awsl.uk/) | [![Déployer la production d'un moteur](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/backend_deploy.yaml) ![État de disponibilité](https://uptime.aks.awsl.icu/api/badge/10/status) ![Temps d'arrêt](https://uptime.aks.awsl.icu/api/badge/10/uptime) ![Latence](https://uptime.aks.awsl.icu/api/badge/10/ping) ![Temps de réponse moyen](https://uptime.aks.awsl.icu/api/badge/10/avg-response) ![Expiration du certificat TLS](https://uptime.aks.awsl.icu/api/badge/10/cert-exp) ![Temps de réponse](https://uptime.aks.awsl.icu/api/badge/10/response) |
| [Frontière](https://mail.awsl.uk/)          | [![Déployer Frontend](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml/badge.svg)](https://github.com/dreamhunter2333/cloudflare_temp_email/actions/workflows/frontend_deploy.yaml) ![État de disponibilité](https://uptime.aks.awsl.icu/api/badge/12/status) ![Temps d'arrêt](https://uptime.aks.awsl.icu/api/badge/12/uptime) ![Latence](https://uptime.aks.awsl.icu/api/badge/12/ping) ![Temps de réponse moyen](https://uptime.aks.awsl.icu/api/badge/12/avg-response) ![Expiration du certificat TLS](https://uptime.aks.awsl.icu/api/badge/12/cert-exp) ![Temps de réponse](https://uptime.aks.awsl.icu/api/badge/12/response)         |

</details>

## Caractéristiques essentielles

- **Courriel** — Lire, rechercher, envoyer et envoyer des messages avec des pièces jointes. Utilisez l'IA pour extraire des codes, résumer ou traduire des messages.
- **Adresses et comptes** — Créer des boîtes aux lettres sur vos domaines, les protéger avec des mots de passe, et les lier à des comptes avec OAuth2 ou l'inscription de la clé de passe.
- **Administration** — Gérer les rôles, envoyer les autorisations, les contrôles de spam et le nettoyage programmé.
- **Intégrations** — Utilisation SMTP et IMAP, Telegram, des stripteases, S3- un stockage compatible ou un agent d'IA.
- Interface web (6): Anglais, Chinois simplifié, Japonais, Espagnol, Portugais brésilien et Allemand.
- Messages Worker API (2): Anglais et Chinois simplifié. D'autres langues demandées reviennent à l'anglais.

[Liste complète des fonctionnalités](../features/FEATURES.md) · [Guide des caractéristiques illustré](https://temp-mail-docs.awsl.uk/fr/guide/features/overview)

## Architecture technique

- **Interface Web** — Vue 3, Vite et TypeScript alimentent la boîte de réception et la console d'administration sur Cloudflare Pages. Pages Fonctions à suivre API les demandes adressées au Worker.
- **Courrier et API** — Cloudflare Email Routing livre les messages entrants au TypeScript Worker. Les Worker gère les opérations de boîte aux lettres, les comptes utilisateurs et les API d'administration.
- **Stockage** — D1 stocke les dossiers de courrier et de boîte aux lettres. KV détient des paramètres tels que les filtres d'expéditeurs globaux, et les téléchargements de pièces jointes peuvent utiliser S3- stockage compatible tel que R2 lorsque configuré.
- **Parsing et clients du courrier** — Le module Rust WebAssembly analyse MIME messages. Un proxy Python optionnel se connecte à la norme SMTP et IMAP clients à la Worker API.

[Architecture du système, pile technique et composants](../architecture/ARCHITECTURE.md)

## Changer de journal

Voir [CHANGEMENTS](../changelog/CHANGELOG.FR.md) pour les dernières mises à jour.
