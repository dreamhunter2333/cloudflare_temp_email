# Démarrage rapide {#quick-start}

## Déployer avec un agent IA {#deploy-with-an-ai-agent}

Copiez cette consigne dans votre agent IA :

```text
Aide-moi à déployer dreamhunter2333/cloudflare_temp_email en suivant le guide officiel :
https://temp-mail-docs.awsl.uk/fr/guide/quick-start
Confirme d’abord mon compte Cloudflare, mon domaine de réception des e-mails et s’il s’agit d’une nouvelle installation ou d’une mise à niveau.
Présente le plan et les ressources concernées, puis attends mon accord avant toute modification. N’expose aucun secret dans la conversation ni dans les commits Git.
Après le déploiement, vérifie le frontend et le backend et donne-moi leurs URL.
```

## Avant de commencer {#before-you-begin}

> [!IMPORTANT] Un nom de domaine est nécessaire
> Le projet utilise Cloudflare Email Routing pour recevoir des e-mails. **Un domaine est donc nécessaire avant le déploiement.**
> Activez Cloudflare Email Routing et ajoutez les enregistrements DNS requis. Une fois le Worker déployé, envoyez-lui le courrier en configurant le [routage](./email-routing) pour votre domaine racine ou vos sous-domaines.
> Voir [Cloudflare Email Routing](/fr/guide/email-routing) pour la configuration complète.

Prévoyez une connexion Internet et un compte Cloudflare. Ouvrez le [tableau de bord Cloudflare](https://dash.cloudflare.com/).

Veuillez choisir l'une des trois méthodes de déploiement ci-dessous :

- [Déployer en ligne de commande](/fr/guide/cli/pre-requisite)
- [Déployer via l'interface utilisateur](/fr/guide/ui/d1)
- [Déployer avec GitHub Actions](/fr/guide/actions/pre-requisite)

### Vous pouvez également consulter les tutoriels détaillés fournis par la communauté {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- [Guide pour construire votre propre Cloudflare Courriel temporaire (Domain Email)](https://linux.do/t/topic/316819/1)

## Processus de mise à niveau {#upgrade-process}

Tout d'abord, confirmez votre version actuelle, puis visitez la [Page de publication](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) et [Page CHANGELOG](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md) pour trouver votre version actuelle.

> [!WARNING] Avertissement
> Faites attention à `Breaking Changes` qui nécessitent `database SQL execution` ou `configuration changes` .

Notez que `Breaking Changes` nécessite `database SQL execution` ou `configuration changes` , tandis que d'autres mises à jour de fonctionnalités peuvent être configurées au besoin.

Ensuite, reportez-vous à la documentation ci-dessous pour utiliser `CLI` ou `UI` pour redéployer les `worker` et `pages` par rapport au déploiement précédent.

La mise à niveau ne signifie pas l'édition de l'ancien code déjà en cours d'exécution dans la console Cloudflare. Cela signifie le redéploiement des nouveaux artefacts de version sur le déploiement existant de Worker et de Pages :

- Pour un déploiement depuis le tableau de bord, récupérez les nouveaux fichiers `worker.js` et `frontend.zip` de la release, puis importez-les dans vos déploiements Worker et Pages existants.
- Si vous utilisez GitHub Actions , synchronisez votre fourche d'abord et recourez le workflow correspondant.
- Si la liste des changements change, exécutez la mise à niveau dans `Admin -> Quick Setup -> Database` , ou exécutez la SQL correspondante selon le guide D1.
- Si le frontend affiche toujours une vieille erreur après mise à niveau, testez dans une fenêtre incognito ou videz le cache du navigateur afin qu'il cesse de charger les anciens actifs frontend.

### Déploiement en ligne de commande {#cli-deployment}

- [Mise à jour D1 via la ligne de commande](/fr/guide/cli/d1)
- [Déploiement Worker via la ligne de commande](/fr/guide/cli/worker)
- [Déployer des pages via la ligne de commande](/fr/guide/cli/pages)

### Déploiement dans le tableau de bord {#ui-deployment}

- [Mise à jour D1 via l'interface utilisateur](/fr/guide/ui/d1)
- [Déploiement Worker via l'interface utilisateur](/fr/guide/ui/worker)
- [Déployer des pages via l'interface utilisateur](/fr/guide/ui/pages)

### Déploiement avec GitHub Actions {#github-actions-deployment}

- [Comment configurer la mise à jour automatique avec les actions Github](/fr/guide/actions/auto-update)
