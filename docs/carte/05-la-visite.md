---
titre: La visite
etage: 1
couvre:
  - apps/web/src/lib/tour/**
  - apps/web/src/lib/components/tour/**
  - apps/web/src/lib/audio/**
  - data/ship/blueprint.json
  - packages/scene-kit/src/tour/shipLayout.ts
  - packages/scene-kit/src/tour/princeApartmentPlans.ts
  - packages/scene-kit/src/tour/types.ts
depend-de: [04-le-nen, 11-les-donnees]
revu-le: 2026-12-31
empreinte: f2bbda7
decisions: [adr-003, adr-004, adr-005, adr-006]
---

# La visite en première personne

Pour une pièce inaccessible, partir du plan résolu. Pour un déplacement saccadé dans une pièce accessible, partir de la boucle de la scène. Ces deux problèmes ont des causes et des tests différents.

## Du plan à la marche

1. `packages/scene-kit/src/tour/shipLayout.ts` applique les plans des appartements princiers à `data/ship/blueprint.json`. Le résultat sert aussi aux scènes de combat. Un accès direct au JSON contournerait ces aménagements.
2. Dans `apps/web/src/lib/tour/blueprint.ts`, `buildShip` indexe les espaces, résout les passages et construit les plans par niveau. `validateBlueprint` vérifie la disposition, les structures et les trajets. La [recette pour ajouter une salle](../geste/une-salle.md) détaille les contrôles.
3. `apps/web/src/lib/components/tour/TourScene.svelte` relie le canevas à la scène. Suivre `apps/web/src/lib/components/tour/scene/frameLoop.ts` pour retrouver le mouvement, la caméra, les mains et la présentation de l’image.
4. En cas d’écart entre l’état de la caméra et ce qui apparaît à l’écran, examiner `apps/web/src/lib/components/tour/scene/paint.ts`. Pour le redimensionnement ou la libération des ressources graphiques, ouvrir `apps/web/src/lib/tour/TourRenderer.ts`.

## Responsabilités

- La [visite](../../apps/web/src/lib/tour/README.md) interprète un espace en mètres. Le [plan du navire](06-le-navire.md) situe des personnages et des objets à un instant du récit. Un identifiant de lieu peut correspondre à plusieurs espaces parcourables.
- La [scène](../../apps/web/src/lib/components/tour/README.md) intègre les commandes et les effets. Les objectifs d’un contrat et les décisions du chasseur restent dans le mode Chasse.
- La [couche audio](../../apps/web/src/lib/audio/README.md) partage le contexte et les bus. Pour une source qui doit suivre la pièce, conserver le trajet spatial de l’émission.
- La simulation de la visite peut faire évoluer le monde du joueur. Elle ne modifie jamais les faits du catalogue.

## Vérifier

Lancer les tests du plan et de l’ordonnancement des images depuis la racine.

```sh
pnpm --filter @black-whale/web test src/lib/tour/blueprint.test.ts src/lib/components/tour/scene/frameLoop.test.ts
```

Le parcours `tests/tour-casino-stair.spec.ts` couvre les changements de hauteur à l’aller et au retour. Pour les gestes tactiles et le changement d’orientation, utiliser `tests/tour-cinematic.spec.ts`.
