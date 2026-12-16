# Black Whale · P2 · Matériaux, textures et lumière

## Périmètre

La suite 1014, les coursives des princes et l’entrée du hangar du pont 5 servent de scènes pilotes. Le P2 conserve le plan de circulation, les collisions et les sources du [P1](black-whale-p1.md). Les teintes et les finitions sont des interprétations des décors.

Le moteur calcule une carte par pièce à sa construction. Ses trois canaux enregistrent les zones éclairées par les plafonniers, la proximité des appliques et l’ombre du mobilier au sol. La carte ne dépasse pas 256 × 256 pixels, soit 256 Kio en RGBA8. Les matériaux du décor et le sol de la suite la partagent. La libération du premier matériau propriétaire libère aussi la carte.

Un grain procédural varie avec l’orientation et la teinte des surfaces. Les fibres sont atténuées à distance. Le linge de lit est identifié par la teinte normalisée du tissu de la chambre. Ce choix évite de découper le mobilier en matériaux séparés. Une future surface de la même teinte dans cette chambre recevra le même traitement. Le hall de fret reçoit une lumière plus froide que les appartements. Dans les coursives, le revêtement suit les segments du mur et les appliques. Les ombres sous le mobilier sont des approximations calculées à partir de son emprise. Elles ne simulent pas les ombres mobiles des personnages.

## Relevés

Fenêtre de 920 × 540 dans Chromium avec SwiftShader. Charger `/tour?frames&mangaView=woble-living-display`, choisir le profil dans les options, puis remplacer le nom de la vue pour reproduire les autres relevés. Les captures masquent les indications de visite pour faciliter la comparaison. Les compteurs portent sur l’image complète. Les cibles sont de 180 000 triangles et 600 appels en léger et 240 000 triangles et 800 appels en élevé.

| Lieu                                                                   | Profil | Triangles | Appels |
| ---------------------------------------------------------------------- | ------ | --------: | -----: |
| [Salon 1014](boat-p2/low-woble-living-display.jpg)                     | low    |    65 613 |     38 |
| [Coursive des princes](boat-p2/low-princely-corridor-perspective.jpg)  | low    |   159 869 |    487 |
| [Entrée du hangar](boat-p2/low-tier-5-hangar-entrance-gate.jpg)        | low    |   175 137 |     83 |
| [Salon 1014](boat-p2/high-woble-living-display.jpg)                    | high   |    65 629 |     55 |
| [Coursive des princes](boat-p2/high-princely-corridor-perspective.jpg) | high   |   159 885 |    504 |
| [Entrée du hangar](boat-p2/high-tier-5-hangar-entrance-gate.jpg)       | high   |   175 153 |    100 |
| [Salle à manger](boat-p2/low-woble-dining-guards.jpg)                  | low    |    73 397 |     46 |
| [Chambre](boat-p2/low-woble-bedroom-bed.jpg)                           | low    |    64 963 |     20 |
| [Chambre](boat-p2/high-woble-bedroom-bed.jpg)                          | high   |    64 979 |     37 |

Le rendu logiciel et l’absence de base de personnages empêchent de conclure sur la fluidité en production. La visite locale utilise le mode de repli sans heure de voyage. Le coût des calculs par pixel et la mémoire des textures restent à vérifier sur téléphone et GPU physique.

## Contrôles

Les 2 692 tests de la visite passent dans 242 fichiers, dont cinq nouveaux contrôles sur les cartes, le mode de révélation et la libération des ressources. ESLint, Prettier et TypeScript ont été exécutés sur les six fichiers TypeScript modifiés.

## Comparaisons en profil léger

### Salon 1014

| P1                                      | P2                                          |
| --------------------------------------- | ------------------------------------------- |
| ![P1](boat-p1/woble-living-display.jpg) | ![P2](boat-p2/low-woble-living-display.jpg) |

### Coursive des princes

| P1                                               | P2                                                   |
| ------------------------------------------------ | ---------------------------------------------------- |
| ![P1](boat-p1/princely-corridor-perspective.jpg) | ![P2](boat-p2/low-princely-corridor-perspective.jpg) |

### Entrée du hangar

| P1                                             | P2                                                 |
| ---------------------------------------------- | -------------------------------------------------- |
| ![P1](boat-p1/tier-5-hangar-entrance-gate.jpg) | ![P2](boat-p2/low-tier-5-hangar-entrance-gate.jpg) |

### Salle à manger

| P1                                     | P2                                         |
| -------------------------------------- | ------------------------------------------ |
| ![P1](boat-p1/woble-dining-guards.jpg) | ![P2](boat-p2/low-woble-dining-guards.jpg) |

### Chambre

| P1                                   | P2                                       |
| ------------------------------------ | ---------------------------------------- |
| ![P1](boat-p1/woble-bedroom-bed.jpg) | ![P2](boat-p2/low-woble-bedroom-bed.jpg) |
