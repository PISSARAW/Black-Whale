# Black Whale · Audit P0 de la visite 3D

15 décembre 2026 · base main `0f7522c` · périmètre `/tour`

## État du bateau

Le moteur assemble 48 plans, dont 11 niveaux de pont et 37 intérieurs. Les 511 ouvertures horizontales sont calculées par le moteur. Les 55 liens entre plans relèvent d'un autre décompte. La suite 1014 est incluse dans le pont 1.

| Pont        | Plans | Espaces | Ouvertures | Structures | Espaces issus de cases | Cadrages | Espaces cadrés |
| ----------- | ----: | ------: | ---------: | ---------: | ---------------------: | -------: | -------------: |
| 1           |    24 |     247 |        260 |        942 |                    139 |      259 |            146 |
| 2           |     3 |      25 |         35 |         96 |                     10 |       17 |             13 |
| 3           |    11 |      79 |         95 |        293 |                     12 |       23 |             16 |
| 4           |     5 |      42 |         59 |         39 |                      6 |       11 |              5 |
| 5           |     5 |      41 |         62 |        158 |                     10 |       12 |              7 |
| Total       |    48 |     434 |        511 |      1 528 |                    177 |      322 |            187 |
| Détail 1014 |     1 |       8 |          7 |         27 |                      5 |       14 |              8 |

Mesure reproductible depuis `apps/web` avec `SHIP_AUDIT=1 pnpm exec vitest run src/lib/tour/shipCoverage.test.ts`. Le test utilise `theShip()`, rattache les intérieurs à leur pont via `deckOf` et compte la position principale de chaque vue de `MANGA_VIEWS`. Les pièces permettant de déclencher la même vue ne sont pas recomptées.

Les 1 384 structures du JSON évoluent après les transformations des appartements et du cinéma. Le rapport `data/ship/ROOM_APPEARANCE_AUDIT.md` filtre en outre les espaces sans locationId. Ses 429 espaces et 1 343 structures catalogués ont donc un autre périmètre. Une structure du plan peut produire plusieurs objets graphiques. Le nombre de structures ne mesure ni la qualité visuelle ni le coût de rendu.

## Fidélité et circulation

- Le validateur de plan renvoie zéro anomalie. Les tests de navigation vérifient le confinement du visiteur depuis les points de départ. Le contrôle des meubles vérifie sur une grille de 40 cm que les accès restent reliés. Une caméra au ras des portes et les détails visuels en saillie demandent encore une inspection en mouvement.
- Dans la suite 1014, salon, cuisine, salle à manger, chambre et salle de bains portent la provenance panel. Entrée, pièce du personnel et WC du personnel sont des reconstructions cartographiques. Conserver cette distinction jusque dans les légendes. Une case ne valide pas toutes les dimensions ou les couleurs.
- Le pont 4 ne comporte que cinq espaces avec cadrage principal sur 42. Pour comparer les futures versions, compléter en priorité les points de contrôle des circulations et des seuils. Ne pas meubler arbitrairement les espaces peu documentés.

## Rendu et protocole

Chromium local, WebGL via SwiftShader, fenêtre de 920 × 540 pixels, exposition par défaut, profil low. Charger `/tour?frames&mangaView=woble-living-display`, remplacer le dernier identifiant pour les autres vues. Le compteur `#tour-frame-budget` agrège les passes de rendu de chaque image. Les mesures de géométrie incluent donc les passes et les objets voisins effectivement dessinés. Les captures sont des observations ponctuelles, pas des maxima.

L'absence de DATABASE_URL déclenche le repli de `routes/tour/+page.server.ts` sur une distribution vide et NO_HOUR. Les personnages dynamiques, les variations horaires et le coût en production restent à vérifier. Les temps du rendu logiciel ne permettent aucune conclusion sur la fluidité sur téléphone ou ordinateur.

Les budgets existants de `frameBudget.ts` sont de 180 000 triangles, 600 appels et 22 ms en low, contre 240 000 triangles, 800 appels et 16,7 ms en high. Le profil léger limite la visibilité à une porte de distance, contre deux en high. L'occlusion ambiante est réservée au profil high. Les reflets écran, le flou de mouvement, la profondeur de champ et l'anticrénelage temporel sont désactivés dans les deux profils. Garder les protections documentées dans `quality.ts` pendant les changements d'architecture.

| Pont | Cadrage                       | Triangles | Appels |
| ---- | ----------------------------- | --------: | -----: |
| 1    | woble-living-display          |   197 777 |     33 |
| 1    | woble-living-phone-wall       |   134 121 |     34 |
| 1    | princely-corridor-perspective |   109 121 |    487 |
| 2    | royal-liner-prince-view       |    49 143 |     26 |
| 3    | cineplex-concession-popcorn   |    13 329 |     22 |
| 4    | xi-yu-office-aerial-plan      |     2 805 |     23 |
| 5    | tier-5-hangar-entrance-gate   |   223 889 |     83 |

## Priorités pour le P1

1. **Salon 1014 et entrée du hangar.** Le salon dépasse la cible de 17 777 triangles (+9,9 %), le hangar de 43 889 (+24,4 %). Sur trois relevés supplémentaires du salon, la charge reste à 197 777. Isoler les contributions des pièces voisines, des détails et des passes avant de simplifier les maillages. Comparer à caméra identique et conserver les silhouettes des sculptures, encadrements et éléments de la grille.
2. **Coursive des princes.** Les 487 appels atteignent 81 % du plafond léger. Examiner le regroupement des éléments répétitifs en conservant l'animation indépendante des portes. Vérifier la lisibilité des numéros à distance, les seuils dans les deux sens et la continuité du plafond. Le contraste du mur droit uniforme avec les portes cernées d'or renforce l'aspect répétitif.
3. **Lecture des volumes.** Dans le salon, les panneaux et les lignes du sol se lisent immédiatement. Le verre du meuble paraît opaque, les sculptures se distinguent peu de leur socle et les pieds des meubles manquent d'ombres de contact. Au hangar, la grille se détache peu du fond. Tester un éclairage local et des ombres de contact légères avant d'augmenter le détail géométrique. Contrôler aussi les aplats au comptoir du cinéma et la lisibilité du bureau Xi-Yu.
4. **Premier écran.** À 920 × 540, la scène commence vers y = 289. Il reste 251 pixels de hauteur avant défilement. Rendre le mode immersion plus visible et vérifier après entrée que les indications ne masquent ni le seuil ni le point visé. Le bandeau de télémétrie est propre au protocole.

## Conditions proposées pour valider le P1

- Rejouer les 14 vues de la suite et les cinq témoins hors suite à cadrage identique. Comparer les images avant et après, en particulier au niveau des portes, du mobilier et du sol.
- Rester sous les plafonds de triangles et d'appels définis dans le projet. Tester les deux profils sur matériel réel avec et sans personnages, après échauffement, sur trois parcours de 30 secondes. Relever la médiane et le 95e centile des temps par image, puis les changements de mémoire après trois allers-retours.
- Maintenir les tests de plan, navigation, meubles, portes et escaliers. Tester au clavier et au tactile le trajet coursive → entrée → salon → chambre → retour. Vérifier l'absence de saut de caméra, d'obstacle invisible et d'apparition tardive d'une pièce au seuil.
- Conserver les sources et les proportions attestées. Documenter toute reconstitution métrique et tout choix de palette.

## Vérification

Les 2 684 tests existants de `src/lib/tour` ont réussi dans 239 fichiers. Le contrôle de couverture supplémentaire a réussi séparément, ainsi que son lint. Le P0 n'a modifié aucun fichier de rendu ou de données du navire.

## Captures locales

Les vues du pont 1 montrent la scène entière. Les quatre autres montrent la partie visible avant défilement.

### cineplex-concession-popcorn

![cineplex-concession-popcorn](boat-p0/cineplex-concession-popcorn.jpg)

### princely-corridor-perspective

![full-princely-corridor-perspective](boat-p0/full-princely-corridor-perspective.jpg)

### woble-living-display

![full-woble-living-display](boat-p0/full-woble-living-display.jpg)

### woble-living-phone-wall

![full-woble-living-phone-wall](boat-p0/full-woble-living-phone-wall.jpg)

### royal-liner-prince-view

![royal-liner-prince-view](boat-p0/royal-liner-prince-view.jpg)

### tier-5-hangar-entrance-gate

![tier-5-hangar-entrance-gate](boat-p0/tier-5-hangar-entrance-gate.jpg)

### xi-yu-office-aerial-plan

![xi-yu-office-aerial-plan](boat-p0/xi-yu-office-aerial-plan.jpg)
