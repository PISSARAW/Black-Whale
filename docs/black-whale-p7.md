# P7 · Présence des personnages en Vie libre

Les personnages déjà placés par la visite reprennent leur profil et leur rôle. Leur posture évolue sur une période individuelle de 7 à 11 secondes. Ils peuvent détourner le regard, même si le visiteur reste devant eux. Ces gestes d’ambiance ne constituent aucune indication sur leurs pensées ou leur position dans le récit.

| Attitude     | Rôles                           | Portée maximale |
| ------------ | ------------------------------- | --------------: |
| Surveillance | Gardes                          |             6 m |
| Observation  | Hunters et combattants au repos |             5 m |
| Accueil      | Personnel de service            |             4 m |
| Réserve      | Autres personnages éligibles    |           3,5 m |

Les rotations de la tête et du buste sont calculées dans le repère du personnage. La réaction diminue pendant la marche, sur les côtés et à la limite de portée. Les appuis et la position restent sous le contrôle du déplacement existant. Les clignements restent actifs pendant le maintien des pieds au sol.

Le P7 intervient au repos, en garde, en marche et en position assise. Il s’efface pendant les poses spécifiques, les cadrages manga, les séquences filmées, le concert et lorsque la réduction des mouvements est activée. La visite canonique conserve ses poses. La direction du regard dépend de la distance et de l’angle, sans test de traversée des cloisons.

## Comparaison à caméra fixe

Trois avatars génériques du moteur de visite, à 3,8 s, après la transition initiale. La caméra de contrôle reste fixe. Seule la position simulée du visiteur change entre les deux dernières images. Ces vues isolées sous Chromium et SwiftShader permettent de comparer la tête et les épaules sans modifier le casting en base.

![Pose de référence](boat-p7/baseline.jpg)

| Visiteur à gauche                    | Visiteur à droite                     |
| ------------------------------------ | ------------------------------------- |
| ![Regard à gauche](boat-p7/left.jpg) | ![Regard à droite](boat-p7/right.jpg) |

## Vérification dans le bateau

Ouvrir `/fr/tour?world=free&space=tier-5-central-dining-hall`. Le serveur et le passager du couloir transversal utilisent désormais la même échelle que les autres avatars. Observer le serveur pendant la marche et lorsqu’il reprend son geste de nettoyage. Pour les personnages du catalogue, une base renseignée est nécessaire. Le contrôle local sans base ne valide ni la distribution par chapitre, ni les performances sur mobile.
