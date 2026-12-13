---
description: Déploie le site sur GitHub Pages en lançant le workflow « Deploy Jekyll site to Pages », puis suit le déploiement jusqu'au bout
allowed-tools: Bash(git status:*), Bash(git fetch:*), Bash(git rev-parse:*), Bash(git log:*), Bash(gh auth status:*), Bash(gh workflow run:*), Bash(gh run list:*), Bash(gh run watch:*), Bash(gh run view:*)
---

Met en ligne la version de la branche `main` qui est sur GitHub.

## 1. Vérifier avant de déployer

Le workflow déploie la branche `main` telle qu'elle est **sur GitHub**, pas les fichiers locaux.

1. `gh auth status` : si `gh` n'est pas connecté, arrête-toi et dis à l'utilisateur de lancer `gh auth login` dans le terminal de VS Code (menu Terminal → Nouveau terminal), puis de choisir GitHub.com et « Login with a web browser ».
2. `git fetch origin` puis `git status -sb` :
   - si des fichiers sont modifiés mais pas commités, ou si des commits locaux ne sont pas encore poussés, liste-les et demande à l'utilisateur s'il veut déployer quand même (sans eux) ou commiter et pousser d'abord. Ne commite pas et ne pousse pas sans son accord ;
   - si la branche locale n'est pas `main`, préviens que c'est quand même `main` qui sera déployée.
3. Indique le dernier commit qui sera déployé : `git log -1 --oneline origin/main`.

## 2. Lancer le déploiement

1. `gh workflow run deploy.yml --ref main`
2. Attends quelques secondes, puis récupère l'identifiant du run lancé : `gh run list --workflow=deploy.yml --limit 1 --json databaseId,status,createdAt`
3. Suis-le jusqu'au bout : `gh run watch <id> --exit-status` (lance-le avec un délai d'attente de 10 minutes).

## 3. Rendre compte

- **Succès** : dis que le site est en ligne sur https://benjamin-sotty.fr, avec le commit déployé, et rappelle qu'un rechargement avec Cmd + Maj + R peut être nécessaire pour voir les changements.
- **Échec** : récupère les lignes en erreur avec `gh run view <id> --log-failed`, explique simplement ce qui a échoué et propose une correction. Ne relance pas le déploiement sans l'accord de l'utilisateur.

Réponds en français, en termes simples.
