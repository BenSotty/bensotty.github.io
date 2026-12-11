---
name: new-article
description: Rédige un article de blog pour le site du cabinet à partir d'une dictée orale ou de notes en vrac, et le crée dans docs/articles/. À utiliser quand Benjamin veut écrire, dicter, compléter ou reprendre un article.
---

# Rédiger un article à partir d'une dictée

Benjamin dicte à voix haute ce qu'il veut dire dans l'article. Le texte qu'il te donne est donc une transcription brute : hésitations (« heu », « bah »), répétitions, phrases inachevées, idées dans le désordre, mots mal reconnus par la dictée. Ton travail est d'en faire un article propre, structuré et prêt à publier, **sans inventer de contenu**.

La dictée se trouve dans le message qui a lancé ce skill : $ARGUMENTS
Si ce message ne contient pas de dictée, demande-lui simplement : « De quoi voulez-vous parler dans cet article ? Dictez-moi tout ce qui vous vient, dans le désordre, je mets en forme. » Puis attends sa réponse.

## 1. Regarder ce qui existe déjà

Avant d'écrire :
- Lis `docs/_layouts/article.html` et les articles déjà présents dans `docs/articles/` pour reprendre exactement les mêmes clés de front matter et la même mise en forme.
- Si un article sur le même sujet existe déjà, inachevé ou non, demande à Benjamin s'il veut le compléter ou en créer un nouveau. Ne l'écrase jamais sans son accord.

## 2. Comprendre la dictée

- Dégage le sujet, le public visé (patients, futurs patients, parents, sportifs…) et le message principal.
- Regroupe les idées par thème : chaque thème deviendra une section.
- Corrige les mots visiblement mal transcrits. Si tu as un doute sur un mot, notamment un terme médical, garde la meilleure hypothèse et signale-le dans le rapport final.
- S'il manque une information indispensable (par exemple le message principal est flou), pose au maximum 3 questions courtes, toutes en même temps, puis attends. Sinon, avance sans poser de question.

## 3. Écrire l'article

Respecte la section « Ton des textes du site » de `CLAUDE.md` : professionnel, chaleureux, rassurant, clair ; phrases courtes ; vocabulaire courant ; termes techniques expliqués ; toujours vouvoyer le lecteur.

Structure :
- **Titre** : clair et concret, celui qu'un patient taperait dans un moteur de recherche (par exemple « Ostéopathie et mal de dos : quand consulter ? »).
- **Introduction** : 2 à 4 phrases qui disent au lecteur ce qu'il va apprendre.
- **Sections** en `##` (et `###` si vraiment nécessaire), avec des titres explicites. Paragraphes courts de 2 à 4 phrases. Listes à puces seulement pour de vraies énumérations.
- **Conclusion** : un court résumé et, si c'est naturel, une invitation douce à prendre rendez-vous. Pas de ton commercial.

Contenu :
- N'ajoute aucun fait, chiffre, étude ou promesse que Benjamin n'a pas dit. Tu peux reformuler, ordonner, relier les idées et expliquer un terme, rien de plus.
- Reste dans le cadre légal de l'ostéopathie : pas de promesse de guérison, pas de diagnostic, pas de traitement de maladies. Quand le sujet s'y prête, rappelle qu'il faut consulter un médecin en cas de signes inquiétants.
- Garde la voix de Benjamin : s'il raconte une expérience de cabinet, garde-la à la première personne.

## 4. Créer le fichier

- Chemin : `docs/articles/<slug>.md`. Le slug est tiré du titre : minuscules, sans accents, mots séparés par des tirets (par exemple `osteopathie-mal-de-dos.md`).
- Front matter : reprends les clés des articles existants. Au minimum `layout: article`, `title` et une `description` d'environ 150 caractères qui résume l'article pour Google.
- `articleType: expandable-text-list` : à mettre seulement si l'article est une suite de sections `##` qui ont presque toutes au moins 2 paragraphes (chaque section devient alors un bloc dépliable). Dans le doute, suis ce que font les articles existants.
- Ne lance et ne propose aucune commande de build : un build en mode watch tourne déjà.

## 5. Rapport

Termine par un court résumé en français :
- le chemin du fichier créé ou modifié et le titre ;
- le plan de l'article (titres des sections) ;
- les mots ou passages dont tu n'es pas sûr, et ceux que tu as dû reformuler fortement ;
- ce qui pourrait manquer pour que l'article soit complet.

Benjamin peut ensuite demander des retouches à voix haute (« raccourcis la deuxième partie », « ajoute un paragraphe sur… ») : applique-les directement dans le même fichier.

