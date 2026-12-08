# La dernière séance de Sarasa

Film de travail de 20 à 25 minutes, en 16:9 à 24 images/s. Le récit reste dans le souvenir de Meteor City. La séance de doublage doit laisser le temps de voir comment les enfants jouent ensemble avant que l’absence de Sarasa ne change le rythme du film.

## Chapitre 395 — Formation (1)

[Découpage d’adaptation du chapitre 395](./formation-395.md), vérifié sur les pages 89 à 107 du tome 38 Kana.

L’animatique **Meteor City** commence au repère B01 dans la décharge, reprend les blocs B à D et se termine au micro. Il dure 4 min 28 s en 24 images/s. Le dessin et les ambiances sont produits pour l’animatique. La piste témoin en français condense les répliques des cases et les sous-titres reprennent cette piste.

Rendu local depuis la racine du dépôt avec `python3 apps/web/demos/sarasa/render_formation_395.py output/sarasa`.

## Déroulé du film

| Temps de travail | Source                                                                              | Séquence                                           | Mise en scène                                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 00:00–04:00      | [Ch. 395](https://www.viz.com/shonenjump/hunter-x-hunter-chapter-395/chapter/25823) | Le groupe d’enfants à Meteor City                  | Établir Chrollo au milieu du groupe. Garder les gestes, les voix et les relations montrés dans les cases du souvenir.                              |
| 04:00–10:00      | [Ch. 396](https://www.viz.com/shonenjump/hunter-x-hunter-chapter-396/chapter/25851) | Le doublage public de Power Cleaners               | Passer de la salle à Chrollo, puis à Sarasa. Établir le lien entre le dessin projeté, les voix en direct et le public avant les plans individuels. |
| 10:00–17:00      | [Ch. 397](https://www.viz.com/shonenjump/hunter-x-hunter-chapter-397/chapter/25890) | L’absence de Sarasa, la recherche et la découverte | Suivre ce que les enfants apprennent dans l’ordre du chapitre. Donner le temps aux regards et aux réactions dans la scène de découverte.           |
| 17:00–22:00      | [Ch. 397](https://www.viz.com/shonenjump/hunter-x-hunter-chapter-397/chapter/25890) | La décision de Chrollo après la mort de Sarasa     | Terminer sur la décision prise à Meteor City et le changement qu’elle imprime au groupe.                                                           |

Les minutages sont des repères de montage. Le découpage reprend les événements consignés dans [l’archive des chapitres](../../../../data/chapters/chapters.json). Les pages des éditeurs établissent les références. La confrontation case par case, notamment pour l’attribution des répliques et les costumes, reste à faire avant le doublage définitif.

## Découpage de l’animatique

[La panne, le doublage d’Uvogin et l’annulation](./animatique-projection.md), en 35 repères et 34 plans montés, avec caméra, transitions et timecodes.

## Essai de cadrage de la séance

| Temps de l’essai | Plan                                | Ce que le montage teste                                                  |
| ---------------- | ----------------------------------- | ------------------------------------------------------------------------ |
| 00:00–00:04      | Fond de salle, écran et interprètes | Rendre la projection et la scène lisibles dans le même cadre.            |
| 00:04–00:07      | Rapproché sur Chrollo               | Donner un visage à la voix du doublage une fois la disposition comprise. |
| 00:07–00:10      | Sarasa et Sheila                    | Faire exister Sarasa parmi les enfants dès la partie joyeuse du film.    |

L’essai réemploie le [décor Power Cleaners](../succession-opening/powerCleanersContext.ts), ses accessoires et ses silhouettes provisoires. L’image à l’écran et les modèles servent au repérage. La vidéo est muette.

Avec le serveur de développement de l’app web lancé, ouvrir `/demos/sarasa/` pour lire l’essai en boucle. Le paramètre `?capture` le maintient sur la première image pour l’export image par image.

## Animatique dessiné des trois extraits

La bande dure 3 min 22 s à 24 images/s. Le dessin est original et les voix de synthèse servent de piste témoin en français. Les répliques sont condensées pour cette version de travail à partir de leur sens et de leur attribution dans les cases. L’orthographe Kana est utilisée dans la piste française. Le MP4 inclut trois chapitres et une piste de sous-titres désactivable.

Le contrôle s’appuie sur le tome 38 Kana ouvert dans Livres, avec les numéros affichés dans cette édition numérique.

| Bloc                | Pages consultées       | Gestes et placements repris                                                                                                                                                                                                                                                                                         |
| ------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A · Panne et direct | 112–121                | La perte du doublage précède l’arrêt de la projection. Lisores identifie la bande audio emmêlée. Kuroro demande le micro puis essuie la remarque d’Uvô depuis les bancs. Le public compte dans le sens 3, 2, 1. À la reprise, les quatre interprètes sont groupés sur le côté gauche de l’image, à côté de l’écran. |
| B · Salassa et Uvô  | 121–123, rappel p. 128 | Uvô attend bras croisés. Salassa dépasse Kuroro, parle à sa place et le désigne du doigt avant qu’il demande les prochains monstres. Le groupe ajoute ses rôles avant la main tendue.                                                                                                                               |
| C · Annulation      | 129–132                | Sheila accompagne Kuroro chez la nourrice. Le retard est annoncé au public avant l’annulation de la séance. Kuroro se tient seul devant l’écran et serre son short de la main gauche. Après ses excuses et son salut, les enfants proposent leur aide. Phinks lance les clés à Uvô.                                 |

Rendu local depuis la racine du dépôt avec `python3 apps/web/demos/sarasa/render_storyboard.py output/sarasa`. Il utilise Pillow, NumPy, FFmpeg et les voix françaises de macOS.
