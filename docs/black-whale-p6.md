# Black Whale · P6 · Foules dynamiques

## Où les voir

Ouvrir `/fr/tour?world=free&route=lift&space=tier-4-central-passage` et regarder les deux côtés du couloir. Avec **J**, descendre au pont 5, puis tourner à gauche vers le réfectoire. Les figurants du P6 s’ajoutent aux deux routines déjà présentes sur ce parcours. Pour retrouver le même palier en visite canonique, retirer `world=free`.

| Visite canonique                                               | Vie libre                                                |
| -------------------------------------------------------------- | -------------------------------------------------------- |
| ![Passage central sans figurants](boat-p6/low-canon-start.jpg) | ![Passage central en vie libre](boat-p6/low-4-start.jpg) |

## Comportement

Les passagers suivent les côtés des coursives rectangulaires dégagées aux ponts 3, 4 et 5. Les duos s’écartent sur les grandes lignes droites et se rapprochent des murs avant les virages. Les tailles, les vêtements, les coiffures et les sacs varient. L’animation des bras et des jambes suit la distance de marche. Les passagers se décalent au voisinage du visiteur. La préférence système de réduction des mouvements fige la marche.

Ces figurants sont décoratifs. Ils ne modifient ni les collisions ni les personnages recensés par chapitre. Ils ne sont pas des cibles Nen. Les pièces fermées, vidées, isolées ou hors visibilité ne les affichent pas. Les parcours restent dans leur coursive et ne franchissent pas les portes. Les figurants trop proches d’un acteur visible sont masqués. Il ne s’agit pas d’une simulation de contacts physiques.

Les cadrages manga, la visite canonique, la simulation alternative et les appartements royaux restent hors périmètre.

## Rendu

Deux maillages instanciés partagent un matériau. La scène retient les passagers les plus proches dans un rayon de 38 m, avec un plafond de 12 en léger et 22 en élevé. Le compteur `crowdCount` de `tour-camera-frame` indique combien de figurants sont envoyés au rendu, y compris ceux derrière la caméra.

## Vérification visuelle

Captures locales sous Chromium avec SwiftShader. Les deux séries du pont 4 conservent une caméra fixe pour montrer les déplacements. Les mesures portent sur toute la scène à chaque instant. Sans `DATABASE_URL`, les personnages issus de la base ne sont pas chargés. Ces mesures ne permettent pas de conclure sur la fluidité sur téléphone.

| Capture                                         | Qualité | Figurants P6 | Triangles | Appels de rendu |
| ----------------------------------------------- | ------- | -----------: | --------: | --------------: |
| [Pont 3](boat-p6/low-3-start.jpg)               | Légère  |           12 |    60 177 |              80 |
| [Pont 4 canonique](boat-p6/low-canon-start.jpg) | Légère  |            0 |    44 753 |              68 |
| [Pont 4 au départ](boat-p6/low-4-start.jpg)     | Légère  |           12 |    56 205 |              70 |
| [Pont 4 ensuite](boat-p6/low-4-later.jpg)       | Légère  |           12 |    56 289 |              70 |
| [Pont 4 au départ](boat-p6/high-4-start.jpg)    | Élevée  |           22 |   143 997 |             142 |
| [Pont 4 ensuite](boat-p6/high-4-later.jpg)      | Élevée  |           22 |   143 969 |             142 |
| [Pont 5](boat-p6/low-5-start.jpg)               | Légère  |           12 |    95 079 |              76 |
