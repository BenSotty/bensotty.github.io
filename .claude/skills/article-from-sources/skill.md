---
name: article-from-sources
description: Rédige un article pour le site du cabinet sur un thème donné (par exemple l'arthrose), avec un objectif donné, en s'appuyant uniquement sur les cours, livres et articles de Benjamin rangés dans ~/Documents/travail/ostéopathie. Crée l'article dans docs/articles/, une fiche des sources pour relecture, et l'image d'en-tête. À utiliser quand Benjamin veut un article « à partir de mes sources » ou « de mes cours ».
---

# Rédiger un article à partir des sources de Benjamin

Benjamin donne un **thème** (par exemple « arthrose ») et un **objectif** (par exemple « expliquer ce qu'est l'arthrose, faire comprendre qu'on peut vivre avec de l'arthrose sans douleur, et expliquer le rôle de l'ostéopathie »). Tu écris l'article **uniquement à partir de ses documents** :

- `~/Documents/travail/ostéopathie/01-Formation-initiale` : ses notes et supports de cours (PDF, diaporamas, docx, md) ;
- `~/Documents/travail/ostéopathie/03-Ressources/livres` : des livres, souvent en PDF, en français ou en anglais ;
- `~/Documents/travail/ostéopathie/03-Ressources/articles` : des articles scientifiques et de revues.

Le message qui a lancé ce skill : $ARGUMENTS
S'il manque le thème ou l'objectif, demande-les en une seule question courte, puis attends.

## Règle d'or : rien qui ne vienne des sources

- Chaque fait, chiffre, mécanisme, conseil ou affirmation sur l'ostéopathie doit venir d'un passage que tu as **lu** dans ces documents. Tes connaissances générales ne servent qu'à comprendre, chercher et reformuler, jamais à ajouter du contenu.
- Si l'objectif demande une information que les sources ne donnent pas, ne la comble pas : écris l'article sans elle et signale le manque dans le rapport (ou pose la question à Benjamin si c'est central).
- Si deux sources se contredisent, garde la plus récente ou la plus solide (article récent, livre de référence plutôt qu'un diaporama ancien) et signale le désaccord dans la fiche des sources.
- Reformule toujours. Ne recopie jamais un paragraphe : ce sont des contenus protégés. Une courte définition peut être reprise presque mot pour mot si elle est citée dans la fiche des sources.
- Les sources en anglais sont traduites et reformulées en français.

## 1. Regarder ce qui existe déjà

- Lis `docs/_layouts/article.html` et les articles de `docs/articles/` pour reprendre les mêmes clés de front matter et la même mise en forme.
- Si un article proche existe déjà, demande à Benjamin s'il veut le compléter ou en créer un nouveau. Ne l'écrase jamais sans son accord.
- Choisis le **slug** de recherche (court, sans accents, par exemple `arthrose`). Tous les fichiers de travail vont dans `private/articles-sources/<slug>/` (dossier non suivi par git).

## 2. Chercher dans les sources

Lance depuis la racine du projet :

```
.claude/skills/article-from-sources/search.sh <slug> '<regex>' <termes Spotlight…>
```

- **regex** : expression régulière étendue appliquée au texte **sans accents et en minuscules**. Mets les racines des mots, les formes savantes et l'anglais. Exemple pour l'arthrose : `'\barthros|coxarthr|gonarthr|omarthr|rhizarthr|osteoarthr'`. Pour les termes courts ou ambigus, ancre le début du mot avec `\b`.
- **termes Spotlight** : quelques mots entiers, en français et en anglais, qui servent à lister les fichiers (exemple : `arthrose coxarthrose gonarthrose osteoarthritis`).
- Le script dure 1 à 2 minutes (il lit tous les PDF trouvés). Lance-le avec un délai d'attente de 5 minutes.
- Il écrit `files.txt` (fichiers trouvés) et `passages.txt` (chaque ligne qui correspond : `fichier | p. N | ligne` pour un PDF, `fichier | l. N | ligne` pour les autres), puis affiche les fichiers classés par nombre de passages.
- Si l'objectif a plusieurs volets (par exemple « douleur », « activité physique », « ostéopathie »), lance une recherche ciblée par volet, avec un slug dérivé (`arthrose-douleur`, `arthrose-osteopathie`…), pour trouver les passages qui croisent le thème et le volet. Tu peux aussi filtrer `passages.txt` avec `grep -iE`.
- Si Spotlight ne trouve presque rien (dossier non indexé, par exemple), cherche par nom de fichier avec `find <dossier> -iname '*<mot>*'` et lis les fichiers directement.

## 3. Choisir les sources à lire

Le nombre de passages ne suffit pas : un gros livre sur l'épaule peut citer l'arthrose 80 fois sans rien expliquer d'utile. Choisis 5 à 12 documents, selon :
1. **Le titre et le dossier** : un cours ou un chapitre consacré au thème (« Coxarthrose », « gonarthrose », « arthrose-diapo ») passe avant tout.
2. **L'objectif** : pour chaque volet de l'objectif, au moins une source qui en parle vraiment.
3. **La variété** : notes de cours de Benjamin (sa formation, sa façon de voir), livres de référence (définitions, mécanismes), articles récents (données à jour, par exemple sur la douleur ou l'activité physique).
4. **La densité** : des passages regroupés sur quelques pages consécutives signalent un vrai chapitre.

## 4. Lire les passages

Lis assez de contexte pour bien comprendre, pas seulement la ligne trouvée :
- **PDF** : `private/outils/pdf-text pages "<fichier>" <première> <dernière>` (pages comptées à partir de 1). Lis le chapitre autour des pages trouvées. Si l'outil répond « no text layer (scanned PDF) », lis les pages en image avec l'outil Read et son paramètre `pages`.
- **docx, doc, rtf, odt** : `textutil -convert txt -stdout "<fichier>"`.
- **pptx** : `unzip -p "<fichier>" 'ppt/slides/*.xml' | sed -e 's/<\/a:p>/\n/g' -e 's/<[^>]*>//g'`.
- **md, txt** : l'outil Read.
- Les chemins contiennent des espaces et des accents : mets-les toujours entre guillemets.

Pendant la lecture, note pour chaque idée utile : l'idée reformulée, le fichier et la page (ou la ligne).

## 5. Écrire la fiche des sources

Crée `private/articles-sources/<slug>/sources.md`, en français, pour que Benjamin puisse vérifier l'article :
- en tête : le thème, l'objectif, la date, les recherches lancées (regex et termes) ;
- puis une section par partie de l'article : chaque affirmation importante, suivie de sa source (`nom du fichier`, p. N ou l. N), avec une courte citation entre guillemets quand c'est utile pour vérifier ;
- enfin : les documents lus et jugés inutiles, les contradictions entre sources et les manques (ce que l'objectif demandait et que les sources ne disent pas).

## 6. Écrire l'article

Suis les étapes « 3. Écrire l'article » et « 4. Créer le fichier » de `.claude/skills/new-article/skill.md` (ton, structure, front matter, slug, ajout au menu de la page d'accueil dans `docs/_data/articles.yml`, pas de build), avec ces différences :
- Le contenu vient des sources (étape 4), pas d'une dictée. La règle d'or ci-dessus remplace « n'ajoute aucun fait que Benjamin n'a pas dit ».
- L'article répond à l'**objectif** donné : chaque volet a sa section, dans l'ordre logique pour un patient (comprendre, puis se rassurer, puis agir).
- Vulgarise : le niveau des sources est celui d'étudiants et de soignants, l'article est pour des patients. Explique chaque terme technique en mots simples, garde les détails utiles au patient et laisse le reste.
- Pas de citations d'auteurs ni d'appels de note dans le texte : les références sont regroupées dans la section « Sources » (voir ci-dessous).
- Cadre légal : pas de promesse de guérison, pas de diagnostic, pas de traitement de maladies. L'ostéopathie se présente en complément du suivi médical. Quand le sujet s'y prête, rappelle quand consulter un médecin, en t'appuyant sur les signes d'alerte que donnent les sources.
- Le rôle de l'ostéopathie est décrit tel que les sources le décrivent (souvent les cours de Benjamin), sans l'exagérer.

### Section « Sources » de l'article

Chaque article se termine par une section `## Sources`, placée après la conclusion :
- **5 sources au plus** : les plus utilisées dans l'article. Compte, dans la fiche des sources, le nombre d'affirmations que chacune appuie. En cas d'égalité, préfère une source publiée (livre, article) à un support de cours. Note ce décompte en tête de la fiche des sources (« Sources citées dans l'article »).
- Une phrase d'introduction, puis une liste numérotée, de la plus utilisée à la moins utilisée.
- **Format** :
  - article : `Auteurs (Nom + initiales). « Titre ». *Revue*, année, volume, pages. [doi:…](https://doi.org/…).` ;
  - livre : `Auteurs. *Titre*. Éditeur, année.` ;
  - cours : `Cours « Titre », matière, formation initiale en ostéopathie, N<sup>e</sup> année.`
- Chaque référence se termine par une courte phrase qui dit ce qu'elle appuie (« Pour la place de l'exercice physique. »).
- Prends les auteurs, titres, éditeurs, années et DOI **dans le document lui-même** (page de titre, en-tête, mentions légales) ; cherche-les avec `pdf-text search 'doi|isbn|©' "<fichier>"`. N'en invente aucun : s'il manque une information, laisse-la de côté. Un support de cours sans auteur est cité par son intitulé.
- Ne cite jamais un document que tu n'as pas lu, ni un passage hors de ces 5 sources comme s'il en venait.

## 7. Dessiner l'image d'en-tête

Suis l'étape « 5. Dessiner l'image d'en-tête » de `.claude/skills/new-article/skill.md`.

## 8. Rapport

En français, court :
- le chemin de l'article créé, son titre et son plan en une ligne par section ;
- le titre court ajouté au menu de la page d'accueil (`docs/_data/articles.yml`) ;
- le chemin de la fiche des sources, et les sources citées dans la section « Sources » de l'article ;
- les manques, les contradictions et les termes à vérifier, s'il y en a ;
- l'image d'en-tête (chemin et texte de la bulle) ;
- rappelle que l'article est à relire avant publication, et que rien n'est commité.
