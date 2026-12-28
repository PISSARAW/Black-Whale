# Indices de déplacement

Depuis la racine du dépôt avec Node 22.18 ou plus récent, lancer le contrôle sur les résumés ou sur un tableau JSON de notes.

```sh
node apps/web/scripts/earth-clues.mjs events 420
node apps/web/scripts/earth-clues.mjs notes.json 65
```

```json
[
  {
    "id": "island",
    "speaker": "Mito",
    "chapter": 65,
    "text": "Ging a quitté l’île de la Baleine."
  },
  {
    "id": "match",
    "chapter": 52,
    "medium": "record",
    "text": "Hisoka vs Kastro at Heavens Arena 2 years earlier."
  }
]
```

Utiliser une phrase par note et un identifiant unique. Les formulations du catalogue sont des paraphrases. Le mode events découpe les résumés en phrases et numérote les fragments à partir de 1. Le résultat candidates sert à la relecture. pending contient aussi les phrases sans déplacement et les noms hors dictionnaire. Le programme ne modifie aucun fichier. Les notes brutes restent hors du client.

Avant publication, contrôler le voyageur, la source, le chapitre, le sens du trajet et la précision du lieu. Seuls les souvenirs antérieurs au parcours principal passent par account. Ajouter une description dans chaque langue et vérifier les limites de lecture de part et d’autre de la révélation. Les trajets prévus restent hors des souvenirs. Un témoignage rapporté ne localise pas son auteur.

Le dictionnaire de extract.ts et les formes verbales reconnues sont limités. Aucun recensement intégral des dialogues du manga ne découle du scan des résumés.
