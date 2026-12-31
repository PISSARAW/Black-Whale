---
titre: Correspondance entre plans et lieux
etage: 2
couvre:
  - apps/web/src/lib/map/mapAssetRegistry.ts
  - apps/web/src/lib/map/mapAssetRegistry.test.ts
depend-de: [06-le-navire]
revu-le: 2026-12-31
empreinte: 3f59f65
decisions: [adr-006]
---

# Correspondance entre plans et lieux

Pour une salle vide alors que le catalogue y place des personnages, commencer par
`resolveRegionLocationSlug` dans `mapAssetRegistry.ts`. Le dessin désigne par exemple
l’entrepôt par `t5-warehouses` et le catalogue par `tier-5-warehouse`.

## Deux décisions distinctes

`regionForLocation` retrouve la région à sélectionner depuis le résultat d’une recherche.
`resolveMapAssetKey` choisit le dessin à afficher selon le niveau de zoom. Une salle peut
avoir une fiche et aucun dessin intérieur. Dans ce cas, le registre renvoie une clé nulle.

Les appartements 1001 à 1014 portent le numéro dans leur identifiant. Les chambres 1011
à 1014 utilisent le dessin des jeunes princes. Garder la distinction entre la chambre et
le couloir qui la dessert lors de l’ajout d’un alias.

## Vérifier

`mapAssetRegistry.test.ts` couvre les noms sans suffixe commun, la séparation entre
couloir et appartement et la résolution des chambres par numéro.

[Carte de référence · Le navire](../../../../../docs/carte/06-le-navire.md)
