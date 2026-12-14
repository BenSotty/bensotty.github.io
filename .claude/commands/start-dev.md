---
description: Démarre l'environnement de développement (webpack en watch et serveur Jekyll) en arrière-plan. À utiliser quand l'utilisateur dit « start dev » ou veut commencer à travailler sur le site.
allowed-tools: Bash(npm run watch), Bash(bundle exec jekyll serve:*), Bash(curl:*), Bash(lsof:*), Bash(pgrep:*)
---

Démarre les deux processus de développement, chacun en arrière-plan (`run_in_background: true`), depuis la racine du projet.

## 1. Vérifier ce qui tourne déjà

Ne lance jamais une commande qui tourne déjà, sinon elle tournerait en double.

- Jekyll : `lsof -nP -iTCP:4000 -sTCP:LISTEN`. S'il y a une réponse, le serveur tourne déjà.
- Webpack : `pgrep -fl "webpack --watch"`. S'il y a une réponse, le watch tourne déjà.

## 2. Lancer ce qui manque

Lance chaque commande avec un appel Bash séparé, en arrière-plan :

1. `npm run watch` : compile le SCSS et le JS dans `_site/dist/` à chaque modification.
2. `bundle exec jekyll serve --livereload` : construit le site et le sert sur http://localhost:4000, en rechargeant la page du navigateur à chaque modification.

## 3. Vérifier que le site répond

Attends que `curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/` renvoie `200` (avec Monitor et une boucle d'attente, 2 minutes au maximum). Si ce n'est pas le cas, lis la sortie de la tâche en échec et explique simplement le problème.

## 4. Rendre compte

En deux ou trois lignes, en français :
- ce qui a été lancé, et ce qui tournait déjà ;
- l'adresse du site : http://localhost:4000 ;
- les deux processus s'arrêtent quand la session Claude Code se ferme. Pour les arrêter avant, l'utilisateur peut dire « stop dev » (commande `/stop-dev`).
