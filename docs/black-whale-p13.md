# P13 — Chargement progressif de la visite

## Ce qui change

La visite construit au plus une nouvelle variante de passant par image, en commençant par les personnes les plus proches. Les passants qui partagent cette variante apparaissent ensemble. Seuls les corps déjà affichés alimentent les sons de pas et les échos de En. Les poses immobiles et distantes sont réutilisées. Au-delà de 9 mètres, la pose de marche évolue par pas de 0,2 radian minimum. Le déplacement reste continu.

À moins de 7 mètres d’un escalier ordinaire dans la pièce courante, la visite prépare le palier le plus proche par tranches de travail. Elle abandonne la préparation si la destination change. Les accès du restaurant et du casino conservent leurs parcours spécifiques.

Les ponts normaux, révélés et modifiés partagent un cache de 4 vues en qualité basse et 7 sinon. Ce sont des objectifs de rétention, pas des limites en octets. Les caméras, portails et préparations en cours gardent leurs vues. La visite libère au plus une vue inutilisée par image, en commençant par la moins récemment consultée. Revenir sur un pont évincé peut demander une reconstruction.

## Mesures locales

Médianes de trois exécutions par version, en millisecondes. P12 correspond à a5a1fc4. Chaque processus Vitest exécute la qualité basse puis haute. La seconde bénéficie donc d’un moteur déjà chaud. La charge de la machine varie entre les essais.

| Qualité | Première mise à jour P12 → P13 | 95e centile après démarrage P12 → P13 | Passants à la 8e image |
| ------- | ------------------------------ | ------------------------------------- | ---------------------- |
| Basse   | 313,37 → 89,74                 | 0,79 → 0,55                           | 12                     |
| Haute   | 65,04 → 6,11                   | 0,96 → 0,67                           | 22                     |

Mesurer avec performance.now() autour de chaque appel à CrowdView.update sur le pont 4, toutes les pièces visibles, visiteur fixe en [-39, -17.5], monde vide, marche active, aucun acteur nommé, sans son. Simuler 400 images au pas de 1/60 s et exclure les 40 premières du calcul du centile. La foule complète arrive en huit images dans ce scénario. La première mise à jour en qualité basse reste assez longue pour provoquer une saccade.

Ces mesures isolent le calcul de la foule. Elles ne mesurent ni le rendu GPU, ni la mémoire réelle, ni les images par seconde sur téléphone.

## Vérification dans Chromium

En qualité basse sur `/fr/tour?world=free&space=tier-4-central-passage`, observer le compteur de passants de la caméra. Dans la visite avec le catalogue de secours, il atteint 12. Passer par les ponts 5, 3, 2 et 1, puis revenir au 4. Ce trajet dépasse les quatre vues retenues en qualité basse. Vérifier la reprise du rendu à chaque changement. Le test local utilise le rendu logiciel de Chromium, sans base de personnages nommés.
