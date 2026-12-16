# P16.1 à P16.9 – Les espaces de la visite libre

## Couverture

Le [relevé par espace](boat-room-survey.csv) inclut les accès, les zones de circulation et les volumes volontairement vides. Les 48 plans des cinq ponts représentent 434 espaces distincts. Le point de départ est le commit 89cab16.

| Élément observé dans la géométrie de la visite                      | Avant | Après |
| ------------------------------------------------------------------- | ----: | ----: |
| Espace avec décor modélisé                                          |   350 |   434 |
| Espace avec carte de lumière sur le décor                           |    29 |   434 |
| Espace avec au moins une surface de décor documentée et inspectable |    68 |   152 |
| Espace avec volet d’aération mobile                                 |     0 |    16 |

Le score technique accorde 20 points pour chacun des cinq critères suivants. Un décor contient au moins un maillage, une carte de lumière est attachée, une surface porte une fiche, un angle manga est disponible, un objet structurel est inscrit au plan. La provenance du lieu est indépendante de celle de son habillage. Une pièce vide peut être fidèle à sa source et obtenir 40 points. Les 58 espaces à 40 points méritent un examen documentaire avant de décider de les meubler.

## Ce qui change

- P16.1 – Le relevé recense les pièces, leur plan et la provenance du lieu. Son ordre correspond à la planche de contrôle, de gauche à droite par rangées de 14.
- P16.2 – Dans les 84 espaces sans décor, les finitions suivent les murs en évitant les embrasures. Les zones vides gardent une simple plinthe. Les ajouts sont identifiés comme des reconstitutions.
- P16.3 et P16.4 – Le grain, les reflets rasants et les contacts avec les objets utilisent la disposition des lampes et le mobilier du plan. Les 29 traitements spécialisés conservent leurs effets. Les 405 autres espaces partagent une méthode plus légère avec une carte plafonnée à 64 × 64 pixels.
- P16.5 – La hauteur, la superficie et l’absorption modulent le fond sonore. La colonne airHz indique la fréquence de coupure du filtre, volet ouvert.
- P16.6 – Six gestes au repos dépendent du lieu et de la présence effective de PNJ éligibles. La colonne activity indique un comportement possible. Les positions et les effectifs du World Model restent inchangés.
- P16.7 – Dans Outils de vue, activer la lampe puis viser une paroi. Dans les 16 cabines du bloc des passagers du pont 4, fermer le volet réduit le niveau de ventilation à 23 % et modifie aussi ce qui traverse la porte. L’état reste local à la visite. La réduction des animations supprime les transitions.
- P16.8 et P16.9 – Deux profils de qualité sont contrôlés par espace. Les 434 cartes représentent ensemble 6 106 876 octets de données brutes sur tous les plans. Le chargement et la libération suivent chaque plan.

## Reproduire le contrôle

Avec les dépendances installées et Chromium disponible pour Playwright, lancer Vite dans apps/web puis la commande suivante à la racine du dépôt.

```sh
TOUR_URL=http://127.0.0.1:3100 node scripts/tour-room-survey.mjs /tmp/rooms.csv /tmp/rooms.png
```

CHROMIUM_PATH permet de choisir le binaire. Le contrôle utilise WebGL sous Chromium avec SwiftShader, un éclairage ambiant fixe et une caméra au point d’arrivée. Chaque pièce est isolée de ses voisines et rendue en 160 × 96 pixels sans personnages. Les ouvertures peuvent donc laisser voir le fond noir. La planche montre la qualité haute.

Les colonnes Range mesurent l’écart entre les sommes RVB extrêmes. Une image uniforme déclenche un deuxième angle, puis un échec si elle reste uniforme. Les colonnes Calls comptent les appels de dessin dans cette vue isolée. Elles ne mesurent ni le débit en jeu ni les performances sur téléphone. Les valeurs pixel par pixel peuvent varier selon le pilote. Ces contrôles détectent des omissions techniques. La fidélité artistique et les transitions entre pièces demandent toujours une visite.
