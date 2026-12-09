# Démarrage rapide {#quick-start}

## Avant de commencer {#before-you-begin}

> [!IMPORTANT] Un domaine est requis d'abord
> Ce projet repose sur Cloudflare Email Routing pour recevoir des courriels, donc **un domaine est une condition préalable au déploiement**.
> Activer Cloudflare Email Routing et la fourniture de ses DNS Après le déploiement de la Worker, route le courrier à elle. Voir [Routage du courrier électronique](./email-routing) pour les voies d'apex et de sous-domaine.
> Voir [Cloudflare Email Routing](/fr/guide/email-routing) pour la configuration complète.

Vous avez besoin d'un `good network environment` et a `Cloudflare account`. Ouvrez la [Cloudflare Tableau de bord](https://dash.cloudflare.com/)

Veuillez choisir l'une des trois méthodes de déploiement ci-dessous :

- [Déploiement via la ligne de commandement](/fr/guide/cli/pre-requisite)
- [Déployer via l'interface utilisateur](/fr/guide/ui/d1)
- [Déploiement via les actions Github](/fr/guide/actions/pre-requisite)

### Vous pouvez également consulter les tutoriels détaillés fournis par la communauté {#you-can-also-refer-to-detailed-tutorials-provided-by-the-community}

- [Guide pour construire votre propre Cloudflare Courriel temporaire (Domain Email)](https://linux.do/t/topic/316819/1)

## Processus de mise à niveau {#upgrade-process}

Tout d'abord, confirmez votre version actuelle, puis visitez la [Page de publication](https://github.com/dreamhunter2333/cloudflare_temp_email/releases/) et [Page CHANGELOG](https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/CHANGELOG.md) pour trouver votre version actuelle.

> [!WARNING] Avertissement
> Faites attention à `Breaking Changes` qui nécessitent `database SQL execution` ou `configuration changes` .

Notez que `Breaking Changes` nécessite `database SQL execution` ou `configuration changes` , tandis que d'autres mises à jour de fonctionnalités peuvent être configurées au besoin.

Ensuite, reportez-vous à la documentation ci-dessous pour utiliser `CLI` ou `UI` pour redéployer les `worker` et `pages` par rapport au déploiement précédent.

La mise à niveau ne signifie pas l'édition de l'ancien code déjà en cours d'exécution dans la console Cloudflare. Cela signifie le redéploiement des nouveaux artefacts de version sur le déploiement existant de Worker et de Pages :

- Si vous utilisez le déploiement de l'interface utilisateur, téléchargez la dernière version `worker.js` et `frontend.zip` , puis téléchargez-les à nouveau en utilisant la même méthode de déploiement.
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
