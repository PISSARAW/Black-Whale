# Meteor City · Audit visuel du montage remixé

Base de vérification **24 min 26,92 s · 24 i/s · 35 206 images**. Les trois agents ont couvert le montage de son ouverture au vote. Ils ont utilisé des planches réparties dans chaque chapitre, puis des rafales plus serrées autour des anomalies. Les repères sont ceux du MP4 remixé. Une occlusion, un défaut d'appui et une collision de géométrie demandent des corrections différentes.

## Reprises du montage cinématographique

Quinze fenêtres image couvrent le cadrage après le freinage de Phinks, l’approche de la nef, l’entrée dans l’atelier, le plan de Rizole, le premier doublage, le panier, les gradins, le micro de scène, la poignée de main, le col de Salassa, les clés, la réception du sac, la lettre, le portage et la prise du sachet de preuves. Le conform replace le mix original sous ces images et décale ensemble son, image et sous-titres aux points d’insertion. [Fenêtres du conform](retakes-40.json)

## Retakes prioritaires

| Repère | Ce que montre le rendu | Retake |
| --- | --- | --- |
| 02:24,58 → 02:24,63 · Entrée dans la nef | Kuroro est déjà vu depuis l’intérieur, puis revient dehors et repasse la porte. | Garder une seule traversée, avec le même pied conducteur, le bouquet du même côté et un raccord net dans l’embrasure. |
| 04:15,96–04:19,71 · Avis de Rizole | La caméra longe une paroi qui bouche l’essentiel du plan pendant la réplique. | Déplacer le rail de caméra dans le dégagement de la paroi et vérifier la ligne de vue du début à la fin de la phrase. |
| 06:02,54–06:17,67 et 06:32,08–06:42,29 · Salassa au micro | La capsule masque sa bouche pendant les premières prises. | Décaler micro et caméra sur des axes légèrement différents. Garder la capsule dans le cadre et la bouche entièrement lisible aux premières syllabes. |
| 07:24,25 · Phinks lève le panier | La couronne de biscuits traverse visuellement la ligne des cheveux quand le panier monte devant son visage. | Lever le panier devant le corps jusqu’à ce que sa base dépasse le crâne. Fixer la position des paumes sur les bords et vérifier de profil. |
| 08:15–08:48 · Reconnaissance dans les gradins | Des spectateurs gardent les bras levés alors que l’attention devrait passer de l’écran aux voisins. Des bandes bleues flottent autour de plusieurs bustes. | Refaire les changements d’attention par rangées et laisser retomber les bras en décalé. Isoler les bandes dans un rendu de contrôle avec et sans accessoires. |
| 09:01,83–09:02,83 · Raccord sur la bande | Le plan de Graffino est suivi d’un retour à Tokyoland avant la coupure du son. | Aligner la source projetée sur un seul curseur de lecture entre les deux scènes. Conserver la progression de l’image jusqu’à la coupure voulue. |
| 11:19,83–11:22,50 · Poignée de main | Deux poings se touchent. La prise partagée et l’appui de Chrollo ne se lisent pas. | Donner aux deux acteurs un point de prise commun. Fermer les doigts après contact, puis faire suivre les coudes et le poids. |
| 14:06,38–14:08,46 · Salassa se redresse | Une pointe claire déforme le contour du haut et disparaît. | Isoler le col et le haut du torse dans le rig pendant la flexion. Vérifier en même temps la pince de la cassette. |
| 15:42,08 · Les clés | Les clés restent à côté de la main d’Uvô et disparaissent à la fin du geste. | Placer la trajectoire dans la paume, fermer les doigts en amortissant le poignet et rattacher l’objet à la main à l’image de la saisie. |
| 17:49,25–17:50,08 · Réception du sac | La masse masque les mains de Chrollo et se superpose à sa joue. Le transfert de poids se lit mal. | Avancer le point de réception devant le sternum, montrer de profil le genou d’appui et le contact des paumes. Confirmer la profondeur avant de conclure à une collision avec la joue. |
| 18:17,40 · La lettre | Un tronc occulte l’insert censé montrer la feuille. | Déplacer l’objectif côté feuille. Vérifier la lisibilité du papier sur toute la durée de l’insert. |
| 19:24,17 · Le portage | Les avant-bras traversent la toile. La hauteur du volume varie peu alors que les porteurs marchent. | Poser deux prises solidaires des bords de la toile et animer une charge commune. Donner à Uvô et Franklin des phases différentes, avec du jeu dans le tissu entre les prises. |
| 22:08,90–22:11,70 · Sachet de preuves | Un poignet recouvre ou traverse le sachet. La pince des doigts reste illisible. | Choisir le bord saisi, accrocher le sachet à la pince et résoudre le bras libre après le bras porteur, avec une légère flexion plastique. |

Planches extraites du master. [Nef et Rizole](../../../../../output/sarasa/audit-visuel/intro/L-aisle-briefing.jpg) · [Micro de Salassa](../../../../../output/sarasa/audit-visuel/intro/M-copy-mic.jpg) · [Gradins](../../../../../output/sarasa/audit-visuel/projection/crowd-detail.jpg) · [Écran](../../../../../output/sarasa/audit-visuel/projection/screen-detail.jpg) · [Saisies](../../../../../output/sarasa/audit-visuel/deuil/saisies.jpg) · [Portage](../../../../../output/sarasa/audit-visuel/deuil/portage.jpg)

## Vérification des appuis et des gestes

- **Marche et arrêt.** Revoir chaque limite de trajet avec les semelles en vue et le sol à la vraie hauteur. Le code de marche utilise des prises de pied et une cible verticale commune. Près d’un seuil, d’une racine ou d’une marche, vérifier la hauteur de la surface au point de contact et le maintien de la semelle pendant le transfert. Contrôler aussi le passage de la marche à la pose d’arrêt. [Placement de marche](../meteor-city/openingInvitationMotion.ts) · [Passage marche et pose](../meteor-city/featureActors.ts)
- **Objets et personnes.** Contrôler les mains de profil et de trois quarts. Au portage et aux passages d’accessoires, la surface saisie doit suivre la main jusqu’au lâcher. Pour les silhouettes qui se croisent, vérifier leur distance depuis un second angle avant de déclarer une collision.
- **Projection et salle.** Faire la revue avec le son du master. L’œil doit trouver le personnage qui parle, puis le voisin qui réagit. Vérifier les silhouettes de profil, les contacts de siège et la progression de la bande entre caméra, salle et écran.

L’enfoncement de certaines semelles près de la tombe ou sur des socles reste à mesurer en vue de contrôle. Les images du master y mêlent le relief, les ombres et l’occultation.

## Rapports détaillés et images

- [Ouverture et premier doublage · 00:00–06:53,208](../../../../../output/sarasa/audit-visuel/intro/rapport.md)
- [Projection et derniers jours de Salassa · 06:53,208–14:54,958](../../../../../output/sarasa/audit-visuel/projection/rapport.md)
- [Recherches, deuil et vote · 14:54,958–24:26,917](../../../../../output/sarasa/audit-visuel/deuil/rapport.md)
