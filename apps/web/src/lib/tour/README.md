---
titre: tour
etage: 2
couvre:
  - apps/web/src/lib/tour/**
  - apps/web/src/lib/components/tour/**
depend-de: [05-la-visite]
revu-le: 2026-12-31
empreinte: 7df285c
decisions: [adr-003, adr-005, adr-006]
---

# Visite du navire en première personne

Pour une salle manquante ou une porte infranchissable, ouvrir `blueprint.ts`.
Pour une image absente, suivre `TourRenderer.ts`. Les gestes et les panneaux sont
décrits dans la [fiche de l’interface](../components/tour/README.md).

## Du plan à l’image

La route envoie d’abord une page légère. Elle charge ensuite
`apps/web/src/routes/tour/TourPageExperience.svelte` à la demande. Importer le plan
complet dans la page initiale ferait payer ce chargement avant la visite.
`scripts/tour-lazy-boundary.test.ts` protège cette séparation.

| Question                      | Où intervenir                               | Frontière                                                                                         |
| ----------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Quelles pièces communiquent ? | `blueprint.ts` et `geometry.ts`             | Le plan commun vient de `data/ship/blueprint.json`. La vue utilise sa projection pour la visite.  |
| Qui occupe la pièce ?         | [Présences et déplacements](cast/README.md) | L’archive détermine les occupants. Leurs postes et trajets dépendent des murs et du mobilier.     |
| Que voit le visiteur ?        | `quality.ts` et `TourRenderer.ts`           | Le matériel suggère une qualité. Un choix explicite du visiteur prend le dessus.                  |
| Que fait une technique ?      | `hatsu.ts` et `hatsuTraversal.ts`           | La visite traduit le résultat de la technique en actions sur la scène.                            |
| Où entend-on le résultat ?    | `reportSound.ts` et `soundPlace.ts`         | Le placement dépend de la scène. La synthèse appartient aux [sons du navire](../audio/README.md). |

## Garder une seule position de visite

Le sélecteur de plan peut consulter un autre pont sans déplacer le visiteur.
Seule la sélection d’une pièce déclenche le déplacement. Le repère de position
appartient au pont parcouru. Quand la destination change, mettre à jour l’écoute
même si le visiteur n’a fait aucun pas. Le test
[visitor.test.ts](../components/tour/scene/visitor.test.ts) isole cette transition.

Le niveau de l’eau correspond à l’élévation du pont 4. `sea.test.ts` vérifie que
seul le pont 5 est immergé. Pour ajouter une salle, suivre
[le guide des salles](../../../../../docs/geste/une-salle.md), puis contrôler
la reconstruction des cinq ponts dans `blueprint.test.ts`.

## Diagnostiquer un défaut de rendu

- Pour un couloir trop clair, vérifier la disposition des luminaires et les classes
  d’éclairage dans `light.test.ts` avant de modifier la lumière de toute la scène.
- Pour un halo qui change de taille selon la fenêtre, `ambientOcclusion.test.ts`
  vérifie le rayon en mètres et les deux axes de projection. En haute qualité,
  l’occlusion lit la profondeur du tampon que le compositeur vient de rendre.
- Pour une scène qui reste active après navigation, `TourRenderer.test.ts` vérifie
  la libération du contexte, les initialisations interrompues et les notifications
  de visibilité ou de redimensionnement reçues après la sortie.

## Modèles humains communs

`packages/scene-kit/src/tour/humanFigure.ts` construit les corps utilisés dans
la visite et par `packages/clash/src/lib/fighting/fighterFigure.ts`. Rattacher les
détails aux articulations existantes pour préserver les poses et le partage des
géométries. Les accessoires propres au combat s’ajoutent ensuite.

`humanModelDetails.test.ts` couvre les attaches, le partage avec Fighting et les
pupilles sous Emperor Time et Parallel Future. Pour comparer les modèles en pied,
de profil, en portrait et au combat, lancer `node apps/web/scripts/check-human-models.mjs`.
`HUMAN_MODELS_BASELINE=1` ajoute les constructeurs du dernier commit à la comparaison.
`HUMAN_MODELS_OUTPUT` choisit le dossier des captures.

### Repères pour les modèles propres aux personnages

Kurapika utilise une tête, un carré en mèches et un costume ajusté dédiés dans
`kurapikaHead.ts`, `kurapikaHair.ts` et `kurapikaSuit.ts`. Ces modules se branchent
sur le constructeur partagé ; les noms des yeux et des articulations restent
compatibles avec les poses et Emperor Time. La palette du costume suit la référence
manga fournie par le mainteneur, avec sa provenance notée dans le catalogue.
`HUMAN_MODELS_FOCUS=kurapika node apps/web/scripts/check-human-models.mjs` produit
une planche de face, en garde et en portrait, ainsi que les contrôles de profil.

Les 73 apparences déclarées emploient aussi les visages, mèches et coupes de vêtements
`manga*.ts`. Les détails suivent la même ossature dans la visite et pour les combattants.
Les références fournies par le mainteneur et les palettes choisies sont documentées dans
`data/characters/appearance.json` ; l’attribution de la tenue à capuche à Tserriednich suit
sa confirmation explicite. `bonolenovBattleArmor.ts` fournit la forme Prologue partagée.

`humanModelFinish.ts` ajoute la finition des yeux et du visage directement dans
`buildHumanFigure`. Elle est ainsi utilisée par la visite, Chasse, Infiltration,
Arène et Clash, avec les mêmes buffers partagés et les mêmes articulations.
Les détails restent dans le modèle proche ; le LOD lointain conserve ses trois
formes simples. Les visages spécifiques de Kurapika et Morena sont préservés.
`humanModelFinish.test.ts` compare le constructeur d’apparitions des modes Tour
aux quarante combattants, vérifie les exceptions et la durée de vie des buffers.

`mangaTubeppaHead.ts` et `mangaTubeppaSuit.ts` suivent la référence de réception fournie :
coupe blonde en bol, nez long, menton carré, lunettes ouvertes et boucles d’oreilles ;
costume croisé sombre à liserés clairs. L’apparence est commune à la visite et au kaméo
de Clash. La planche `manga-cast` construit aussi les vrais modèles de combat des kaméos.

`mangaMarayamHead.ts`, `mangaMarayamClothes.ts` et `mangaMarayamProfile.ts` reprennent
la tête ronde, les yeux noirs écartés, les cheveux turquoise, le smoking et le short.
Son gabarit enfant garde les articulations des jambes et les attaches aux hanches.

`mangaZhangLeiHead.ts` et `mangaZhangLeiProfile.ts` portent le crâne chauve, le menton
carré, les yeux cernés, six points, la moustache et les lobes allongés de Zhang Lei.
`mangaZhangLeiClothes.ts` et `mangaZhangLeiLimbs.ts` portent tunique brodée et pantalon.

`mangaMorenaHead.ts`, `mangaMorenaHair.ts` et `mangaMorenaMarks.ts` portent les yeux
bruns, cheveux bleu sombre recourbés, cicatrices projetées, seize anneaux et couronne.
`mangaMorenaClothes.ts` porte la robe noire aux épaules découvertes et les bottes ;
sa jupe assise suit les cuisses. Ces modèles restent partagés avec la visite et Clash.

`mangaLuzurusGeometry.ts`, `mangaLuzurusFace.ts` et `mangaLuzurusHair.ts` portent son visage rectangulaire,
son nez pointu, sa barbe légère et ses deux houppes foncées. `mangaLuzurusClothes.ts` et `mangaLuzurusLimbs.ts`
portent la veste à franges, la ceinture, le pantalon ample et les chaussures pointues, partagés avec Clash.

`mangaSalesaleHead.ts`, `mangaSalesaleHair.ts` et `mangaSalesaleGeometry.ts` portent le visage plein,
le sourire denté, les anneaux à droite et la mèche blonde du portrait fourni. `mangaSalesaleBody.ts`,
`mangaSalesaleClothes.ts` et `mangaSalesaleLimbs.ts` portent son ventre arrondi, sa robe claire et ses bottes.

`mangaCast.test.ts` contrôle les articulations, les transformations et les géométries
communes. `node apps/web/scripts/check-manga-cast.mjs` rend tout le catalogue en WebGL :
`MANGA_CAST_IDS` sélectionne les identités séparées par des virgules, `MANGA_CAST_VIEWS`
choisit `body,face,profile,combat`, et `MANGA_CAST_OUTPUT` fixe le dossier des captures.
Le suffixe `@prologue` permet de comparer l’armure de Bonolenov dans les deux modes.

Les références de Rihan, Hinrigh, Zakuro et Terebellum sont portées par
`mangaUnderworldHair.ts`, `mangaUnderworldClothes.ts` et leurs détails articulés.
`mangaBiscuitProfile.ts` résout uniquement la vraie forme explicite de Biscuit ;
la petite forme conserve sa robe et ses couettes. La silhouette effilée de Hanzo
appartient à la transition de Skill 4, pendant `startupFrames` ; le double stabilisé
retrouve son corps complet translucide. Le changement de phase déclenche une
reconstruction du modèle. Les suffixes de la planche `@transition`, `@skill-four`
et `@true-form` contrôlent ces variantes sans changer le catalogue par défaut.

`mangaMelody.ts` suit la référence de Melody au costume sombre et aux cheveux longs.
Sa pose de flûte est commune à la visite et à Fighting : `melodyFigurePose.ts`
replace l’instrument à la bouche, conserve les mains sur les clés et restaure la
position portée à l’arrêt du morceau. `@concert` permet de contrôler cette pose.

`mangaPadaille.ts` reprend son carré court séparé au milieu, son visage anguleux et
son haut clair à col rond. Les outils de Fighting conservent l’attache au bras droit ; `padaille@axe` les montre
dans la planche de contrôle. Le lien visible autour de l’arme sur la référence appartient
à l’attaque adverse, selon la correction explicite du mainteneur.

Les références de Luini et Yokotani sont déclinées dans `mangaHeillyHair.ts`,
`mangaHeillyFaces.ts` et `mangaHeillyClothes.ts` : coupe plaquée et veste à motifs
pour Luini ; carré rejeté en arrière, sourire aux yeux plissés et livre porté à
la main gauche pour Yokotani. Le livre suit la main sur la même ossature dans les deux modes.

`mangaMizaistomHead.ts` et `mangaMizaistomClothes.ts` portent le chapeau à cornes,
la marque autour de l’œil et les taches pie de Mizaistom. `crossGameCageModel.ts`
fournit le volume quadrillé clair de Cross Game, partagé avec son effet dans Fighting.
La variante `@cross-game` contrôle cette grille sur une cible dans la planche WebGL.

`mangaGel.ts` porte l’apparence de Gel : front dégagé, yeux turquoise à pupilles
fendues, lèvres rosées et encolure noire festonnée. `gelSnakeHead.ts` fournit la même
tête violette au bras enroulé de la visite et au bras de frappe de Fighting. La tête
conserve ses proportions pendant l’allongement ; la main humaine est masquée pendant
la transformation puis restaurée. La variante `gel@snake` montre les deux formes.

`mangaCluckHead.ts`, `mangaCluckClothes.ts` et `mangaCluckLimbs.ts` reprennent les
références de Cluck : coiffure relevée, couronne en éventail, rubans turquoise,
ras-de-cou, bordures de plumes, short et bottes lacées. `cluckFeathers.ts` fusionne
les plumes par matériau et partage leurs géométries ; couronne, manchettes et
épaules suivent leurs articulations, la traîne reste attachée au bassin dans Fighting.

`mangaSaiyuHead.ts` et `mangaSaiyuFace.ts` portent les cheveux ras blonds au motif
en cœur, le bandeau doré, les grandes oreilles et les traits simiesques de Saiyu.
`mangaSaiyuClothes.ts` et `mangaSaiyuLimbs.ts` reprennent son haut court, les
volutes dorées, bracelets et pantalons aux mollets. La queue reste sur le bassin
quand le torse pivote dans Fighting ; les géométries sont communes aux deux modes.

`mangaBodyguardHair.ts`, `mangaBodyguardFaces.ts` et `mangaBodyguardSuits.ts` suivent
les références de Bill et Basho : mèches en flammes et cernes pour Bill ; banane
arrondie, sourcils épais, favoris reliés à la moustache et menton clairsemé pour Basho.
Les deux portent le costume sombre avec chemise, cravate et insigne H ; ces détails
restent communs à la visite et à Fighting. La teinte claire des cheveux de Bill
est un choix de palette documenté pour la référence manga en noir et blanc.

`mangaFeitanHead.ts` et `mangaFeitanClothes.ts` portent le foulard violet à crâne et
ailes magenta, la coupe courte et ébouriffée et le manteau sombre de Feitan. `painPackerModel.ts`,
`painPackerHood.ts` et `painPackerCoat.ts` construisent la même armure bordeaux et
ivoire pour la visite et Fighting. Les géométries sont partagées et les motifs
suivent les surfaces courbes. `painPackerRig.ts` garde les manches sur les bras,
la capuche sur la tête et le manteau au bassin ; il restaure la tenue ordinaire
à la disparition de l’armure. La variante `@pain-packer` montre cet équipement
dans la planche de contrôle WebGL.

[Carte de référence · La visite](../../../../../docs/carte/05-la-visite.md)
