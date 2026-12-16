# P16 — Rythmes de la journée en Vie libre

## Observer les passagers

Ouvrir [le passage central du pont 4](https://exploreblackwhale.com/fr/tour?world=free&space=tier-4-central-passage). Dans **Options**, choisir **Soir**. Rester quelques secondes près d’un duo. Les deux personnes ralentissent, s’arrêtent, se tournent l’une vers l’autre puis reprennent leur marche. Un geste du bras et un mouvement de tête marquent les tours de parole. Les échanges sont muets.

Les figurants des coursives éligibles des ponts 3, 4 et 5 suivent la même heure que la lumière. Une heure choisie dans les options remplace celle de l’événement. En l’absence d’heure établie, le rendu reprend la référence de 13 h. Cette référence ne modifie pas la chronologie du récit.

| Heure du bord  | Activité des duos                    | Part des groupes éligibles | Allure relative |
| -------------- | ------------------------------------ | -------------------------- | --------------- |
| 6 h à 11 h 30  | Salutations à l’arrêt                | 86 %                       | 1,08            |
| 11 h 30 à 14 h | Attente, regard vers le poignet      | 100 %                      | 1               |
| 14 h à 18 h    | Échanges gestuels                    | 90 %                       | 0,94            |
| 18 h à 22 h    | Promenade et échanges plus lents     | 100 %                      | 0,83            |
| 22 h à 6 h     | Passage discret, pauses silencieuses | 32 %                       | 0,76            |

Les pourcentages sont des seuils de sélection déterministe appliqués aux groupes. Le nombre visible dépend aussi de la distance, des pièces ouvertes, des autres acteurs et des plafonds de 12 ou 22 passants. Changer d’heure peut faire apparaître ou disparaître des groupes. Les passants communs aux deux horaires conservent leur position.

## Limites de la simulation

Les routines sont une interprétation de la vie à bord. Elles n’ajoutent aucun fait au World Model et ne déplacent aucun personnage nommé. Chaque groupe suit son circuit dans une coursive. Les passagers ne traversent pas les portes et ne conservent aucune mémoire après fermeture de la visite.

Les décalages de départ varient entre groupes. Un cycle de vingt secondes de simulation inclut une pause de 3,2 secondes. Le temps de déplacement détermine aussi le pas sonore. Un échange exige deux passants affichés dans la même pièce, à trois mètres maximum, sans cloison entre eux. Le passage du visiteur entre les deux personnes ou la pression du Nen à proximité interrompt l’échange. Le mode de mouvement réduit fige la marche et désactive les gestes.

## Contrôle

Sur un canevas portant `data-observe-tour-camera`, l’événement `tour-camera-frame` indique la plage horaire dans `crowdRoutine`, le nombre de passants affichés dans `crowdCount` et le nombre de duos en interaction dans `crowdPairs`. En position de nuit ou en mouvement réduit, ce dernier reste nul.

### Même passage du pont 4, à deux heures différentes

| Soir                                               | Nuit                                           |
| -------------------------------------------------- | ---------------------------------------------- |
| ![Passage central en soirée](boat-p16-evening.png) | ![Passage central de nuit](boat-p16-night.png) |

Sur ce parcours dans Chromium en qualité légère, la caméra a compté 12 passants et jusqu’à 2 duos en soirée, puis 6 passants et aucun échange de nuit. Les échanges ont repris le matin. Ces deux prises de vue utilisent le catalogue de secours, sans les personnages nommés de la base. Les compteurs varient avec la position et le temps de visite.
