---
description: Récupère les avis Google (API Places New), ajoute les avis manquants dans docs/_data/reviews.yml et met à jour le total
allowed-tools: Bash(curl:*), Read, Edit(docs/_data/reviews.yml)
---

Synchronise les avis Google de la fiche avec `docs/_data/reviews.yml`.

## Clé d'API : règle absolue

La clé se trouve dans la variable d'environnement `GOOGLE_PLACES_API_KEY`. N'affiche **jamais** sa valeur :
- écris toujours `$GOOGLE_PLACES_API_KEY` dans les commandes, jamais la valeur ;
- n'utilise ni `echo`, `env`, `printenv`, `set -x`, ni l'option `-v` de curl ;
- si une réponse ou une erreur contient la clé, ne la recopie pas.

## 1. Récupérer les avis

Lance exactement :

```
curl -s "https://places.googleapis.com/v1/places/ChIJNYk_4qf7DkgRZ1M8w8RhNIE?languageCode=fr" -H "X-Goog-Api-Key: $GOOGLE_PLACES_API_KEY" -H "X-Goog-FieldMask: rating,userRatingCount,reviews"
```

Si la réponse contient une erreur (clé absente ou invalide, quota, etc.), arrête-toi et explique le problème sans rien modifier.

Pour chaque avis de `reviews`, utilise :
- `authorAttribution.displayName` pour le nom ;
- `rating` pour les étoiles ;
- `originalText.text` pour le texte, c'est-à-dire le texte d'origine et non sa traduction (s'il est absent ou vide, l'avis est sans commentaire) ;
- `publishTime` pour la date.

## 2. Comparer avec le YAML

Lis `docs/_data/reviews.yml`. Convertis chaque avis Google au format du fichier :
- **name** : prénom, espace, première lettre du nom en majuscule, point. « Maelys Martin » devient `Maelys M.`. Si Google ne donne qu'un seul mot, garde-le tel quel.
- **date** : le mois en français avec une majuscule, un espace, puis l'année en chiffres. Par exemple `Novembre 2026`.

Un avis est déjà présent si son `name` converti figure dans `reviews-with-comment` ou dans `reviews-without-comment`. En cas d'homonyme, compare aussi la date et le texte.

## 3. Mettre à jour le YAML

Lancer `/avis` vaut demande de mise à jour. Modifie directement `docs/_data/reviews.yml` :

- **total** : remplace-le par `userRatingCount`.
- **Avis manquant avec commentaire** : ajoute une entrée en haut de `reviews-with-comment`, avec une indentation de 2 espaces :
  ```yaml
    - name: Prénom N.
      stars: 5
      text: Texte d'origine de l'avis, sur une seule ligne.
      date: Mois AAAA
  ```
- **Avis manquant sans commentaire** : ajoute une entrée en haut de `reviews-without-comment`, avec une indentation de 4 espaces comme les entrées existantes :
  ```yaml
      - name: Prénom N.
        stars: 5
        date: Mois AAAA
  ```
- Si tu ajoutes plusieurs avis, place le plus récent en premier.
- Garde le texte exact, apostrophes typographiques comprises. Mets-le entre guillemets doubles seulement si un caractère pose problème en YAML, par exemple un `:` suivi d'un espace ou un `#` précédé d'un espace.
- Ne touche ni à `stars` ni à `write-review-url`. Si `rating` arrondi diffère de `stars`, signale-le seulement.
- Si aucun avis ne manque et que le total est déjà correct, ne modifie rien.
- Ne lance aucune commande de build.

## 4. Rapport

Termine par un court résumé en français :
- les avis ajoutés, avec nom, étoiles, date et liste cible, ou « aucun nouvel avis » ;
- l'ancien et le nouveau total ;
- un éventuel écart de note.

Rappelle que l'API ne renvoie que 5 avis au maximum, choisis par Google. Si le total a augmenté de plus que le nombre d'avis ajoutés, précise que certains avis manquants n'ont pas pu être récupérés et qu'il faut les ajouter à la main.
