# Atlas des sources de la visite

Dans la visite libre, ouvrir **Outils de vue → Atlas des sources**. Les couleurs indiquent ce qui justifie la présence d’un volume. La fiche de la pièce et celle de chaque objet peuvent donc afficher des couleurs différentes.

## P17.1 et P17.2 · Portée du relevé

[Le registre](canon-rooms.csv) parcourt les 48 plans du navire à partir du même modèle que la visite, sans modification de l’état du monde. Il contient les 434 espaces et 1 528 structures du plan résolu. Chaque ligne conserve séparément la provenance de la pièce, les chapitres repérés, les angles associés, les volumes, les détails et les points à revoir.

| Pour les 177 espaces classés panel                                        | Espaces |
| ------------------------------------------------------------------------- | ------: |
| Référence de chapitre repérée dans la note française ou un angle associé  |     176 |
| Au moins un angle associé, y compris les espaces de déclenchement voisins |     125 |
| Au moins un angle avec indication de page                                 |      98 |
| Au moins une structure inscrite au plan                                   |     136 |

Le numéro trouvé dans une note est une piste de lecture. Un audit visuel exige de consulter la planche dans l’édition pertinente. Le portail SRCL 9041 – 9488 du pont 4 reste signalé dans la colonne review. Le [dossier des couloirs](corridors-audit.md) documente plusieurs chapitres sans identifier la case exacte du portail. Au pont 5, l’ancienne mention d’une arrière-cuisine a été corrigée en recoupant la fiche du couloir avec les descriptions du barrage et de l’étal du chapitre 371.

Les 2 067 lots de géométrie des décors et des portes contiennent 581 identifiants de fiches explicites comptés par pièce. Dans 1 815 lots, au moins une face est dépourvue de référence individuelle. Ces faces reçoivent une mention prudente de reconstitution par lot. Une fiche de triangle explicite reste prioritaire. À défaut, l’objet du plan visé garde sa propre fiche. Ces quantités ne comptent ni les passants ni les effets visuels.

## P17.3 à P17.6 · Lecture de la maquette

- Sélectionner une pièce puis un objet par clic ou dans la liste. Déplacer la caméra à la souris ou au toucher. La vue d’ensemble rétablit le cadrage.
- Choisir une référence de caméra propre à cette pièce. Le cadrage reprend l’origine et les angles disponibles. Une planche montrant plusieurs pièces peut dépasser le volume étudié. La capture conserve la vue de la visite au moment de l’ouverture de l’atlas.
- Charger une image locale PNG, JPEG ou WebP de 16 Mo maximum. La comparer côte à côte ou ajuster son opacité. La fermeture libère les URL locales. Le dépôt ne fournit aucune planche à cette fin.
- **Canon strict** conserve les seuls volumes classés panel dans la maquette. Un espace sans volume attesté affiche une explication. La capture complète est écartée. La géométrie praticable, les collisions et la simulation restent intactes.
- Les faces arrière, latérales et inférieures ferment les empreintes des volumes en respectant rotation, base, hauteur et nombre de côtés. Il s’agit d’estimations métriques, y compris pour un objet montré sur une planche. Les parois sont transparentes pour lire l’intérieur. La maquette ne prétend pas restituer les détails invisibles.

## P17.7 à P17.9 · Suivi des corrections

Les [observations structurées](../../apps/web/src/lib/tour/canonClaims.ts) commencent par huit assertions de présence, issues des notes de la salle du banquet et des chambres 1008, 1011 et 1012. Les conflits entre chapitres sont comparés pour un objet dans une même période. Les périodes différentes peuvent documenter un changement. La vérification géométrique utilise le plan de référence. Une absence nécessite une observation explicite. Un objet simplement hors champ ne suffit jamais.

Le contrôle compare aussi les hauteurs, les empreintes éloignées, les caméras et les volumes cités aux plans. Les avertissements invitent à examiner le cas. La lecture automatique ne sait pas arbitrer deux dessins ni identifier un objet dans une case.

À la racine du dépôt, après installation des dépendances et génération du client Prisma, lancer le contrôle suivant.

```sh
pnpm --filter @black-whale/web exec vitest run src/lib/tour/canonRegister.test.ts
```

Le test compare le [catalogue](canon-chapters.csv) avec les chapitres et leurs événements locaux. Une addition, une suppression ou une correction déclenche une revue lors du prochain passage des tests. La commande suivante exporte les pièces à revoir vers un nouveau fichier. Elle échoue volontairement tant que l’écart reste ouvert.

```sh
TOUR_QUEUE=/tmp/rooms-to-review.csv pnpm --filter @black-whale/web exec vitest run src/lib/tour/canonRegister.test.ts
```

Examiner les références et les inférences concernées. Compléter les observations et corriger le plan si les sources le justifient. Une nouvelle publication extérieure au catalogue ne déclenche aucune collecte. Aucun niveau de preuve ne change automatiquement.

Après revue locale, enregistrer une justification sans virgule dans TOUR_REVIEW et relancer le test. La mise à jour est désactivée en intégration continue.

```sh
TOUR_REVIEW="Référence et décision vérifiées lors de la revue" pnpm --filter @black-whale/web exec vitest run src/lib/tour/canonRegister.test.ts
```

Relire le diff des trois CSV et exécuter une dernière fois le test sans variables. Le [journal](canon-history.csv) conserve les changements de statut, les champs concernés, les empreintes avant et après et le motif. Git conserve les textes et la géométrie complets. Le journal débute à l’inventaire P17.
