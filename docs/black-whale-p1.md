# Black Whale · P1 · Architecture et géométrie

15 décembre 2026 · [État initial](black-whale-p0.md)

## Ce qui change

- **Suite 1014.** Les travées du salon, de la salle à manger et de la chambre sont réparties entre les ouvertures. Les encadrements et les corniches ont plusieurs niveaux de relief. Les motifs floraux sont incrustés sur les panneaux. La vitrine a un fond, des étagères et des portes translucides. Le plateau repose sur une ceinture en retrait. Les profondeurs, la palette et le dessin des incrustations sont des choix de reconstitution. Les emprises, les collisions et la provenance des pièces restent celles du plan.
- **Coursives des princes.** Les anciennes plinthes suivaient le rectangle englobant de la coursive. Les boiseries, moulures et appliques suivent désormais les segments de cloison découpés aux portes. Les plafonniers sont placés sous les poutres.
- **Pont 5.** Le relevé du P0 au hangar inclut 105 060 triangles de l’entrepôt voisin, contre 9 880 pour le groupe de l’entrée. Les deux faces de chacun des 32 rayonnages conservent leurs cartons. Les étiquettes et les fentes sont désormais des rectangles orientés vers les allées. Les panneaux de la grille reçoivent des rebords plus lisibles.

## Comparaison aux cadrages du P0

| Lieu     | Avant                                                          | Après                                                     |
| -------- | -------------------------------------------------------------- | --------------------------------------------------------- |
| Salon    | ![Salon P0](boat-p0/full-woble-living-display.jpg)             | ![Salon P1](boat-p1/woble-living-display.jpg)             |
| Coursive | ![Coursive P0](boat-p0/full-princely-corridor-perspective.jpg) | ![Coursive P1](boat-p1/princely-corridor-perspective.jpg) |

Le salon économise 132 172 triangles (−66,8 %) et passe de 33 à 35 appels. La coursive gagne des moulures et des appliques pour 50 544 triangles supplémentaires (+46,3 %), sans appel supplémentaire. Au hangar, l'économie nette atteint 48 752 triangles (−21,8 %). La marge de 4 863 triangles reste étroite avant ajout de personnages.

## Mesures

Même profil low et même fenêtre de 920 × 540 que pour le P0. Pour rejouer une vue, ouvrir `/tour?frames&mangaView=woble-living-display` en remplaçant le dernier identifiant. Relevés ponctuels de l’image complète, avec les passes de rendu. Les seuils du projet sont de 180 000 triangles et 600 appels pour ce profil.

| Vue                                                                                | Triangles P0 | Triangles P1 | Appels P1 |
| ---------------------------------------------------------------------------------- | -----------: | -----------: | --------: |
| [woble-living-display](boat-p1/woble-living-display.jpg)                           |       197777 |        65605 |        35 |
| [woble-living-phone-wall](boat-p1/woble-living-phone-wall.jpg)                     |       134121 |        43577 |        34 |
| [woble-living-classroom](boat-p1/woble-living-classroom.jpg)                       |            — |       102505 |        48 |
| [woble-bedroom-bed](boat-p1/woble-bedroom-bed.jpg)                                 |            — |        64957 |        18 |
| [woble-bedroom-curtains](boat-p1/woble-bedroom-curtains.jpg)                       |            — |        64957 |        18 |
| [woble-dining-guards](boat-p1/woble-dining-guards.jpg)                             |            — |        73389 |        43 |
| [woble-dining-trays](boat-p1/woble-dining-trays.jpg)                               |            — |        63835 |        37 |
| [woble-kitchen-counter](boat-p1/woble-kitchen-counter.jpg)                         |            — |        32113 |        23 |
| [woble-kitchen-glazing](boat-p1/woble-kitchen-glazing.jpg)                         |            — |        27925 |        18 |
| [woble-bathroom-wc](boat-p1/woble-bathroom-wc.jpg)                                 |            — |        34473 |        18 |
| [tier-5-hangar-entrance-gate](boat-p1/tier-5-hangar-entrance-gate.jpg)             |       223889 |       175137 |        83 |
| [princely-corridor-perspective](boat-p1/princely-corridor-perspective.jpg)         |       109121 |       159665 |       487 |
| [cha-r-warehouse-crate-canyon](boat-p1/cha-r-warehouse-crate-canyon.jpg)           |            — |        64707 |        14 |
| [woble-entrance-reconstruction](boat-p1/woble-entrance-reconstruction.jpg)         |            — |        33751 |        19 |
| [woble-servants-reconstruction](boat-p1/woble-servants-reconstruction.jpg)         |            — |        39107 |        29 |
| [woble-servants-wc-reconstruction](boat-p1/woble-servants-wc-reconstruction.jpg)   |            — |        10443 |        25 |
| [prince-apartment-1014-aerial-plan](boat-p1/prince-apartment-1014-aerial-plan.jpg) |            — |       120745 |        85 |
| [royal-liner-prince-view](boat-p1/royal-liner-prince-view.jpg)                     |        49143 |        49143 |        26 |
| [cineplex-concession-popcorn](boat-p1/cineplex-concession-popcorn.jpg)             |        13329 |        13329 |        22 |
| [xi-yu-office-aerial-plan](boat-p1/xi-yu-office-aerial-plan.jpg)                   |         2805 |         2805 |        23 |

Les tirets indiquent une absence de mesure comparable au P0. SwiftShader exécute WebGL sur le processeur. Le serveur local fonctionne sans base de personnages et sans heure de voyage. Les temps par image de ces captures ne sont pas représentatifs des appareils des visiteurs. Restent à valider les deux profils sur GPU physique, les scènes peuplées et les trajets continus au clavier et au tactile.

## Contrôles

Les 2 686 tests du premier passage ont réussi. Le contrôle des seuils ajouté ensuite a réussi séparément. ESLint, Prettier et le contrôle TypeScript ciblé ont validé les douze fichiers TypeScript modifiés.

Depuis `apps/web`, exécuter `pnpm exec vitest run src/lib/tour`. Le test `doorClearance` sonde les maillages des décors sur 24 cm de chaque côté du seuil, à trois hauteurs et trois positions par ouverture. Il complète le test de circulation sur la grille du mobilier. Les contrôles du salon vérifient aussi que retirer la vitrine retire son verre. Le test d’entrepôt plafonne le coût des détails à 60 000 triangles.

## Captures

### prince-apartment-1014-aerial-plan

![prince-apartment-1014-aerial-plan](boat-p1/prince-apartment-1014-aerial-plan.jpg)

### tier-5-hangar-entrance-gate

![tier-5-hangar-entrance-gate](boat-p1/tier-5-hangar-entrance-gate.jpg)

### woble-bedroom-bed

![woble-bedroom-bed](boat-p1/woble-bedroom-bed.jpg)

### woble-living-classroom

![woble-living-classroom](boat-p1/woble-living-classroom.jpg)
