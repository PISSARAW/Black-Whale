# P14 — Ambiances des étages et mode photo

## Prendre une photo

En visite libre, ouvrir **Outils de vue** puis **Mode photo**. La visite suspend sa boucle de rendu. Le cadrage part du point de vue courant et ne déplace pas le visiteur. La caméra peut tourner sur elle-même, avancer ou reculer de deux mètres, se décaler de deux mètres et monter ou descendre d’un mètre. Les cloisons visibles limitent ces déplacements. Le mobilier et les personnages ne participent pas au test des cloisons.

Régler le zoom, la rotation, l’inclinaison, le roulis et l’exposition. Pour isoler un sujet, augmenter **Flou** puis régler la distance de mise au point. Le réglage initial garde toute la vue nette. La grille sert au cadrage. **Réinitialiser** rétablit le point de vue initial. **Retour à la visite** ou Échap rend la main au visiteur.

L’aperçu utilise 960 pixels sur son grand côté. **Exporter PNG** recalcule la scène en 1 920 pixels sur ce même côté, au format de la vue lors de l’ouverture. Aucun élément de l’interface ni de la grille ne figure sur la photo. La capture classique et la carte postale restent disponibles.

Le mode photo utilise une caméra distincte et un tampon de profondeur dédié. Il applique sa propre exposition, une courbe de contraste et un vignettage léger. La photo peut donc différer du rendu de marche, notamment pour le halo des lampes et les effets de Nen. La capture conserve les pièces et passants déjà chargés autour du visiteur. Ce mode est réservé à la visite avec les outils touristiques, hors parcours guidé.

## Ambiances

Les teintes sont des choix artistiques. Chaque pièce intérieure et chaque pont intermédiaire hérite de son étage. L’éclairage évolue avec l’heure du bord et les effets de Nen.

| Étage | Lumière                | Air                     |
| ----- | ---------------------- | ----------------------- |
| 1     | Or doux                | Clair, peu de poussière |
| 2     | Blanc perlé            | Brume légère            |
| 3     | Reflets roses et bleus | Densité moyenne         |
| 4     | Bleu industriel        | Plus de poussière       |
| 5     | Vert froid             | Brume plus dense        |

La visite libre module le roulis selon le réglage de mouvement de tête. Le mode de mouvement réduit arrête le roulis et le balancement des panneaux du cinéma. La suite 1014, les coursives des princes et l’entrée du hangar reprennent les cartes de lumière du P2 pour simuler le reflet des plafonniers sur les surfaces horizontales hors tissus.

En qualité haute seulement, le verre reflète davantage la lumière intérieure en vue rasante, les parois encrassées portent des gouttelettes et les halos des lampes s’étirent vers le bas. Les ombres de contact des passants partagent un dessin instancié. Un profil léger garde les réglages de couleur et la photo. Le flou de profondeur de la marche reste désactivé sur les deux profils.

## Vérification manuelle

- Ouvrir `/fr/tour?world=free&space=tier-4-central-passage` en paysage puis en portrait.
- Activer la grille, décaler le point de vue, modifier le flou, exporter et vérifier le rapport d’image et l’absence d’interface.
- Fermer le mode photo, marcher puis changer de pont et vérifier que le cadrage de la visite est rétabli.
- Refaire le trajet avec mouvement réduit, puis comparer les deux qualités dans le passage, dans la suite 1014 et au cinéma.

## Aperçus de la visite locale

![Mode photo sur le pont 4 en qualité haute](boat-p14-photo.png)

[Voir le cadrage portrait en qualité basse](boat-p14-portrait.png)

Ces aperçus proviennent de Chromium avec rendu logiciel et catalogue de secours, sans base de personnages nommés. Les PNG téléchargés pendant ce contrôle mesurent 1 920 × 1 226 en paysage et 1 197 × 1 920 en portrait. Ces essais ne mesurent pas la fluidité sur téléphone physique.
