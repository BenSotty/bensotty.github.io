---
name: new-advice
description: Crée une fiche conseil pour les patients dans docs/conseils/, sur le modèle de « Mobilité thoracique assis » — un exercice montré par le mannequin 3D, avec sa description, ses indications et ses précautions. Benjamin donne la description du conseil, les indications thérapeutiques et la description du mannequin (position, mouvement éventuel). À utiliser quand Benjamin veut créer ou reprendre une fiche conseil, un exercice à donner aux patients.
---

# Créer une fiche conseil

Une fiche conseil est une page courte, que Benjamin envoie à un patient après une séance (par exemple dans le mail de facture). Elle montre un exercice : le mannequin 3D le fait en boucle, et le texte explique comment le faire, quand il peut aider et quelles précautions prendre. La fiche modèle est `docs/conseils/mobilite-thoracique-assis.md`, avec son exercice `docs/_data/exercises/thoracic-mob-flex-ext-seated.json`.

Les indications de Benjamin se trouvent dans le message qui a lancé ce skill : $ARGUMENTS

Il doit y trouver trois choses :
1. **la description du conseil** : l'exercice, étape par étape, la respiration, le nombre de répétitions et la fréquence ;
2. **les indications thérapeutiques** : dans quels cas cet exercice peut aider ;
3. **la description du mannequin** : sa position (assis, debout…), d'où on le voit, et son mouvement éventuel.

S'il manque l'une des trois, ou une information indispensable (le nombre de répétitions, le sens du mouvement…), pose au maximum 3 questions courtes, toutes en même temps, puis attends. Sinon, avance sans poser de question. Le texte peut venir d'une dictée : corrige les mots mal transcrits, et signale dans le rapport ceux dont tu n'es pas sûr.

## 1. Regarder ce qui existe déjà

- Lis la fiche modèle et son JSON, `docs/_layouts/editorial.html`, `docs/_includes/patient-model.html`, et le paragraphe « Patient model » de `CLAUDE.md`.
- Liste les fiches de `docs/conseils/` et les exercices de `docs/_data/exercises/`. Si une fiche sur le même exercice existe déjà, demande à Benjamin s'il veut la compléter ou en créer une nouvelle. Ne l'écrase jamais sans son accord.

## 2. Vérifier que le mannequin sait faire le mouvement

Le mannequin est dessiné par `docs/assets/js/components/patient-model-scene.js`. Il sait aujourd'hui :
- **vues** (`VIEWS`) : `front` (de face), `profile-right` (de profil, il regarde vers la droite de l'écran) ;
- **postures** (`POSTURES`) : `standing` (debout), `seated` (assis sur un tabouret sans dossier, hanches et genoux à 90°, pieds au sol) ;
- **mouvements**, en degrés :
  - la colonne, par région : `lumbar` (5 lombaires), `thoracic` (12 dorsales), `cervical` (7 cervicales). Positif : flexion, on se penche en avant ; négatif : extension. L'angle d'une région est partagé entre ses vertèbres, ce qui arrondit le dos progressivement. Les cervicales portent la tête : leur flexion baisse la tête, leur extension la relève ;
  - `arms` : les deux bras ensemble, angle depuis la verticale. Positif : vers l'avant (90 : à l'horizontale devant soi) ; négatif : vers l'arrière. Les bras gardent leur angle par rapport au sol, quelle que soit la flexion du dos ;
  - `elbows` : la flexion des deux coudes ;
  - `wrists` : la flexion des deux poignets, vers la paume ;
  - `pelvis` : la bascule du bassin, positive vers l'avant (antéversion), négative vers l'arrière (rétroversion). Elle emporte la colonne mais pas les jambes : compense-la par les lombaires pour garder le tronc droit ;
  - `legs` : pour chaque jambe (`right`, la plus proche en vue de profil, et `left`), la flexion de la hanche (`hip`, positif vers l'avant, négatif en extension) et du genou (`knee`).

Si le mouvement demande autre chose (rotation ou inclinaison latérale du tronc, un bras différent de l'autre, bras écartés sur les côtés, jambes écartées sur les côtés, posture allongée, à quatre pattes ou à genoux, vue de dos, de trois quarts ou de profil vers la gauche…), **arrête-toi avant d'écrire la fiche**. Explique à Benjamin ce que le mannequin ne sait pas encore faire et ce qu'il faudrait ajouter au moteur, puis attends son accord. Ne détourne pas un mouvement existant pour en imiter un autre. Une fois d'accord, ajoute la capacité au moteur de façon générale (elle servira à d'autres exercices), documente-la dans le commentaire en tête de `patient-model-scene.js` et dans « Patient model » de `CLAUDE.md`, puis reprends ici.

## 3. Choisir les noms

- **Titre** : court, en français, celui de la fiche modèle comme exemple : la région ou le but, puis la position (« Mobilité thoracique assis », « Étirement du psoas debout »).
- **Fichier et adresse** : le slug est tiré du titre (minuscules, sans accents, mots séparés par des tirets) : `docs/conseils/<slug>.md`, `permalink: /conseils/<slug>`.
- **Clé de l'exercice**, en anglais, sur le modèle de `thoracic-mob-flex-ext-seated` : région, type (`mob` pour mobilité, `stretch` pour étirement, `strength` pour renforcement…), mouvement (`flex-ext`, `rot`…), position (`seated`, `standing`…).

## 4. Écrire le JSON de l'exercice

Crée `docs/_data/exercises/<clé>.json`, sur le modèle de `thoracic-mob-flex-ext-seated.json` :
- `title` : le titre en italique sous l'image, qui nomme le mouvement (« Mouvement de mobilité thoracique en flexion-extension en position assise ») ;
- `description` : ce que montre le mannequin, en une ou deux phrases, pour les lecteurs d'écran ;
- `view`, `posture` ;
- `duration` : la durée d'une boucle, en secondes. Pars du rythme décrit par Benjamin (respiration, temps de maintien) : environ 10 secondes pour un aller-retour lent avec deux temps de maintien ;
- `caption` (facultatif) : le mot sous le mannequin. `forward` s'affiche tant que l'angle choisi (`angle` : `arms`, ou une région de la colonne) est positif, `backward` tant qu'il est négatif. Pour un exercice rythmé par la respiration : `Expirez` et `Inspirez`, dans le sens décrit par Benjamin ;
- `poses` : chaque position nommée, avec ses angles en degrés (une valeur absente vaut 0) ;
- `steps` : la pose à atteindre à chaque moment de la boucle, en % de la durée (`at`, de 0 à 100). Entre deux étapes, le mannequin passe en douceur d'une pose à l'autre, lentement au départ et à l'arrivée. Une étape peut le changer avec `ease` : `in`, de plus en plus vite (une jambe qui descend), `out`, de plus en plus lentement (une jambe qui remonte). Une étape `in` suivie d'une étape `out` s'enchaînent sans s'arrêter, si leurs durées sont dans le rapport de leurs angles (voir `psoas-relax-leg-swing-standing.json`) ; deux étapes de suite sur la même pose font un temps de maintien. La boucle doit finir sur la pose du début.
- Pour un mannequin immobile, mets une seule pose et deux étapes, à 0 et à 100, sur cette pose.

Garde des amplitudes réalistes et modérées : le mannequin montre le mouvement à un patient, il ne pousse pas à l'extrême. Les angles des poses s'ajoutent à la position naturelle du mannequin : les courbures du dos (lordose lombaire, cyphose dorsale, lordose cervicale, moins marquées assis), les coudes et les poignets un peu pliés. Les amplitudes de la fiche modèle donnent l'ordre de grandeur (dorsales : 20° en flexion, -14° en extension).

## 5. Écrire la fiche

Crée `docs/conseils/<slug>.md`. Respecte la section « Tone of the site texts » de `CLAUDE.md`, et reprends la structure de la fiche modèle :

```markdown
---
permalink: /conseils/<slug>
title: "<Titre>"
description: "<environ 150 caractères qui résument l'exercice pour Google et le partage>"
exercise: <clé>
---

# <Titre>

## Description

1. <Première étape : la position de départ.>
2. <…>

<Une phrase sur l'enchaînement et la respiration.>
À faire : **<répétitions>**, **<fréquence>.**

## Indications

<Phrase d'introduction> :

- <indication> ;
- <indication>.

## Remarque

<Facultatif : ce que le patient doit savoir, par exemple le temps avant de sentir un effet.>

## Précautions
{: .caution }

- <précaution>
```

- **Pas d'include ni de HTML dans le Markdown** : la clé `exercise` du front matter suffit. Le layout place le mannequin sous le titre, la section « Description » à côté de lui sur grand écran, et la section « Précautions » (grâce à `{: .caution }`) dans l'encart orange, en dernier.
- **Description** : des étapes numérotées, courtes, à la deuxième personne (« Asseyez-vous »), avec la respiration à chaque étape quand Benjamin l'a donnée. Les mots de l'étape doivent correspondre au mouvement du mannequin et au mot sous l'image.
- **Indications** : reprends celles de Benjamin, sans en ajouter ; reste prudent (« Cet exercice est parfois utile en cas de… »). Explique un terme médical entre parenthèses quand il le faut (« au niveau du cou (douleurs cervicales) »).
- **Remarque** : seulement si Benjamin en donne une, ou si celle de la fiche modèle s'applique (les effets d'un exercice de mobilité peuvent mettre jusqu'à 15 jours à se faire sentir). Sinon, retire la section.
- **Précautions** : reprends celles de Benjamin. S'il n'en donne pas, reprends celles de la fiche modèle, qui valent pour tout exercice, et signale-le dans le rapport.
- N'ajoute aucun fait, chiffre ou promesse que Benjamin n'a pas donné. Reste dans le cadre légal de l'ostéopathie : pas de promesse de guérison, pas de diagnostic.
- Typographie : une espace insécable (U+00A0) avant « : », « ; », « ? » et « ! » dans le texte, pour qu'ils ne passent pas seuls à la ligne.
- Ne lie pas la fiche aux articles et ne l'ajoute pas à `articles.yml` : les fiches conseils ne sont pas dans le menu, Benjamin envoie leur lien aux patients. Ajoute en revanche son adresse à `docs/_data/advices.yml`, la liste des fiches de la page `/conseils/` et du footer (une ligne `- url: /conseils/<slug>`, à la place voulue dans l'ordre des cartes) : un test vérifie que chaque fiche y figure.

## 6. Vérifier

- `npm run lint` : il construit aussi le site de test. Corrige toute erreur dans le fichier source. Une clé d'exercice inconnue arrête le build avec « Unknown exercise ».
- `npx playwright test advice responsive --project=desktop-chromium --project=mobile-pixel` : les tests des fiches (mannequin dessiné, qui bouge, mots sous l'image, titre) et des débordements. Ne lance pas toute la suite.
- `node .claude/skills/new-advice/capture.mjs /conseils/<slug> <dossier temporaire>` : une image du mannequin par seconde sur une boucle, au moins 8 pour une boucle courte (`frames.png`), et la page entière sur ordinateur et sur mobile.
- Regarde `frames.png` toi-même avant de le montrer : le mouvement doit correspondre à la description de Benjamin, rester dans le cadre et ne rien faire d'anatomiquement impossible ; le mot sous l'image doit changer au bon moment. Ajuste les poses, les étapes ou la durée du JSON si besoin, puis recommence.
- Montre ensuite `frames.png` et les deux captures de page à Benjamin, et ajuste selon ses retours.
- Une fois le mouvement validé, fais l'image de la carte de la fiche sur la page `/conseils/` : `npm run test:build`, puis `node .claude/skills/new-advice/card-image.mjs /conseils/<slug>`. Elle montre le mannequin dans sa première pose (la position de départ) et s'enregistre dans `docs/assets/images/conseils/<slug>.webp`. Regarde-la : le mannequin entier, avec son ombre, centré. Refais-la à chaque changement de la première pose, de la vue ou de la posture. Puis `npx playwright test advice-list --project=desktop-chromium`.

## 7. Rapport

Termine par un court résumé en français :
- le chemin de la fiche, son titre et son adresse ;
- la clé et le chemin du JSON de l'exercice, avec la vue, la posture, la durée et les poses (en une ligne chacune) ;
- le chemin des captures et de l'image de la carte ;
- ce que tu as reformulé ou ajouté (une précaution reprise de la fiche modèle, par exemple), et les mots dont tu n'es pas sûr ;
- ce que le mannequin ne sait pas encore faire et qui manquerait à la fiche, s'il y en a ;
- le résultat du lint et des tests.

Ne commite rien. Benjamin peut ensuite demander des retouches (« ralentis le mouvement », « ajoute une précaution ») : applique-les directement dans la fiche ou dans le JSON.
