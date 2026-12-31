---
titre: Ajouter une salle
etage: 1
couvre:
  - data/ship/blueprint.json
  - apps/web/src/lib/tour/blueprint.ts
  - apps/web/src/lib/tour/geometry.ts
  - packages/scene-kit/src/tour/types.ts
  - packages/scene-kit/src/tour/princeApartmentPlans.ts
  - apps/web/src/lib/tour/geometry-doors.ts
  - apps/web/src/lib/tour/blueprint.test.ts
depend-de: [05-la-visite, 11-les-donnees]
revu-le: 2026-12-31
empreinte: f09eb67
decisions: [adr-006]
---

# Ajouter une salle au navire

## Choisir la source

Vérifier le lieu dans [la carte du navire](../carte/06-le-navire.md) et lire le contrat `Space` dans `packages/scene-kit/src/tour/types.ts`. Le plan général est dans `data/ship/blueprint.json`. Pour un appartement princier, vérifier aussi les transformations de `packages/scene-kit/src/tour/princeApartmentPlans.ts` avant d’éditer sa géométrie.

## Déclarer l’espace

1. Ajouter une entrée dans `spaces` avec un `id` unique, le `tierId` d’un niveau existant et le `locationId` du catalogue ou `null` pour un espace inventé. Plusieurs pièces peuvent partager un lieu.
2. Renseigner les noms et les sources en français et en anglais. La provenance distingue une case du manga (`panel`), un plan publié (`plan`), le dessin du site (`map`) et une hypothèse de reconstruction (`inferred`).
3. Tracer `footprint` en mètres sous forme de polygone simple de points `[x, z]`. Ne pas répéter le premier point à la fin. La proue est du côté des x négatifs. `ceiling` à `null` reprend la hauteur du niveau.
4. Vérifier la paroi commune avec les voisins. `apps/web/src/lib/tour/geometry-doors.ts` en déduit les ouvertures. Examiner `envelope`, les fermetures de `seals` et les passages explicites de `doors` avant de déplacer le contour. Entre deux niveaux, prévoir un lien dans `links`.
5. Contrôler les obstacles dans `structures`. Une pièce dessinée peut rester inaccessible si un meuble condamne le seul passage.

## Tester le trajet

```sh
pnpm --filter @black-whale/web test src/lib/tour/blueprint.test.ts
```

En cas d’erreur de validation, suivre `validateBlueprint` dans `apps/web/src/lib/tour/blueprint.ts`. Ajouter une assertion sur l’accès attendu quand le changement ouvre ou ferme une communication entre deux pièces. Dans la visite, entrer depuis la pièce voisine, vérifier la hauteur et l’éclairage, puis ressortir par le même chemin. Contrôler séparément le dessin en deux dimensions si le plan publié change.
