---
name: article-from-sources
description: Rédige un article pour le site du cabinet sur un thème donné (par exemple l'arthrose), avec un objectif donné, en s'appuyant uniquement sur des sources fiables — les livres, articles et cours de Benjamin rangés dans ~/Documents/travail/ostéopathie, les recommandations françaises (HAS, INSERM, Santé publique France, Ameli, Société française de rhumatologie), la Cochrane Library, des revues scientifiques d'ostéopathie (IJOM, JOM, Mains Libres, pour la partie sur l'ostéopathie seulement) et, en dernier recours, des études trouvées avec Consensus. Crée l'article dans docs/articles/, une fiche des sources pour relecture, et l'image d'en-tête. À utiliser quand Benjamin veut un article « à partir de mes sources », « de mes cours » ou « à partir de sources fiables ».
---

# Rédiger un article à partir de sources fiables

Benjamin donne un **thème** (par exemple « arthrose ») et un **objectif** (par exemple « expliquer ce qu'est l'arthrose, faire comprendre qu'on peut vivre avec de l'arthrose sans douleur, et expliquer le rôle de l'ostéopathie »). Tu écris l'article **uniquement à partir des sources autorisées** ci-dessous.

Le message qui a lancé ce skill : $ARGUMENTS
S'il manque le thème ou l'objectif, demande-les en une seule question courte, puis attends.

## Les sources autorisées

Par ordre de priorité :

1. **Les documents de Benjamin**, dans `~/Documents/travail/ostéopathie` :
   - `03-Ressources/livres` (souvent des PDF, en français ou en anglais) et `03-Ressources/articles` (articles scientifiques et de revues) : utilisables **dans tout l'article** ;
   - `01-Formation-initiale` : ses cours de l'école. Voir la règle des cours ci-dessous.
2. **Les recommandations françaises** : HAS (has-sante.fr), INSERM (inserm.fr), Santé publique France (santepubliquefrance.fr), Ameli (ameli.fr), Société française de rhumatologie (sfr.larhumatologie.fr).
3. **La Cochrane Library** (cochranelibrary.com) : les revues systématiques.
4. **Les revues scientifiques d'ostéopathie**, pour la partie sur le rôle de l'ostéopathie **seulement** (voir la règle ci-dessous) :
   - *International Journal of Osteopathic Medicine* (IJOM, Elsevier) : sciencedirect.com ;
   - *Journal of Osteopathic Medicine* (JOM, ex-JAOA, De Gruyter, en accès libre) : degruyterbrill.com/jom ;
   - *Mains Libres* (revue suisse francophone de physiothérapie, d'ostéopathie et de thérapies manuelles) : mainslibres.ch et ses PDF sur files.medhyg.ch.
5. **Consensus** (serveur MCP `consensus`), en dernier recours seulement, pour trouver des études scientifiques (voir l'étape 2f).

**N'utilise aucun autre site.** Seule exception : la page d'une étude trouvée via Cochrane, les revues d'ostéopathie ou Consensus (DOI, site de la revue scientifique, PubMed), que tu peux ouvrir pour lire son résumé (abstract). Si PubMed bloque la page, lis le résumé par son interface officielle : `curl -s "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=<PMID>&rettype=abstract&retmode=text"` (on trouve le PMID avec `esearch.fcgi?db=pubmed&term=<titre ou DOI>`). Pas de Wikipédia, de blogs, de sites de santé grand public, ni d'autres sites institutionnels.

### Règle des revues d'ostéopathie

- Les articles de l'IJOM, du JOM et de *Mains Libres* servent **uniquement dans la partie sur le rôle de l'ostéopathie**. Ne les utilise jamais pour les autres parties (définition, causes, symptômes, traitements, conseils…).
- Ce sont des sources publiées : ils reçoivent un appel numéroté, figurent dans la section « Sources » de l'article (auteurs, titre, revue, année, lien DOI ou page de l'article) et dans la fiche des sources, avec la phrase exacte et sa traduction si elle est en anglais.
- **Le JOM est américain** : aux États-Unis, les ostéopathes sont médecins (DO). Ne reprends rien qui ne s'applique pas à l'ostéopathie telle qu'elle est pratiquée en France (diagnostic médical, prescription, injections, actes médicaux…). Quand l'IJOM ou *Mains Libres* traitent le même point, préfère-les au JOM.

### Priorité dans la partie « rôle de l'ostéopathie »

1. Les articles des revues d'ostéopathie (revues systématiques, puis essais cliniques, puis autres études), ainsi que les revues Cochrane et les recommandations qui parlent de thérapie manuelle ou d'ostéopathie.
2. Les livres et articles des documents de Benjamin.
3. Ses cours, en complément seulement, avec la règle des cours ci-dessous.

### Règle des cours

- Un **cours** est un support de l'école : notes, diaporamas, polycopiés, corrigés de partiels, rangés dans `01-Formation-initiale`. Un article ou un livre publié qui est rangé dans ce dossier (par exemple l'article de Fryer dans l'*International Journal of Osteopathic Medicine*, ou une revue Cochrane téléchargée pour le mémoire) n'est pas un cours : il compte comme article ou livre.
- Les cours servent **uniquement dans la partie sur le rôle de l'ostéopathie**. Ne les utilise jamais pour les autres parties (définition, causes, symptômes, traitements, conseils…), même s'ils en parlent.
- Les cours **n'apparaissent jamais dans la section « Sources » de l'article**, et les phrases qui en viennent n'ont pas d'appel de note. Ils figurent toujours dans la fiche des sources, pour que Benjamin puisse vérifier.

## Règle d'or : rien qui ne vienne des sources

- Chaque fait, chiffre, mécanisme, conseil ou affirmation sur l'ostéopathie doit venir d'un passage que tu as **lu** dans une source autorisée : le document lui-même, la page du site officiel ou le résumé de l'étude. Tes connaissances générales ne servent qu'à comprendre, chercher et reformuler, jamais à ajouter du contenu.
- Si l'objectif demande une information que les sources ne donnent pas, ne la comble pas : écris l'article sans elle et signale le manque dans le rapport (ou pose la question à Benjamin si c'est central).
- Si deux sources se contredisent, garde la plus solide, dans cet ordre : revue Cochrane et recommandation de la HAS, puis méta-analyses et revues systématiques récentes, puis études isolées (dont les articles des revues d'ostéopathie), puis livres, puis cours. À niveau égal, garde la plus récente. Signale le désaccord dans la fiche des sources.
- Reformule toujours. Ne recopie jamais un paragraphe : ce sont des contenus protégés. Une courte définition peut être reprise presque mot pour mot si elle est citée dans la fiche des sources.
- Les sources en anglais sont acceptées : tu les résumes et les reformules en français.

## 1. Regarder ce qui existe déjà

- Lis `docs/_layouts/article.html` et les articles de `docs/articles/` pour reprendre les mêmes clés de front matter et la même mise en forme.
- Si un article proche existe déjà, demande à Benjamin s'il veut le compléter ou en créer un nouveau. Ne l'écrase jamais sans son accord.
- Choisis le **slug** de recherche (court, sans accents, par exemple `arthrose`). Tous les fichiers de travail vont dans `private/articles-sources/<slug>/` (dossier non suivi par git).

## 2. Chercher les sources

Suis l'ordre a → f. Pour chaque volet de l'objectif, note au fur et à mesure ce que tu trouves et où.

### a. Les documents de Benjamin

Lance depuis la racine du projet :

```
.claude/skills/article-from-sources/search.sh <slug> '<regex>' <termes Spotlight…>
```

- **regex** : expression régulière étendue appliquée au texte **sans accents et en minuscules**. Mets les racines des mots, les formes savantes et l'anglais. Exemple pour l'arthrose : `'\barthros|coxarthr|gonarthr|omarthr|rhizarthr|osteoarthr'`. Pour les termes courts ou ambigus, ancre le début du mot avec `\b`.
- **termes Spotlight** : quelques mots entiers, en français et en anglais, qui servent à lister les fichiers (exemple : `arthrose coxarthrose gonarthrose osteoarthritis`).
- Le script dure 1 à 2 minutes (il lit tous les PDF trouvés). Lance-le avec un délai d'attente de 5 minutes.
- Il écrit `files.txt` (fichiers trouvés, chemin complet) et `passages.txt` (chaque ligne qui correspond : `fichier | p. N | ligne` pour un PDF, `fichier | l. N | ligne` pour les autres), puis affiche les fichiers classés par nombre de passages.
- `passages.txt` ne donne que le nom du fichier : cherche-le dans `files.txt` pour savoir s'il vient de `01-Formation-initiale`, et donc s'il peut être un cours.
- Si l'objectif a plusieurs volets (par exemple « douleur », « activité physique », « ostéopathie »), lance une recherche ciblée par volet, avec un slug dérivé (`arthrose-douleur`, `arthrose-osteopathie`…), pour trouver les passages qui croisent le thème et le volet. Tu peux aussi filtrer `passages.txt` avec `grep -iE`.
- Si Spotlight ne trouve presque rien (dossier non indexé, par exemple), cherche par nom de fichier avec `find <dossier> -iname '*<mot>*'` et lis les fichiers directement.

### b. Les recommandations françaises

- Cherche avec `WebSearch`, en limitant les domaines (`allowed_domains`) à `has-sante.fr`, `inserm.fr`, `santepubliquefrance.fr`, `ameli.fr` et `sfr.larhumatologie.fr`. Fais une recherche par volet de l'objectif, en français.
- Lis les pages utiles avec WebFetch (ou l'agent `web-fetch` si WebFetch n'est pas disponible). Pour un PDF de recommandation, lis la synthèse ou les recommandations, pas seulement la page qui l'annonce.
- Note la date de publication ou de mise à jour : une recommandation ancienne (plus de 10 ans) doit être signalée dans la fiche.

### c. La Cochrane Library

- Cherche une revue systématique sur chaque volet de l'objectif : `WebSearch` limité à `cochranelibrary.com`, en anglais.
- Si une revue Cochrane existe sur un point, elle passe **avant les études isolées** sur ce point.
- Lis son résumé (« Abstract », « Authors' conclusions », « Plain language summary »). Si le site bloque la lecture, lis le résumé de la même revue sur PubMed ou par son DOI.
- Vérifie qu'il s'agit de la version la plus récente de la revue (les revues Cochrane sont mises à jour, l'ancienne version est alors « superseded »).

### d. Les revues d'ostéopathie (partie « rôle de l'ostéopathie » seulement)

- Cherche des articles qui croisent le thème et l'ostéopathie ou la thérapie manuelle : `WebSearch` limité à `sciencedirect.com` (avec « International Journal of Osteopathic Medicine » dans la requête), `degruyterbrill.com` et `mainslibres.ch`, en anglais pour l'IJOM et le JOM, en français pour *Mains Libres*. Tu peux aussi chercher le nom de la revue sur PubMed (`esearch.fcgi?db=pubmed&term=<thème> AND "Int J Osteopath Med"[ta]`, `"J Osteopath Med"[ta]`).
- Privilégie les revues systématiques, puis les essais cliniques, puis les autres études.
- Lis la page de l'article. Si sciencedirect.com bloque la lecture, lis le résumé sur PubMed (interface officielle ci-dessus) ou par son DOI.
- Pour un article du JOM, écarte ce qui relève de la pratique médicale américaine (voir la règle des revues d'ostéopathie).

### e. Bilan des manques

Avant d'aller plus loin, fais le point **volet par volet** de l'objectif : ce qui est bien appuyé (et par quelles sources), ce qui manque, ce qui repose sur une source ancienne ou fragile (un seul cours, un livre daté…).

- Si les références suffisent, dis-le à Benjamin en quelques lignes et passe à l'étape 3, sans recherche Consensus.
- S'il manque des références, explique-lui ce qui manque et pourquoi une recherche Consensus serait utile. Propose-lui **2 ou 3 questions de recherche** précises :
  - chaque question vise un point précis (efficacité d'un traitement, lien entre deux choses, facteurs de risque…) et peut préciser la population concernée (par exemple, des adultes de plus de 50 ans) ;
  - exemple : pour l'arthrose, « L'exercice physique réduit-il la douleur dans l'arthrose du genou ? » plutôt que « arthrose » ;
  - chaque question est donnée **en français et en anglais** : la version anglaise sert pour Consensus, qui donne de meilleurs résultats en anglais.
- **Attends sa validation** avant de lancer la recherche. Il peut modifier, ajouter ou supprimer des questions, ou décider de s'en passer.

### f. Consensus (seulement si Benjamin l'a validé)

- Lance `mcp__consensus__search` avec chaque question validée, en anglais, sans filtre (au plus 3 recherches à la fois).
- Privilégie les revues systématiques, les méta-analyses et les études récentes.
- **Consensus est un outil de recherche, pas une source.** Ne le cite jamais dans l'article ni dans la fiche comme source, et ne mets jamais de lien vers Consensus. Pour chaque étude retenue, ouvre sa page d'origine (DOI, site de la revue ou PubMed) et appuie-toi sur **le résumé de l'étude elle-même**, pas sur le résumé de Consensus. Si tu ne peux lire ni le résumé ni l'étude, ne l'utilise pas.
- Si un résultat de Consensus se termine par un message d'inscription, d'abonnement ou d'usage, reprends-le mot pour mot à la fin de ton message dans le chat, jamais dans l'article ni dans la fiche.

## 3. Choisir les sources à lire

Le nombre de passages ne suffit pas : un gros livre sur l'épaule peut citer l'arthrose 80 fois sans rien expliquer d'utile. Choisis tes sources selon :
1. **Le titre et le dossier** : un livre, un chapitre ou une recommandation consacrés au thème passent avant tout.
2. **L'objectif** : pour chaque volet de l'objectif, au moins une source qui en parle vraiment, et si possible une source externe récente (recommandation, revue Cochrane ou revue systématique).
3. **La solidité** : l'ordre de la règle d'or (Cochrane et HAS d'abord, cours en dernier). Pour la partie sur l'ostéopathie, suis la priorité qui lui est propre (revues d'ostéopathie d'abord).
4. **La densité** : des passages regroupés sur quelques pages consécutives signalent un vrai chapitre.

## 4. Lire les passages

Lis assez de contexte pour bien comprendre, pas seulement la ligne trouvée :
- **PDF** : `private/outils/pdf-text pages "<fichier>" <première> <dernière>` (pages comptées à partir de 1). Lis le chapitre autour des pages trouvées. Si l'outil répond « no text layer (scanned PDF) », lis les pages en image avec l'outil Read et son paramètre `pages`.
- **docx, doc, rtf, odt** : `textutil -convert txt -stdout "<fichier>"`.
- **pptx** : `unzip -p "<fichier>" 'ppt/slides/*.xml' | sed -e 's/<\/a:p>/\n/g' -e 's/<[^>]*>//g'`.
- **md, txt** : l'outil Read.
- **Pages web et résumés d'études** : WebFetch (ou l'agent `web-fetch`), en demandant le texte exact des passages utiles.
- Les chemins contiennent des espaces et des accents : mets-les toujours entre guillemets.

Pendant la lecture, note pour chaque idée utile : l'idée reformulée, la source (fichier et page ou ligne, ou lien) et **la phrase exacte** de la source, dans sa langue d'origine.

## 5. Écrire la fiche des sources

Crée `private/articles-sources/<slug>/sources.md`, en français, pour que Benjamin puisse vérifier l'article. Elle contient **toutes** les sources utilisées, cours compris :
- **en tête** : le thème, l'objectif, la date, l'article créé, les recherches lancées (regex et termes de `search.sh`, requêtes web), le bilan des manques (étape 2e) et, s'il y en a eu, les questions de recherche validées, en français et en anglais ;
- **un tableau des sources** : numéro dans l'article (ou « cours, non publié », ou « non citée »), abréviation, type (cours, livre, article, recommandation, revue Cochrane, revue d'ostéopathie, étude), et lien (DOI, page officielle, PubMed) ou chemin du fichier ;
- **une section par partie de l'article** : chaque affirmation importante, suivie de sa source (abréviation, page ou ligne), puis **la phrase exacte utilisée**, entre guillemets, dans la langue d'origine. Si elle est en anglais, ajoute sa traduction en français juste après ;
- **enfin** : les sources lues et écartées (et pourquoi), les contradictions entre sources, et les manques (ce que l'objectif demandait et que les sources ne disent pas).

## 6. Écrire l'article

Suis les étapes « 3. Écrire l'article » et « 4. Créer le fichier » de `.claude/skills/new-article/skill.md` (ton, structure, longueur, front matter, slug, ajout au menu de la page d'accueil dans `docs/_data/articles.yml` avec ses `link_terms`, liens entre les pages du site selon « Relier les pages du site », pas de build), avec ces différences :
- Le contenu vient des sources (étape 4), pas d'une dictée. La règle d'or ci-dessus remplace « n'ajoute aucun fait que Benjamin n'a pas dit ».
- L'article répond à l'**objectif** donné : chaque volet a sa section, dans l'ordre logique pour un patient (comprendre, puis se rassurer, puis agir).
- Vulgarise : le niveau des sources est celui d'étudiants, de soignants et de chercheurs, l'article est pour des patients. Explique chaque terme technique en mots simples, garde les détails utiles au patient et laisse le reste. Un chiffre tiré d'une étude est donné simplement (« environ un tiers des personnes »), sans jargon statistique.
- **Longueur** : 1 000 à 1 500 mots pour le corps de l'article, sans rallonger (voir `new-article`).
- Cadre légal : pas de promesse de guérison, pas de diagnostic, pas de traitement de maladies. L'ostéopathie se présente en complément du suivi médical. Quand le sujet s'y prête, rappelle quand consulter un médecin, en t'appuyant sur les signes d'alerte que donnent les sources.
- Le rôle de l'ostéopathie s'appuie d'abord sur les revues d'ostéopathie, puis sur les autres sources (voir « Priorité dans la partie « rôle de l'ostéopathie » »). Il est décrit tel que les sources le décrivent, sans l'exagérer. Si une revue ou une recommandation conclut que les preuves sont faibles ou absentes, ne le cache pas : dis-le simplement et honnêtement.
- Pas de nom d'auteur ni de titre d'étude dans le texte : le lecteur suit les appels de note. Les pages des sites officiels ont en plus un lien dans le texte (voir « Liens vers les sites officiels »).

### Appels de note

- Chaque affirmation importante (fait, chiffre, mécanisme, conseil) qui vient d'une source publiée reçoit un appel en exposant, à la fin de la phrase, avant le point :
  - une source : `… le cartilage s'use lentement<sup>[1](#source-1)</sup>.`
  - ne pas citer plusieurs sources pour une affirmation.
- Les numéros suivent **l'ordre de première apparition** dans le texte : la première source citée est la 1, la suivante la 2, etc. Une source déjà citée garde son numéro.
- Pas d'appel pour les phrases qui viennent d'un cours (elles restent dans la fiche des sources), ni pour les phrases de liaison, l'introduction ou la conclusion qui reprennent ce qui est déjà appelé plus haut.

### Liens vers les sites officiels

- Quand une affirmation importante reprend directement une page d'un site officiel (Inserm, HAS, Santé publique France, Assurance Maladie, Société française de rhumatologie), mets un lien vers cette page sur les mots de la phrase qui la reprennent, sans changer le texte. L'appel de note reste à la fin de la phrase :
  - `L’arthrose est [la maladie des articulations la plus répandue](https://www.inserm.fr/…)<sup>[1](#source-1)</sup>.`
- Ne cite pas le nom de l'organisme dans le texte (pas de « selon l'Inserm », « l'Assurance Maladie rappelle »…).
- Le lien est le même que celui de la source dans la section « Sources ».
- Un lien par page, sur la première affirmation importante qui en vient.
- Jamais de lien de ce type vers les revues Cochrane, les études, les livres ou les revues d'ostéopathie : l'article reste de la vulgarisation, et le lecteur curieux suit l'appel de note.

### Section « Sources » de l'article

Chaque article se termine par une section `## Sources`, placée après la conclusion :
- **Toutes les sources appelées dans le texte**, et seulement elles. **Jamais de cours.**
- La liste est repliée sous la phrase d'introduction, qui reste visible avec une pastille « Voir les sources ». La phrase d'introduction ne parle pas des cours. Reprends exactement ce modèle (le script `article-sources.js` ouvre la liste quand on clique sur un appel de note) :

  ```
  ## Sources

  <details class="article-sources" markdown="1">
  <summary>Cet article s’appuie sur des recommandations officielles et des publications scientifiques recherchées et synthétisées avec l’aide de l’IA. <span class="article-sources-toggle">Voir les sources</span></summary>

  1. {: #source-1} Auteurs…
  2. {: #source-2} Auteurs…

  </details>
  ```
- La liste est numérotée dans l'ordre des numéros des appels. Chaque entrée commence par son ancre (`{: #source-N}`), pour que l'appel y mène.
- **Format** :
  - article ou étude : `Auteurs (Nom + initiales, « et al. » au-delà de 3). « Titre ». *Revue*, année, volume, pages. [doi:…](https://doi.org/…).` Sans DOI, mets le lien PubMed ou la page de la revue ;
  - revue Cochrane : comme un article, avec *Cochrane Database of Systematic Reviews*, l'année de la version lue et le DOI de cette version ;
  - livre : `Auteurs. *Titre*. Éditeur, année.` ;
  - page ou document officiel : `Organisme. « Titre ». Année de publication ou de mise à jour. [Nom du site](url).`
- Chaque référence se termine par une courte phrase qui dit ce qu'elle appuie (« Pour la place de l'exercice physique. »).
- Prends les auteurs, titres, éditeurs, années et DOI **dans la source elle-même** (page de titre, en-tête, mentions légales, page de l'étude) ; dans un PDF, cherche-les avec `pdf-text search 'doi|isbn|©' "<fichier>"`. N'en invente aucun : s'il manque une information, laisse-la de côté.
- Ne cite jamais une source que tu n'as pas lue, et **jamais Consensus**.

## 7. Dessiner l'image d'en-tête

Suis l'étape « 5. Dessiner l'image d'en-tête » de `.claude/skills/new-article/skill.md`.

## 8. Rapport

En français, court :
- le chemin de l'article créé, son titre et son plan en une ligne par section ;
- **le nombre de mots** du corps de l'article (méthode dans `new-article`) ;
- le titre court et les `link_terms` ajoutés à `docs/_data/articles.yml`, et les liens ajoutés entre les pages du site ;
- le chemin de la fiche des sources, le nombre de sources par type (livres, articles, recommandations, Cochrane, revues d'ostéopathie, études, cours non publiés) et les sources de la section « Sources » ;
- le bilan des manques, et les questions de recherche si Consensus a servi ;
- les manques, les contradictions et les termes à vérifier, s'il y en a, ainsi que les sites qui ont bloqué la lecture ;
- l'image d'en-tête (chemin et texte de la bulle) ;
- rappelle que l'article est à relire avant publication, et que rien n'est commité.
