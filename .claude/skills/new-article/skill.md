---
name: new-article
description: Rédige un article de blog pour le site du cabinet à partir d'une dictée orale ou de notes en vrac, le crée dans docs/articles/ et dessine son image d'en-tête (petite BD au trait). À utiliser quand Benjamin veut écrire, dicter, compléter ou reprendre un article.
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

Respecte la section « Tone of the site texts » de `CLAUDE.md` : professionnel, chaleureux, rassurant, clair ; phrases courtes ; vocabulaire courant ; termes techniques expliqués ; toujours vouvoyer le lecteur.

Structure :
- **Titre** : clair et concret, celui qu'un patient taperait dans un moteur de recherche (par exemple « Ostéopathie et mal de dos : quand consulter ? »).
- **Introduction** : 2 à 4 phrases qui disent au lecteur ce qu'il va apprendre.
- **Sections** en `##` (et `###` si vraiment nécessaire), avec des titres explicites. Paragraphes courts de 2 à 4 phrases. Listes à puces seulement pour de vraies énumérations.
- **Conclusion** : un court résumé et, si c'est naturel, une invitation douce à prendre rendez-vous. Pas de ton commercial.
- **Pas de parties repliables** : toutes les sections sont ouvertes et visibles, avec de simples titres `##` et des paragraphes.

Longueur :
- Vise **1 000 à 1 500 mots** pour le corps de l'article, sans compter la section « Sources ».
- Ne rallonge jamais pour atteindre ce chiffre : si le sujet tient en 900 mots, c'est très bien. Pas de répétitions ni de remplissage.
- Compte les mots à la fin, sans le front matter et sans la section « Sources » :
  `awk 'NR==1 && /^---$/ {fm=1; next} fm && /^---$/ {fm=0; next} fm {next} /^## Sources/ {exit} {print}' docs/articles/<slug>.md | sed -E 's/<[^>]+>//g; s/\(#source-[0-9]+\)//g' | wc -w`

Contenu :
- N'ajoute aucun fait, chiffre, étude ou promesse que Benjamin n'a pas dit. Tu peux reformuler, ordonner, relier les idées et expliquer un terme, rien de plus.
- Reste dans le cadre légal de l'ostéopathie : pas de promesse de guérison, pas de diagnostic, pas de traitement de maladies. Quand le sujet s'y prête, rappelle qu'il faut consulter un médecin en cas de signes inquiétants.
- Garde la voix de Benjamin : s'il raconte une expérience de cabinet, garde-la à la première personne.

## 4. Créer le fichier

- Chemin : `docs/articles/<slug>.md`. Le slug est tiré du titre : minuscules, sans accents, mots séparés par des tirets (par exemple `osteopathie-mal-de-dos.md`).
- Front matter : reprends les clés des articles existants. Au minimum `layout: article`, `title` et une `description` d'environ 150 caractères qui résume l'article pour Google.
- Pas d'`articleType: expandable-text-list` : les articles s'affichent sans parties repliables. Seule exception : un article construit comme une FAQ (une question par section `##`, comme « Vos questions avant de consulter »), où chaque question devient un bloc dépliable. Un sommaire « Dans cet article » s'ajoute tout seul dès que l'article a plus de 2 sections `##`.
- **Ajoute l'article au menu de la page d'accueil** : ajoute une entrée à la fin de `docs/_data/articles.yml`, avec `url` (le `permalink` de l'article) `nav_title` (un titre court, 3 ou 4 mots, par exemple « Arthrose et douleur ») et `link_terms` (2 à 5 mots précis, en minuscules, qui désignent le sujet de l'article, par exemple `[arthrose, arthrosique, coxarthrose, gonarthrose]` ; pas de mots trop larges comme « douleur »). Le bloc « Articles » du menu reprend cette liste. Le test `tests/e2e/navigation.spec.js` échoue si un article de `docs/articles/` n'y figure pas.
- Ne lance et ne propose aucune commande de build : un build en mode watch tourne déjà.

### Relier les pages du site

Les articles et la page d'accueil sont liés entre eux : quand un texte mentionne le sujet d'un article du site (un de ses `link_terms` dans `docs/_data/articles.yml`), cette mention mène à l'article.
- **Où** : dans le texte des articles (`docs/articles/*.md`) et de la page d'accueil (`docs/_includes/home/`). Jamais dans les titres (`#`, `##`), dans la section « Sources » ni dans les avis Google.
- **Quand** : à la première mention dans la page, si la page n'a pas déjà un lien vers cet article. Une page ne se lie jamais à elle-même.
- **Comment** : sans changer le texte, sur le mot lui-même : `[arthrose](/articles/arthrose-vivre-sans-douleur)`. Pour la FAQ, vise la question concernée, avec son ancre de `docs/_data/faq.yml` : `[manipulations](/articles/vos-questions-avant-de-consulter#manipulations)`.
- **Dans le nouvel article** : lie la première mention des termes des autres articles.
- **Dans les pages existantes** : cherche les termes du nouvel article (`grep -rniE '<terme1>|<terme2>' docs/articles docs/_includes/home`) et lie leur première mention dans chaque page.
- Le test `tests/e2e/content.spec.js` échoue si une page mentionne le sujet d'un autre article sans lien vers lui.

### Sourcer l'article

Chaque article se termine par une section `## Sources`, et ses affirmations importantes ont des appels de note numérotés. Suis les règles de `.claude/skills/article-from-sources/skill.md` : « Les sources autorisées », « Règle des revues d'ostéopathie », « Règle des cours », « Appels de note », « Liens vers les sites officiels » et « Section « Sources » de l'article ».
- Si Benjamin cite des sources dans sa dictée, pars de celles-là.
- Cherche aussi les affirmations principales de l'article (définitions, chiffres, mécanismes, conseils) dans les sources autorisées : étapes 2a à 2e d'article-from-sources (ses documents, les recommandations françaises, Cochrane, et les revues d'ostéopathie pour la partie sur l'ostéopathie), puis les étapes 3 à 5 (choix et lecture des sources, fiche des sources dans `private/articles-sources/<slug>/sources.md`).
- **Consensus** ne sert que s'il manque des références : fais le bilan des manques (étape 2e), dis à Benjamin si une recherche Consensus est utile, propose-lui des questions de recherche en français et en anglais, et attends son accord avant de la lancer.
- Les revues d'ostéopathie (IJOM, JOM, *Mains Libres*) et ses cours ne servent que pour la partie sur le rôle de l'ostéopathie. Les cours n'apparaissent jamais dans la section « Sources ».
- Ne change pas le propos de Benjamin pour coller aux sources. Si une affirmation n'est appuyée par aucune source, ou si une source la contredit, garde-la et signale-la dans le rapport.

## 5. Dessiner l'image d'en-tête

Chaque article commence par une bannière : une petite BD dessinée au trait, posée sur un fond papier (voir « Article banner » dans `CLAUDE.md`). Toutes les images suivent le même style.

**Choisir la scène avec Benjamin**
- Propose 2 ou 3 idées de scène, courtes, avec une touche d'humour bienveillant, liées au sujet de l'article.
- Le décor est toujours le même : Benjamin est assis à son bureau, le patient est assis sur une chaise face à lui.
- Le patient parle dans une bulle : 2 lignes au plus, environ 25 caractères par ligne.
- Attends son choix avant de dessiner.

**Dessiner avec le générateur** (`private/bd/generateur/`, en Node)
- Dans `draw.js`, ajoute une fonction de scène sur le modèle de `questions()`. Réutilise les fonctions existantes :
  - `osteo()` : l'avatar de Benjamin. L'option `mood` règle son expression : `slight`, `smile`, `neutral` ou `surprised`.
  - `bubble()` : la bulle dessinée à la main.
  - `hidden()` et `osteoSilhouette()` : pour couper les traits cachés.
  - `toward()` : pour arrêter un bras au bord d'une main.
  - `tunicWash()` : le vert aquarelle de la blouse.
- Génère le dessin avec `BD_WASH=1 BD_SUFFIX=-aquarelle node draw.js`, puis l'aperçu avec `node render.js <scène>-aquarelle`. Montre le PNG à Benjamin et ajuste selon ses retours.
- Règles de style :
  - le dessin est au trait noir, sans fond et sans aucun remplissage blanc ;
  - le seul aplat est le vert aquarelle de la blouse de Benjamin (`#8CCBC1`), qui peut déborder un peu ;
  - un trait caché derrière un objet est coupé avec `hidden()`, jamais recouvert d'une forme blanche ;
  - Benjamin a le crâne chauve, une barbe courte, une blouse à col en V et pas de boucles d'oreilles ; les patients sont des bonshommes bâtons expressifs ;
  - le texte de la bulle est en Patrick Hand SC (taille 76 environ), pour rester lisible sur mobile ;
  - tout le dessin doit tenir dans le cadre `110 40 1260 740`.
- Les scènes `arthrose()` et `questions()` sont des modèles au trait : pars de l'une d'elles. Chaque scène commence par `maskCount = 0;`.
- Si le dossier du générateur a disparu, pars de `docs/assets/images/articles/questions.svg` comme modèle. Il contient les filtres, la police et l'avatar.

**Ajouter l'image à l'article**
- Exporte le dessin avec `node export.js <scène>-aquarelle`. Le script recadre l'image en 1260 × 740, retire le fond de l'aperçu, et refuse un dessin qui contient encore du blanc.
- Copie le fichier `<scène>-aquarelle-banniere.svg` dans `docs/assets/images/articles/<slug>.svg`, et garde une copie du PNG dans `private/bd/`.
- Ajoute deux clés au front matter :
  - `banner: /assets/images/articles/<slug>.svg` ;
  - `banner_alt` : une phrase qui décrit le dessin et cite le texte de la bulle, pour les personnes qui ne voient pas l'image.
- Le test `tests/e2e/banner.spec.js` vérifie automatiquement la bannière de chaque article qui a ces clés.

## 6. Rapport

Termine par un court résumé en français :
- le chemin du fichier créé ou modifié et le titre ;
- le nombre de mots du corps de l'article ;
- le titre court ajouté au menu de la page d'accueil ;
- les liens ajoutés entre les pages du site (dans le nouvel article et dans les pages existantes) ;
- les sources citées, le chemin de la fiche des sources, et les affirmations que les documents n'appuient pas ou contredisent ;
- le chemin de l'image d'en-tête et le texte de sa bulle ;
- le plan de l'article (titres des sections) ;
- les mots ou passages dont tu n'es pas sûr, et ceux que tu as dû reformuler fortement ;
- ce qui pourrait manquer pour que l'article soit complet.

Benjamin peut ensuite demander des retouches à voix haute (« raccourcis la deuxième partie », « ajoute un paragraphe sur… ») : applique-les directement dans le même fichier.

