# P9 · Sons de proximité en Vie libre

[Écouter la démonstration stéréo de 10 secondes](boat-p9-stereo.mp3)

Au casque, un marcheur traverse le champ de gauche à droite. À 4,1 s deux pas sont étouffés par un obstacle. À 5 s la porte s’ouvre, deux pas retrouvent leur netteté et la porte se referme. Le départ de l’ascenseur commence à 7,24 s et son arrivée retentit à 8,94 s.

Cet extrait assemble les sons produits par le moteur Web Audio avec un gain de présentation de 14 dB. Il isole les effets directs, sans ambiance ni réverbération. Le navigateur synthétise chaque effet pendant la visite et ne charge jamais le MP3.

## Parcours de contrôle

Ouvrir `/fr/tour?world=free&route=lift&space=tier-4-central-passage`. Activer le son de la visite et se retourner à proximité des passagers. Prendre l’ascenseur avec J puis se diriger vers le réfectoire. Vérifier la différence entre marche et arrêt, le mouvement des portes et la coupure du son. Les déplacements instantanés en mouvement réduit peuvent sauter le bruit de départ. Le carillon accompagne l’ouverture à destination.

- Les quatre marcheurs les plus proches dans la même pièce, à dix mètres maximum, peuvent produire un pas. Le moteur espace les impacts de 105 ms au minimum. Un saut de plusieurs appuis ne déclenche aucun rattrapage.
- Les pas suivent la phase des jambes des figurants ou la foulée du personnage. Le matériau vient de la pièce. Une cloison détectée par le calcul de visibilité du P8 réduit le gain et filtre les aigus à 520 Hz. Les autres pièces conservent leur ambiance générale.
- La direction est calculée au début de chaque son court. Les portes adjacentes sont audibles à six mètres au maximum. Le départ et le carillon se situent dans la cabine.
- Les effets utilisent les sorties directe et réverbérée de la visite. La coupure, le mode silencieux lié au Nen et le filtrage de l’ouïe restent communs à toute la marche.

## Mesures

Chromium, OfflineAudioContext stéréo à 48 kHz, bruit reproductible, même appui sur une seconde. Valeurs efficaces du signal direct avant le mixage général. Les positions horizontales sont relatives au visiteur, avec le pas à 1,6 m sous les oreilles et 0,8 m devant elles avant rotation.

| Essai                          |   Gauche |   Droite |
| ------------------------------ | -------: | -------: |
| Acier, 2 m à gauche            | 0,002112 | 0,001661 |
| Acier, 2 m à droite            | 0,001659 | 0,002110 |
| Même source après un demi-tour | 0,001910 | 0,001234 |
| Acier, 8 m à droite            | 0,000465 | 0,000781 |
| Acier, 2 m à droite, obstacle  | 0,000422 | 0,000507 |
| Moquette, 2 m à droite         | 0,000420 | 0,000523 |

Le canal dominant s’inverse au demi-tour. Le niveau du canal droit baisse d’environ 12,4 dB derrière l’obstacle. Ces mesures ne couvrent pas les différences entre casques ni les performances sur mobile.
