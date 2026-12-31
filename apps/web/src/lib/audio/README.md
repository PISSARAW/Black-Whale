---
titre: audio
etage: 2
couvre:
  - apps/web/src/lib/audio/**
depend-de: [05-la-visite]
revu-le: 2026-12-31
empreinte: f798985
decisions: [adr-006]
---

# Sons du navire et des techniques

Pour un pas manquant, suivre `steps.ts`. Pour une activation de Nen, commencer par
`hatsuSounds.ts` et la [fiche des techniques](hatsu/README.md).
`ambient.ts` regroupe les commandes d’ambiance.

## Du geste à la sortie

Le contexte partagé vient de `packages/scene-kit/src/audio/context.ts`. Le serveur
et les navigateurs privés de Web Audio reçoivent une valeur nulle. Garder la visite
jouable dans le silence. Le premier geste qui demande du son peut réveiller le contexte
suspendu par le navigateur.

Les trois sorties de `packages/scene-kit/src/audio/output.ts` permettent de régler
séparément la musique, la marche et les techniques. Un branchement direct sur la
destination du navigateur contournerait les niveaux et le limiteur.

| Besoin                         | Point d’entrée                                      | Décision                                                                                                          |
| ------------------------------ | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Placer un effet bref           | `packages/scene-kit/src/audio/space.ts`             | `emissionTarget` choisit le trajet vers la salle ou la sortie isolée du mode.                                     |
| Arrêter une technique continue | [Boucles de Hatsu](hatsu/loops.ts)                  | Relâcher le son avec sa commande d’arrêt, y compris au départ du mode.                                            |
| Orienter la mer et les moteurs | `packages/scene-kit/src/audio/steps/environment.ts` | Le niveau suit l’élévation. La spatialisation indique la direction sans appliquer une seconde atténuation.        |
| Lire le concert                | [Concert de Melody](ambient/melodyConcert.ts)       | L’enregistrement est lu en continu sur le circuit des effets, ce qui évite de décoder tout le morceau en mémoire. |

## Perception et puissance du Nen

La perception du monde et l’intensité de l’aura évoluent séparément.
`packages/scene-kit/src/audio/veil.ts` filtre les sorties d’ambiance et de marche
en laissant les effets audibles. Gyo peut ainsi éloigner le navire sans augmenter
le volume de l’aura. En Zetsu, le monde redevient audible. Le fond sonore du Nen
reste associé au contexte pour éviter un claquement à chaque changement.

## Ajouter un son et le vérifier

1. Choisir la famille de geste dans [les sons de Hatsu](hatsu/README.md).
2. Pour la visite, associer le résultat dans `../tour/reportSound.ts` et contrôler
   sa position dans `../tour/soundPlace.ts`. La recette sonore reste indépendante de la pièce.
3. Vérifier la restitution du routage après une erreur avec
   [mixerRouting.test.ts](ambient/mixerRouting.test.ts), puis la perception avec
   [perception.test.ts](nen/perception.test.ts) et `veil.test.ts`.
4. Exécuter `pnpm --filter @black-whale/web test audio/` et vérifier la couverture des
   techniques dans `../tour/hatsuSound.test.ts`.

[Carte de référence · La visite](../../../../../docs/carte/05-la-visite.md)
