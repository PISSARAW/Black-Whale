## Easter Eggs de Clash

Les quarante combattants sélectionnables ont chacun quatre scènes cosmétiques, soit 160
Easter Eggs. `easterEggCatalogue.ts` rassemble les quatre séries initiales et les 36
séries de `easterEggRosterOne.ts` à `easterEggRosterFour.ts`. Il s’agit d’interludes
écrits pour Clash : les répliques ne sont pas des citations du manga et les scènes
n’ajoutent aucun Hatsu.

1 (P1) et 8 (P2 en local ou entraînement) sur la rangée du haut sans Maj ni Fn, configurables dans le panneau « Easter Eggs
· Gestes et secrets », jouent le geste 1 sans direction, le 2 avec avant, le 3 avec
arrière et le secret avec bas. Avant et arrière suivent le côté regardé par chaque
combattant. Les quatre boutons du panneau servent au tactile. Les anciens raccourcis F2 et F4
restent disponibles dans les réglages.

Les gestes 1, 2 puis 3 doivent se terminer dans cet ordre, dans la même manche, pour
ouvrir les secrets fondés sur une série. D’autres exigent un geste terminé ou un
adversaire précis, affiché dans l’indice : Theta face à Tserriednich, Kalluto face à
Illumi, Melody face à Kurapika ou Leorio, par exemple. `easterEggSecrets.ts` centralise
ces conditions et choisit aussi la cible du bac à sable des aperçus. Les quatre séries
initiales conservent leurs conditions. Un coup interrompt la scène et remet à zéro la
séquence de trois gestes. Une scène exige un corps libre au sol, sans attaque, garde,
dash ou relevée. Pendant la scène, le corps reste vulnérable ; les commandes de
déplacement, garde et attaque ne peuvent ni l’annuler gratuitement ni préparer une
attaque.

`easterEggs.ts` avance dans le simulateur déterministe après les impacts, y compris pour
les prévisions de Parallel Future. Hitstop et pause suspendent les animations ; une fin
de manche les retire. Les poses de `easterEggPoses.ts`, les accessoires de
`easterEggScene.ts` et `easterEggRosterScene.ts`, les bulles FR/EN et les sons courts
restent exclusivement visuels ou sonores. Cartes, chaînes et mallette n’entrent jamais
dans les projectiles, l’inventaire ou les ressources ramassables. Les 114 motifs de
`easterEggGestures1.ts` à `easterEggGestures5.ts` reçoivent une posture et une cadence
propres à chaque série ; les 160 poses intermédiaires sont distinctes. Les accessoires
utilisent les matériaux non éclairés de l’arène et suivent les mains du rig. Les
esquisses, lettres, rubans, feuilles et flacons vides ne composent aucun poème de Nen,
contrat, modèle ou ressource de préparation.

Seules les scènes terminées sont découvertes. Le compteur 0/4 et les touches sont
conservés localement, avec repli en mémoire si le stockage est indisponible. Les
conditions des secrets sont renouvelées à chaque manche. Les aperçus des scènes
découvertes tournent dans un duel séparé, silencieux et sans sauvegarde.
`easterEggs.test.ts` et `easterEggRoster.test.ts` couvrent le roster exact, les
conditions accessibles, les deux camps, les interruptions, les ressources, les commandes
et la persistance compatible avec les sauvegardes du premier lot ; `pnpm --filter
@black-whale/web test:easter-eggs` vérifie les boutons, les aperçus, le rechargement et
240 états de scène à 1440, 390 et 320 px. La collection reste au format local v1.

| Combattant | Geste 1 | Geste 2 | Geste 3 | Secret | | --- | --- | --- | --- | --- | |
Kurapika | Sous la manche | Un avertissement | Le pendule | Face à l’Araignée | | Hisoka
| Au bout des doigts | Approche donc | Équilibre précaire | La carte de trop | | Chrollo
| Le col du chef | À ton tour | Un marque-page ordinaire | La mauvaise page | | Benjamin
| Salut princier | Inspection de l’insigne | Appel des troupes | Un prince de trop | |
Tserriednich | Regard de collectionneur | Mains dans le dos | Dix battements | L’avis du
professeur | | Feitan | Plus haut que le nez | Moins de bruit | Pas une poussière | Le
regard suffit | | Saiyu | Je n’entends rien | Je ne dis rien | Je ne vois rien | Trois
mains seraient pratiques | | Theta | Une minute de cours | Reprenons depuis le début |
Vérification discrète | Le cours n’est pas fini | | Biscuit | L’œil de l’experte |
Profil avantageux | Juste un échauffement | Un éclat de trop | | Phinks | Survêtement
impeccable | Les deux épaules | Un, deux, trois… | Tu m’as fait perdre le compte | |
Franklin | Dix doigts, bien fermés | Faire de la place | Patienter | Travail de
précision | | Machi | Manche ajustée | À la bonne longueur | Pli net | Même les nœuds
sont sérieux | | Illumi | Pas un cheveu | Le regard fixe | Le compte est bon | Question
de famille | | Kalluto | Un pli du kimono | Derrière l’éventail | Un simple pliage | Le
pliage s’incline | | Bonolenov | Bandages en place | L’oreille du danseur | Trois petits
temps | Le quatrième était en trop | | Shizuku | Bien voir | Il me manque quelque chose
| Un peu de rangement | Qu’est-ce que je cherchais ? | | Hinrigh | La tenue du
négociateur | On peut discuter | Pile ou face | Elle n’a pas bougé | | Mizaistom |
Cravate réglementaire | Veuillez patienter | Note de service | À qui appartient ce
ticket ? | | Leorio | Mise au point | Une seconde ! | Où est-ce passé ? | Ah, le voilà…
| | Hanzo | Réflexion au sommet | Pose de ninja | Le pas silencieux | Qui a fait ce
bruit ? | | Rihan | Première hypothèse | Changer d’angle | Analyse en cours |
Informations insuffisantes | | Zakuro | Poignet propre | Une affaire à régler | Le
flacon vide | Toujours vide | | Melody | À l’écoute | Tout doucement | Un air pour soi |
Une révérence de trop | | Basho | Le temps d’un vers | Le geste du poète | Trois lignes
à trouver | La rime attendra | | Camilla | Priorité aux ongles | L’invitation royale |
Une patte, rien de plus | Finalement, non | | Halkenburg | Tenue de cérémonie | La main
sur le cœur | Le bulletin | Un vote bien plié | | Gel | Une mèche en place | Le poignet
souple | Le nœud de la ceinture | Un rythme sinueux | | Lynch | Prête à discuter | Alors
? | Je t’écoute | Ça devient long | | Luini | Présentable | Par ici, peut-être | Un
regard au coin | Il n’y a personne | | Bill | Veste de garde | Ça va aller | Une feuille
ordinaire | Accrochée à la manche | | Furykov | Le menton du spécialiste | Inspection
visuelle | Quatre détails | Et moi, alors ? | | Cluck | Le chapeau d’abord | De quel
côté ? | Courrier en attente | L’adresse est à l’intérieur | | Beyond | La barbe de
l’explorateur | Vers le large | Une carte sans destination | Le nord était en bas | |
Longhi | La manche du témoin | Simple poignée de main | Une feuille vierge | Plus
d’encre | | Musse | Poignet de service | Rapport silencieux | Un hibou sur papier |
Veille prolongée | | Padaille | Main naturelle | Les articulations | Bien alignés | Pas
cette main-là | | Sayird | Uniforme de garde | Un petit signe | Tendre l’oreille | Le
mémo échappé | | Terebellum | Les deux paumes | À bonne distance | Un carré parfait |
L’autre manche | | Voconte | Les revers du guide | C’est par là | Bonne hauteur | Après
vous… | | Yokotani | La cravate du règlement | Le règlement prévoit… | Registre
ordinaire | À remplir en trois exemplaires |

## Chaînes de Kurapika

`kurapikaChainModel.ts` réutilise les maillons creux de `tour/chainTipKit.ts`
et les cinq embouts de `tour/chainTips.ts`, avec leurs matériaux et proportions.
Les maillons alternés suivent une courbe depuis le doigt de la main droite ;
`kurapikaChainHand.ts` adapte le bras à la cible après la pose des deux combattants.
Les poses sont relues à chaque frame, y compris après reconstruction du modèle.
Le torse nommé de `tour/humanTrunk.ts` fournit le point de contact réel.

`kurapikaChainMotion.ts` suit les frames du coup pour le déploiement et le retour.
Chain Jail et Steal Chain restent attachées tant que leur état de jeu persiste ;
Holy Chain peut coexister sur un autre doigt et Judgment Chain laisse une seule
lame implantée. Les géométries partagées sont libérées une seule fois à la fermeture.
`kurapikaChains.test.ts` couvre ces contrats ; `ui-tests/kurapika-chains` expose
le rendu de production avec les cinq chaînes, les deux côtés et une lecture animée.

`fightLessons.test.ts` et `clashLearning.test.ts` vérifient les quinze exercices
historiques ; `fightAdvancedLessons.test.ts` couvre les cinq situations ajoutées.
La validation utilise les états et contacts réels du moteur ; seul le retour au Ten demande de
relâcher les commandes et de patienter. `tests/fighting-lessons.spec.ts`
vérifie les parcours des quatre personnages, la pause et le petit écran.
`fightPoseClock.test.ts` couvre durée des réactions, hitstop, contacts et cadence.
`node apps/web/scripts/check-fighting-motion.mjs` produit la planche de contrôle des
24 attaques, en préparation/contact/récupération et dans les deux orientations.

## Easter Eggs des fonds de stage

`stageBackgroundShipScenes.ts` et `stageBackgroundRoyalScenes.ts` composent les
33 décors séparément. Chaque lieu choisit ses présences, positions et rythmes :
aucun public ni aucune affiche n’est imposé. Les ressources graphiques et profils
possibles restent dans `stageBackgroundShip.ts` et `stageBackgroundRoyal.ts`.

La soute associe une ombre au hublot, un pochoir sur une caisse et une araignée
cachée. Au casino, un chat déambule parmi les jetons et une carte oubliée.
Le tribunal possède une horloge, une marque au sol et des papiers qui s’envolent
au verdict. La chambre funéraire garde quatorze veilleuses et un sceau discret.
Le cinéplexe glisse une carte dans sa projection ; un échiquier royal perd son
roi à la fin du duel ; Oito et Woble partagent un mobile, sans affiche ajoutée.

`stageBackgroundItems.ts` assemble caméos, objets trouvés, images sur cinq supports
et scènes animées : animaux, mécanismes, apparitions. Les objets peuvent rester
immobiles, rouler, pivoter ou dériver ; leurs supports sont des caisses, tables
ou garde-corps. Les animations ont des cycles propres ou répondent à un impact
ou au verdict, uniquement dans la présentation. Les caméos sont des choix arcade
qui n’affirment pas les positions canoniques des personnages dans la visite.

Cette couche est ajoutée après le calcul du couloir de combat et ne modifie
ni collision, ni aura, ni ressource, ni règle du duel. Un combattant présent est
remplacé dans le public par un passager. Les mouvements réduits figent les scènes.
Les descriptions françaises et anglaises suivent les éléments réellement choisis.
Les ressources privées sont libérées sans détruire les géométries humaines communes.

`stageBackground.test.ts` vérifie les 33 compositions distinctes, les variantes
de public et d’images, les événements, les mouvements réduits, le placement,
les doublons, l’absence de mutation et la libération des ressources.
`node apps/web/scripts/check-stage-backgrounds.mjs` pilote l’horloge de la scène de
production pour capturer apparitions, réactions aux impacts, verdict et mobile.
`scripts/check-fighting-stages.mjs` capture l’ensemble des terrains ;
`FIGHT_STAGES_WIDTHS=1100 FIGHT_STAGES_VIEWS=normal` permet une revue ciblée.

## Collisions et gestes de référence

Les volumes du laboratoire sont dessinés par `fightCollisionScene.ts` dans le
plan 3D du combat. Ils partagent la caméra, le zoom, le cadrage et les conversions
`fightCoordinates.ts` des personnages. `fightCollisionBoxes.ts` reprend les volumes
logiques du moteur et leur applique la même interpolation que le corps. Les volumes
ne dépendent plus de pourcentages CSS ; leurs tailles, les portées et les règles de
touche restent celles du moteur. Cyan/violet désignent les corps, rouge une frappe
active, orange un projectile. Gyo révèle les projectiles de Nen cachés ; En n’affiche que les contacts accessibles à son champ.
Les volumes sont réservés à l’entraînement, ignorent le brouillard et réutilisent
leurs géométries jusqu’à la destruction de la scène.

Les douze attaques directionnelles de Kurapika, Hisoka, Chrollo et Benjamin ont des
préparations, contacts et récupérations propres. `fightHandedPose.ts` conserve
l’anatomie de la main droite pour les chaînes et le livre lors d’un changement de
côté. Les poses de contact restent synchronisées avec les frames actives ; les
appuis au sol sont contrôlés pour les deux orientations.

`fightCollisionScene.test.ts` vérifie les volumes, leur interpolation, la perception
des projectiles, la projection et le nettoyage. `node apps/web/scripts/check-fighting-contact.mjs`
contrôle la scène de production à 1440, 844, 390 et 320 px, avec un écran simulé à
forte densité. `node apps/web/scripts/check-fighting-motion.mjs` capture les 36 gestes
dans leurs trois phases et les deux orientations.

## Replays et diagnostic de réactivité

Les replays de matchs, le journal des commandes, les scénarios de référence et
le protocole de mesure sont décrits dans [REPLAYS.md](./REPLAYS.md).

## Combats de référence et caméra dynamique

Les seize routes, les exercices de défense, les règles de cancel et le cadrage
dynamique sont documentés dans [COMBAT.md](./COMBAT.md).

## Cinématiques de victoire

Les scènes de dix secondes d'Hisoka, Chrollo, Kurapika, Feitan, Phinks, Franklin,
Benjamin, Tserriednich, Leorio, Halkenburg, Camilla, Kalluto, Machi et Shizuku
se déclenchent après le verdict avec le vaincu et le décor du match courant.
Leur intégration, leur cycle de vie et leurs vérifications sont décrits dans
[victory/README.md](./victory/README.md).
