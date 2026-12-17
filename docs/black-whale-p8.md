# P8 · Rencontres en Vie libre

En approchant d’un garde en ronde, rester dans son champ de vision. Le garde peut s’arrêter brièvement avant de reprendre son trajet. Un civil regarde puis se détourne plus vite. Le personnel de service peut incliner la tête en guise de salut. Ces comportements visuels ne modifient ni les dialogues, ni les positions du catalogue, ni les pouvoirs des personnages.

## Décisions locales

Les avatars du P7 réagissent selon leur rôle dans la pièce du visiteur. Une cloison ou un obstacle qui coupe la ligne de vue à hauteur des yeux bloque le regard. Le calcul utilise les segments du plan actif et les obstacles supplémentaires de collision. Il suppose des yeux à 1,60 m du sol et ignore les objets purement décoratifs. Une porte ouverte entre deux pièces ne suffit pas à engager une rencontre.

| Rôle                 | Délai initial | Attention soutenue | Pause de marche maximale |
| -------------------- | ------------: | -----------------: | -----------------------: |
| Garde                |        0,14 s |                4 s |                   1,55 s |
| Observateur          |        0,23 s |              2,6 s |                   0,85 s |
| Personnel de service |        0,26 s |              1,9 s |                   1,05 s |
| Civil                |        0,38 s |              1,1 s |                   aucune |

Après une perte de contact, le regard reste orienté vers la dernière direction connue et se relâche en 0,55 s. Si le visiteur revient après une interruption de plus de 0,65 s et de moins de 12 s, un personnage qui l’avait remarqué réagit deux fois plus vite et peut le saluer. La mémoire reste liée à l’avatar affiché. Elle se réinitialise à la sortie du mode, lors d’un retour temporel ou d’une interruption de l’horloge supérieure à une seconde.

La logique tourne dans le navigateur, sans appel réseau. Les figurants instanciés du P6 conservent leurs déplacements propres. Les gestes spécialisés, la réduction des mouvements et la visite canonique restent prioritaires.

## Contrôle visuel

Trois avatars génériques du moteur de visite, de gauche à droite un garde, un civil et un membre du personnel. Scène de test à caméra fixe sous Chromium avec SwiftShader, échantillonnée à 20 Hz. L’obstacle simulé est un segment de collision invisible. Les captures ne nécessitent aucune donnée de chapitre.

| Approche par la droite · 0,70 s       | Attention prolongée · 3,15 s                 |
| ------------------------------------- | -------------------------------------------- |
| ![Premier regard](boat-p8/notice.jpg) | ![Le civil se détourne](boat-p8/settled.jpg) |

| Visiteur masqué · 4,15 s             | Retour à gauche · 4,75 s                  |
| ------------------------------------ | ----------------------------------------- |
| ![Fin du suivi](boat-p8/blocked.jpg) | ![Nouvelle rencontre](boat-p8/return.jpg) |
