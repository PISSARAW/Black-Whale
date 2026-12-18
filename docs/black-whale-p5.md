# Black Whale · P5 · Portes et passage entre ponts

## Ascenseur virtuel

Ouvrir `/fr/tour?world=free&route=lift&space=tier-4-central-passage` pour commencer trois mètres devant le palier du pont 4. Appuyer sur **J** ou sur le bouton de destination. La même commande annule le trajet avant l’arrivée, y compris pendant le chargement du pont. La touche **E** et la marche dans l’escalier restent disponibles en dehors du trajet.

Le chapitre 380 identifie le passage central reliant les ponts 4 et 5. La position du palier est reconstituée. L’ascenseur virtuel est une transition visuelle facultative avec deux panneaux coulissants et un indicateur. Aucune cabine visitable ni nouvelle liaison n’est ajoutée au plan. Aucun ascenseur n’est déclaré dans le plan actuel. Le passage technique, la cloison et les passerelles gardent leurs propres règles.

Le déplacement à pied est suspendu pendant le trajet. Le chargement du pont utilise le mécanisme de l’escalier. Le trajet est annulé si la liaison devient indisponible. La réduction des mouvements supprime le délai et l’animation des panneaux, tout en attendant que le pont soit prêt.

| Départ au clavier            | Descente                                                 |
| ---------------------------- | -------------------------------------------------------- |
| ![Pont 4](boat-p5/start.jpg) | ![Indicateur et commande d’annulation](boat-p5/ride.jpg) |

| Arrivée au pont 5              | Retour par le bouton                  |
| ------------------------------ | ------------------------------------- |
| ![Pont 5](boat-p5/arrived.jpg) | ![Retour au pont 4](boat-p5/back.jpg) |

## Portes

Face à une porte à moins de 4,5 m, **J** ou le bouton permet de maintenir les battants ouverts. La commande cible la porte visible la plus proche qui donne sur la pièce actuelle, à hauteur du regard. Relâcher rétablit la détection automatique. Le maintien cesse aussi lorsque la porte détecte un éloignement au-delà de 5 m.

Les battants s’ouvrent progressivement et libèrent complètement le centre du seuil à 80 cm, même pendant un sprint. Le mouvement reste visuel. Les collisions, les passages condamnés et les limites des pièces restent ceux du plan.

## Vérification

Captures locales dans Chromium avec SwiftShader en 920 × 540, sans base de personnages. Le parcours au clavier puis à la souris a été vérifié avec la position de la caméra dans le passage central, le couloir principal du pont 5 puis le passage central. Les libellés sont disponibles en français, en anglais et en arabe.

Dans la suite 1014, ouvrir `/fr/tour?mangaView=woble-living-phone-wall`, tourner de 60° vers la droite puis actionner deux fois la commande en laissant les battants se stabiliser. La caméra reste au même endroit pendant les trois captures.

| Avant                       | Maintien                     | Après relâchement                 |
| --------------------------- | ---------------------------- | --------------------------------- |
| ![Fermée](boat-p5/door.jpg) | ![Ouverte](boat-p5/held.jpg) | ![Refermée](boat-p5/released.jpg) |
