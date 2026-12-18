# Black Whale · P4 · Déplacements et caméra

Le champ de vision reste stable à la marche. Au-delà de la vitesse de marche choisie, il s’ouvre progressivement de quatre degrés au maximum. Le mouvement latéral incline la caméra de 0,69° au plus en plus du pas, autour de l’axe de visée. Le point visé reste au centre. Les deux effets s’appuient sur le déplacement après collision. Une touche maintenue face à un mur ne suffit donc plus à entretenir un sprint.

Le réglage de mouvement de tête module le pas, la respiration et l’inclinaison. À zéro, le champ de vision peut encore s’ouvrir en courant. La préférence système de réduction des mouvements coupe aussi cet effet. Un saut par le plan réinitialise la vitesse et les effets de caméra.

## Relevé dans la coursive des princes

Dans Chromium, ouvrir `/tour?frames&mangaView=princely-corridor-perspective` avec le profil léger et un champ de 72°. Activer `data-observe-tour-camera` sur le canevas de la scène et écouter `tour-camera-frame`. Le détail de chaque événement expose désormais `fov` en degrés, en plus de la position. Avancer avec Maj et la touche de marche avant, puis relâcher les deux.

| Phase                               | Distance depuis le départ | Champ vertical |
| ----------------------------------- | ------------------------: | -------------: |
| Départ                              |                       0 m |            72° |
| Accélération                        |                    0,18 m |            72° |
| Accélération                        |                    1,62 m |         73,63° |
| Sprint                              |                   14,20 m |         76,00° |
| Freinage                            |                   15,37 m |         74,75° |
| Première image à la position finale |                   15,70 m |         72,83° |
| Après stabilisation                 |                   15,70 m |            72° |

Les valeurs sont arrondies. La distance dépend de la durée de pression. Le rendu logiciel SwiftShader à 920 × 540 sans base de personnages a affiché environ 2,5 images par seconde. Ce relevé vérifie la trajectoire et le retour du champ de vision. La fluidité sur GPU physique et téléphone reste à mesurer.

## Contrôles automatisés

À 20, 30, 60 et 144 Hz simulés, le test intègre une seconde de marche depuis le repos, puis une seconde de freinage et d’arrêt. Il compare la distance à la solution analytique et vérifie aussi la réponse de la caméra à une marche d’escalier et à un sprint. Les autres cas couvrent le changement d’allure, un obstacle, les pas de côté, la désactivation des effets, le changement de champ de vision et une image de durée nulle.
