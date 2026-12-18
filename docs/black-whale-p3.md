# Black Whale · P3 · Mobilier de la suite 1014

Les six chaises à dossier haut reprennent les positions et les orientations du plan. Sur la table, les plateaux se font face. Les tasses ont une anse, un rebord et une surface de boisson en retrait. Les pieds tournés et les finitions en laiton se retrouvent dans le salon. Les formes et les couleurs sont des choix de reconstitution.

Le téléphone mural reçoit un combiné courbe, un clavier, une grille et un cordon. Dans la cuisine, les façades vitrées des placards hauts partagent un seul objet transparent. Les bouteilles ont un col et une étiquette. Dans la chambre, une couture souligne le volume de chaque oreiller. Le plan et les collisions restent inchangés.

## Comparaison avec le [P2](black-whale-p2.md)

Mesures en profil léger sur les mêmes cadrages. Les triangles et les appels concernent toute la scène affichée.

| Lieu             | P2                                          | P3                                          |       Triangles |  Appels |
| ---------------- | ------------------------------------------- | ------------------------------------------- | --------------: | ------: |
| Salle à manger   | ![P2](boat-p2/low-woble-dining-guards.jpg)  | ![P3](boat-p3/low-woble-dining-guards.jpg)  | 73 397 → 85 721 | 46 → 48 |
| Vitrine du salon | ![P2](boat-p2/low-woble-living-display.jpg) | ![P3](boat-p3/low-woble-living-display.jpg) | 65 613 → 76 641 | 38 → 38 |
| Chambre          | ![P2](boat-p2/low-woble-bedroom-bed.jpg)    | ![P3](boat-p3/low-woble-bedroom-bed.jpg)    | 64 963 → 67 331 | 20 → 20 |

## Relevés

Ouvrir `/tour?frames&mangaView=woble-dining-guards` et choisir le profil dans les options. Pour les autres vues, remplacer la valeur de `mangaView` par le nom de la capture sans le préfixe de qualité ni l’extension.

| Vue                                                               | Profil | Triangles | Appels |
| ----------------------------------------------------------------- | ------ | --------: | -----: |
| [Salle à manger](boat-p3/low-woble-dining-guards.jpg)             | low    |    85 721 |     48 |
| [Plateaux](boat-p3/low-woble-dining-trays.jpg)                    | low    |    76 169 |     43 |
| [Vitrine du salon](boat-p3/low-woble-living-display.jpg)          | low    |    76 641 |     38 |
| [Téléphone mural](boat-p3/low-woble-living-phone-wall.jpg)        | low    |    44 497 |     37 |
| [Chambre](boat-p3/low-woble-bedroom-bed.jpg)                      | low    |    67 331 |     20 |
| [Cuisine](boat-p3/low-woble-kitchen-counter.jpg)                  | low    |    43 533 |     27 |
| [Vitrage des placards](boat-p3/low-woble-kitchen-glazing.jpg)     | low    |    39 345 |     22 |
| [Vue aérienne](boat-p3/low-prince-apartment-1014-aerial-plan.jpg) | low    |   134 551 |     95 |
| [Salle à manger](boat-p3/high-woble-dining-guards.jpg)            | high   |   121 981 |     86 |

Les neuf vues restent sous les plafonds de 180 000 triangles et 600 appels en léger, 240 000 et 800 en élevé. Les mesures proviennent de Chromium avec SwiftShader dans une fenêtre de 920 × 540, sans base de personnages ni heure de voyage. La fluidité sur téléphone reste à mesurer.

## Tests

Trois tests vérifient que les six chaises touchent le sol et restent dans leur emprise, que le vitrage disparaît avec les placards et que le rebord des six tasses dépasse le liquide des deux côtés de la table.
