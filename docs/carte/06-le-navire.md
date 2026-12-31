---
titre: Le navire
etage: 1
couvre:
  - apps/web/src/lib/assets/maps/**
  - apps/web/src/lib/map/**
  - apps/web/src/lib/server/mapPayload.ts
  - apps/web/src/lib/state/mapState.svelte.ts
  - apps/web/src/routes/ship/**
  - apps/web/src/routes/ship/shipPage.server.ts
  - apps/web/src/lib/map/mapAssetRegistry.ts
  - tests/ship-cartography.spec.ts
depend-de: []
revu-le: 2026-12-31
empreinte: 551e758
decisions: []
---

# Le plan du navire

Le plan répond à deux questions distinctes. Quel lieu dessiner et quelles présences le lecteur peut-il y voir à l’événement choisi ?

## Retrouver la cause

| Symptôme                                       | Premier fichier à ouvrir                      | Vérification                                                                                                                               |
| ---------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Événement absent ou sélection inattendue       | `apps/web/src/routes/ship/shipPage.server.ts` | Suivre `loadShipPage`, la limite de lecture, la sélection de l’événement et le point de vue.                                               |
| Information manquante après le chargement      | `apps/web/src/lib/server/mapPayload.ts`       | Repérer le champ transmis par la projection avant de modifier le composant.                                                                |
| Niveau ou filtre perdu pendant une interaction | `apps/web/src/lib/state/mapState.svelte.ts`   | Distinguer vue générale, niveau et plan local. Vérifier la cible suivie et les filtres.                                                    |
| Mauvais dessin pour un lieu                    | `apps/web/src/lib/map/mapAssetRegistry.ts`    | Contrôler l’association entre lieu et composant SVG, puis ouvrir le dessin dans les [plans](../../apps/web/src/lib/assets/maps/README.md). |

## Garder les frontières

Le [chargement de la carte](../../apps/web/src/routes/ship/README.md) tient compte des chapitres autorisés avant de transmettre les présences. Cacher un repère dans l’interface ne protège pas les données déjà livrées. Tester aussi le lien direct lorsque le chapitre demandé dépasse la limite du lecteur.

Conserver les identifiants et les champs utiles au dessin dans la réponse. Renvoyer le graphe complet des relations pour chaque occurrence d’un personnage dupliquerait les mêmes données dans le HTML et en mémoire sur téléphone.

Les dessins SVG et les espaces métriques de [la visite](05-la-visite.md) se vérifient séparément. Changer le contour d’une salle ne déplace ni ses occupants dans le récit ni les collisions de la visite.

## Vérifier

```sh
pnpm --filter @black-whale/web test src/lib/map/mapAssetRegistry.test.ts
```

Pour une modification interactive, compléter avec `tests/ship.spec.ts` et `tests/ship-cartography.spec.ts`. Vérifier le retour depuis un plan local, la place disponible pour la carte sur téléphone et le passage vers la visite.
