---
titre: Contrats et simulation de la chasse
etage: 2
couvre:
  - apps/web/src/lib/hunt/*.ts
  - apps/web/src/lib/hunt/contracts/*.ts
  - apps/web/src/lib/hunt/hunter/*.ts
depend-de: [07-les-modes]
revu-le: 2026-12-31
empreinte: 22078c3
decisions: [adr-006]
---

# Contrats et simulation de la chasse

Pour une étape qui ne se valide pas, suivre `readObjectives` puis `advanceContract`
dans `session.ts`. [contracts/types.ts](contracts/types.ts) définit le format des objectifs et la suite
des terrains associés au contrat.

## Ce que sait le chasseur

`loop.ts` fait avancer la simulation par pas fixes. La visite déplace le joueur et
résout les collisions. La boucle lit ensuite sa position, confronte les perceptions
et actualise les ressources. Garder cette séparation évite de faire marcher le joueur
dans deux versions différentes de la même pièce.

Le chasseur ne reçoit que les indices qu’il a perçus. [hunter/belief.ts](hunter/belief.ts) conserve
notamment la différence de précision entre un bruit et une observation directe.

## Vérifier

[hunter/belief.test.ts](hunter/belief.test.ts) vérifie le départ sans information et l’interprétation du son.
`tests/hunt.spec.ts` suit un contrat partagé jusque dans l’appartement suivant et
vérifie que la caméra change effectivement de lieu.

[Carte de référence · Les modes](../../../../../docs/carte/07-les-modes.md)
