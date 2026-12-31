---
titre: Décors et costumes des scènes
etage: 2
couvre:
  - apps/web/src/lib/scenery/**/*.ts
depend-de: [05-la-visite]
revu-le: 2026-12-31
empreinte: fec1a57
decisions: [adr-006]
---

# Décors et costumes des scènes

Pour retrouver un décor de Meteor City, commencer par [meteor-city/locations.ts](meteor-city/locations.ts).
Le village kurta dispose de son propre constructeur dans [kurta/scenery.ts](kurta/scenery.ts).
Une scène utilise ces décors pour cadrer un lieu sans déterminer la chronologie du récit.

## Habiller un personnage

[meteor-city/cast/castModel.ts](meteor-city/cast/castModel.ts) construit le personnage avec ses articulations.
[founders/foundingWardrobe.ts](founders/foundingWardrobe.ts) ajoute le costume en fonction de son identité.
Fixer un vêtement à la partie du corps qui le porte lui permet de suivre le mouvement.
Un élément posé dans le décor resterait au point de départ du personnage.

## Vérifier

[founders/foundingWardrobe.test.ts](founders/foundingWardrobe.test.ts) construit les modèles, retient les éléments
déjà présents et vérifie que chaque costume visible rejoint bien le torse attendu.

[Carte de référence · La visite](../../../../../docs/carte/05-la-visite.md)
