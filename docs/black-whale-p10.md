# P10 — Positions du World Model dans la visite 3D

Dans **Options → Positions des personnages**, choisir un mode pour le moment de la visite.

| Mode            | Paramètre             | Personnages affichés                          |
| --------------- | --------------------- | --------------------------------------------- |
| Chronologie     | Aucun                 | Présences de la visite habituelle, par défaut |
| Confirmées      | `positions=confirmed` | Présences attestées au moment choisi          |
| Avec hypothèses | `positions=model`     | Présences attestées, probables ou possibles   |

Le lien vers la carte reprend l'événement sélectionné. Les fiches indiquent le degré de certitude, sa justification et les chapitres utilisés. La certitude porte sur le lieu. Le moteur 3D estime la place de chaque personne dans la pièce. Les compteurs couvrent le navire entier.

La visite et la carte partagent la projection du World Model. Les observations soumises à une révélation tardive restent exclues jusqu'au chapitre requis. Les positions inconnues, contradictoires ou uniquement historiques ne créent aucun personnage. Les scènes manga et le monde alternatif conservent leurs placements. La foule d'ambiance reste indépendante du décompte.

## Vérification

1. Avec une limite de lecture au chapitre 369, ouvrir `/fr/tour?eventId=ch-369-silent-majority-possesses-loberry&positions=model`. Rejoindre la suite 1014 et comparer avec la carte.
2. Sur l'échantillon de trois personnages du test, Loberry est confirmée, Furykov et Belerainte sont probables. Passer à **Confirmées** conserve uniquement Loberry parmi les trois.
3. Sélectionner l'événement `ch-369-kurapika-asks-who-already-knows-nen`. Pour Loberry, passer la limite de lecture de 369 à 370 fait évoluer la position de possible à probable. La fiche peut alors citer les deux chapitres.
4. Revenir à **Chronologie**. Le paramètre de mode disparaît et les autres paramètres sont conservés.

Le test de placement utilise les catalogues du projet et un état du monde réduit à trois corps. Le contrôle Chromium local couvre les trois commandes et l'état vide aux formats ordinateur et mobile. La validation visuelle avec une base PostgreSQL peuplée reste à effectuer.
