# Hunter Earth · Relevé P150–P169

## Ce que les relevés permettent de dire

Les six index couvrent les 420 numéros de chapitre sans doublon. Les deux récits de Kurapika restent séparés. Le filtre remonte au moins un indice dans 201 chapitres. Les 219 autres nécessitent une relecture. L’absence de mot-clé ne prouve aucune absence de lieu. Voir la [méthode de collecte](README.md).

Le [registre](places.tsv) compte 185 lieux. Les 11 secteurs supplémentaires de la vue libre ne sont pas des fiches du registre. On distingue 165 entrées ordinaires, 4 liées au hors-série, 3 à l’anime, 2 au film, 3 au récit dérivé et 8 aux jeux. Ce classement ne certifie pas la canonicité des entrées ordinaires.

Les précisions du registre se répartissent entre 124 positions relatives, 35 lieux non situés, 20 zones, 5 repères et 1 lieu mobile. La grille du monde humain exprime un pourcentage du dessin depuis son coin supérieur gauche. Elle ne donne aucune distance réelle. Le point de la zone de Kaito (he-082) passe de (61, 45) à (207, 63) sur ce dessin pour respecter son appartenance à Kakin (he-008). Cette position reste illustrative.

Parmi les 19 entités politiques de la vue libre, 11 possèdent un contour hypothétique. Les 8 autres restent sans tracé. Seul un segment commun de longueur positive entre contours de même niveau crée un voisinage. Une absence de segment ne réfute aucune frontière dans le récit.

## File de vérification des cartes

Aucune des 12 pages n’est identifiée dans [maps.tsv](maps.tsv). Les candidats partagent le chapitre et la catégorie carte ou plan dans la galerie. Pour chaque ligne, contrôler l’édition, la page et la case, puis consigner ce que la légende et les contours permettent réellement de déduire avant toute modification du tracé.

| Chapitre | Sujet                                                     | Fiches candidates                                |
| -------- | --------------------------------------------------------- | ------------------------------------------------ |
| 39       | Examen, Padokia et Kukuru                                 | —                                                |
| 44       | Tour céleste                                              | —                                                |
| 70       | York Shin                                                 | —                                                |
| 134      | Achat de carte à Antokiba, vérifier si le dessin apparaît | —                                                |
| 145      | Masadora, identification du fond à contrôler              | —                                                |
| 187      | Kakin et repères continentaux                             | —                                                |
| 188      | Mitene et NGL                                             | he-083 he-132                                    |
| 338      | Monde humain et extérieur                                 | —                                                |
| 342      | Expéditions et limites                                    | he-109 sector-mobius                             |
| 344      | Rives du lac et ressources                                | he-122                                           |
| 346      | Territoires des six puissances                            | he-003 he-004 he-005 he-006 he-007 he-008 he-009 |
| 359      | Trajet annoncé et coupe du bateau                         | he-120                                           |

## Reproduction

Depuis `apps/web`, lancer `pnpm exec vitest run src/lib/earth/survey`. En cas de changement du registre, comparer les résultats au relevé avant de modifier les attentes. Les contrôles de position parcourent chaque limite de lecture et la vue libre. Ils établissent la cohérence interne de la carte.
