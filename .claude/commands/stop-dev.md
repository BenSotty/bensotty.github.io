---
description: Arrête l'environnement de développement (webpack en watch et serveur Jekyll), puis nettoie node_modules avec npm prune. À utiliser quand l'utilisateur dit « stop dev ».
allowed-tools: TaskStop, Bash(lsof:*), Bash(pgrep:*), Bash(npm prune)
---

## 1. Arrêter les builds

1. Arrête avec TaskStop les tâches d'arrière-plan de cette session qui lancent `npm run watch` et `bundle exec jekyll serve`.
2. Vérifie qu'il ne reste rien :
   - Jekyll : `lsof -nP -iTCP:4000 -sTCP:LISTEN` ne doit rien renvoyer ;
   - Webpack : `pgrep -fl "webpack --watch"` ne doit rien renvoyer.
3. S'il en reste, ils ont été lancés ailleurs (un terminal, une autre session). Ne les tue pas sans l'accord de l'utilisateur : dis-lui lesquels tournent encore et demande-lui s'il veut que tu les arrêtes.

## 2. Nettoyer les dépendances

Lance `npm prune` depuis la racine du projet. Il supprime de `node_modules` les paquets qui ne sont plus déclarés dans `package.json`.

## 3. Rendre compte

En deux ou trois lignes, en français :
- ce qui a été arrêté (ou ce qui ne tournait pas) ;
- le résultat de `npm prune` (nombre de paquets supprimés, ou « rien à supprimer ») ;
- pour reprendre, l'utilisateur peut dire « start dev ».
