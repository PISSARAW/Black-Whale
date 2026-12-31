---
titre: Carte du navire et scène sélectionnée
etage: 2
couvre:
  - apps/web/src/routes/ship/**
depend-de: [06-le-navire, 08-le-spoiler]
revu-le: 2026-12-31
empreinte: 9b09b3d
decisions: [adr-006]
---

# Carte du navire et scène sélectionnée

[Le navire](../../../../../docs/carte/06-le-navire.md) · [Le spoiler](../../../../../docs/carte/08-le-spoiler.md)

**Entrée** — [Le layout](+layout.server.ts) charge les événements, les lieux, les itinéraires et les destinations de marche. [La page](+page.server.ts) délègue à [loadShipPage](shipPage.server.ts) le calcul propre à l’événement demandé.

**Limite** — Le navigateur ne doit recevoir que les données autorisées, y compris pour la scène voisine et la piste d’un personnage. Calculer une différence avant le filtrage pourrait révéler un déplacement caché.

## Où intervenir

- Pour comparer deux scènes ou suivre un passager, ouvrir [la comparaison](shipCompare.server.ts) ou [la piste](shipTrail.server.ts). Appliquer le même seuil de lecture aux deux instants.
- Pour une URL partagée, [la lecture des paramètres](shipUrlState.ts) vérifie que la salle appartient au pont choisi. Garder les paramètres temporels quand les filtres visuels changent.
- Pour un problème de sélection ou de déplacement dans la vue, ouvrir [le contrôleur](shipController.svelte.ts). La géométrie des salles reste séparée des choix d’affichage.

## Vérifier

[Les tests serveur](shipPage.server.test.ts) couvrent le catalogue partagé, les événements adjacents et les corps cachés. [Les tests des liens](shipUrlState.test.ts) vérifient les salles incompatibles et le maintien du point de marche.

`pnpm --filter @black-whale/web test src/routes/ship`
