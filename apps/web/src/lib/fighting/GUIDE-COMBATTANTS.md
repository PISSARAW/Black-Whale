## Modèles de Hatsu partagés avec la visite

`visitHatsuModel.ts` appelle les constructeurs de la visite référencés par
`nen/archive-models.ts` : Blinky, Jupiter, Cat’s Name, Pain Packer, Predator,
Secret Window (Musse et Benjamin), Stealth Dolphin, Biohazard et Skill Hunter.
La poupée de papier et les symboles Sun and Moon utilisent aussi les constructeurs
de la visite ; `visitHatsuMarks.ts` prépare les marques pour les objets de combat.
Les chaînes passent par `kurapikaChainModel.ts` et `tour/chainTipKit.ts` ;
Remote Punch partage `tour/emittedFistModel.ts`.
Les gardes LSDF utilisent déjà `tour/apparitionLsdfView.ts`.

Le combat ne redessine pas leur anatomie : il adapte uniformément leur taille,
leur ancrage et leur orientation. Les articulations nommées restent animables
après regroupement des maillages statiques : mains du chat, ailes de Biohazard,
feuillets et signet du livre. Jupiter reste dans le volume de son projectile.
Les apparitions privées restent privées dans la vue P1, y compris après copie.
Les géométries et matériaux propres à chaque apparition sont libérés au retrait,
à la reconstruction d’un combattant et à la fermeture de la scène.

Les pouvoirs sans modèle équivalent dans la visite conservent leur représentation
spécifique ; une bête gardienne passive ou le modèle d’un autre Hatsu ne les
remplace pas. Cette couche ne modifie ni coûts, ni dégâts, ni conditions des Hatsu.
`visitHatsuModel.test.ts` couvre échelle, animations, visibilité, copie et nettoyage.

`remainingVisitHatsuScene.ts` raccorde également le téléphone et les antennes de
Black Voice, le papier et le stylo de Moonlight Act, le bâton de Saiyu, le
bras-serpent de Gel, la flèche de Halkenburg et la seconde bête personnelle de
Tserriednich. Les accessoires suivent le squelette animé ; les pages et prêts
utilisent l’identité du Hatsu exécuté, avec les conditions existantes. Le contrat
ne passe à sa version signée qu’après acceptation effective des deux parties.
La seconde bête accompagne uniquement la vue P1 de sa propre vision/divergence,
sans révéler la vision adverse ni matérialiser une bête gardienne passive.

Bungee Gum déforme le maillage de la visite sur la liaison réelle, avec la même
courbure et la même visibilité par In/Gyo. En montre seulement un contact neutre. La carte jaune de Cross Game, les
menottes redevenues ordinaires de Biohazard, les flûtes ramassables, les oiseaux
de préparation et le noyau de Rising Sun utilisent leurs constructeurs communs.
Les ailes suivent le vol ; le filament de contrôle de Cluck ne paraît que sous
Gyo. La flûte d’un emprunteur exige toujours un instrument réellement équipé.
Les effets de flèche et de bête personnelle restent purement visuels : aucune
collision, portée, prédiction, blessure ou condition d’activation n’est ajoutée.
`remainingVisitHatsu.test.ts` couvre les copies, les transitions, la perception,
les animations, l’absence de mutation de la simulation et la libération 3D.

## Objectif de démo locale

La recette de référence a été étendue aux quarante personnages jouables :
[finitions, chorégraphies et apprentissage du roster](./ROSTER_QUALITY.md).

- **Contrôles** : clavier P1/P2 configurable dans Commandes, sauvegarde locale,
  deux manettes standard, fusion des périphériques et relâchement des commandes
  lors d'une déconnexion, d'une perte de focus ou d'une édition des touches.
  Les raccourcis affichés des quarante personnages suivent les touches configurées.
  O projette ; F3 commande l'arène pour P1. P met en pause ; F10 commande l'arène
  pour P2. Les touches avancées du Nen et des Easter Eggs restent réservées.
- **Manettes** : stick/croix pour les directions ; boutons A/B/X/Y pour léger,
  lourd, Hatsu et tir ; LB/RB pour garde et aura ; LT/RT pour projection et ultime ;
  Start pour lancer/pause ; Back pour parler ; L3/R3 pour arène et Gyo. Le Hatsu
  part au relâchement de X. Une nouvelle manette doit repasser au neutre avant
  de piloter le combat. Les manettes sans mapping standard sont signalées.
- **Mouvements et contacts** : six attaques normales et trois attaques directionnelles avec une chorégraphie personnelle pour chacun
  des quarante combattants ; la pose de contact tient pendant les frames actives.
  Chrollo garde le livre et Kurapika sa main de chaîne du côté anatomique droit en changeant de côté. Les réactions
  utilisent la durée réelle du stun, y compris les impacts courts et les coups
  successifs ; elles restent figées pendant le hitstop. La marche conserve sa
  cadence liée à la distance quand le rendu descend à 20 Hz.
- **Apprentissage** : vingt exercices FR/EN depuis « Apprendre le Nen » : Ren, Ken,
  Zetsu, Gyo, Ryu, Ko, Emperor Time, rappel de Bungee Gum, Double Face et Secret
  Window. Cinq situations complètent ces bases : anti-air, déprojection, confirmation,
  défense au coin et interruption d’une préparation de Phinks. Ils valident les
  états et effets réels du moteur, sans progresser pendant
  la pause. Le Zetsu compte uniquement l’aura récupérée en Zetsu. Chaque exercice
  peut être relancé ou quitté vers le laboratoire libre. Les outils du laboratoire
  sont masqués pendant un exercice pour préserver son scénario.
- **Limites de recette** : manettes standard simulées dans le navigateur, pas de
  validation matérielle sur une manette physique. Les mesures de latence matérielle,
  l’équilibrage par des joueurs externes et le réseau compétitif restent à réaliser.
  Ce lot améliore une démo locale ; il ne constitue pas une validation de niveau AAA.

`fightControls.test.ts` couvre les changements de touches, les conflits, les fronts
bouton, la dérive des sticks et les pertes de focus. `tests/fighting-controls.spec.ts`
vérifie le jeu compilé avec deux manettes simulées et le clavier configuré.
Ces tests ne constituent pas une mesure de latence sur une manette physique.

## Contrat

- `roster.ts` décrit les combattants disponibles et leur identité visuelle.
- Le roster jouable compte quarante personnages. Il exige au moins un atout
  canonique utilisable en affrontement : aptitude martiale, arme, Hatsu offensif,
  défensif ou tactique, ou pouvoir conceptuel activable pendant le combat. Une bête
  gardienne passive, non maîtrisée par son prince, ne suffit pas à rendre ce prince
  jouable. Les pouvoirs qui exigent une préparation incompatible avec un duel sont
  exclus selon la même règle. Silent Majority en a été retiré pour cette raison :
  sa malédiction exige dix suspects à portée et son utilisateur, anonyme, n'a
  aucune aptitude martiale connue ; il reste présent dans la visite et l'enquête.
- Kurapika, Hisoka, Chrollo, Benjamin, Tserriednich, Feitan, Saiyu, Theta, Biscuit,
  Phinks, Franklin, Machi, Illumi, Kalluto, Bonolenov, Shizuku, Hinrigh, Mizaistom,
  Leorio, Hanzo, Rihan, Zakuro, Melody, Basho, Camilla, Halkenburg, Gel, Lynch,
  Luini, Bill, Furykov, Cluck, Beyond, Longhi, Musse, Padaille, Sayird,
  Terebellum, Voconte et Yokotani satisfont ce contrat.
- Chrollo possède un véritable état de **Bandit’s Secret** (`chrolloBook.ts`) :
  pages conservées, page ouverte dans la main droite et un seul signet **Double Face**.
  L’arsenal initial est celui du duel contre Hisoka : Sun and Moon et Black Voice ;
  ce choix ne suppose pas que Black Voice soit encore disponible sur le navire.
  **L** utilise la page ouverte, ou celle au signet si le livre est fermé ;
  **avant + L** termine un vol préparé : Hatsu observé, questions effectivement
  répondues et paume de la victime sur la couverture dans la limite d’une heure ;
  **arrière + L** ouvre la page suivante ; **bas + L** place le signet et ferme
  le livre, rouvre un livre fermé, ou retire le signet d’une page ouverte déjà marquée.
  **H** utilise la page au signet. Une page ouverte et une page au signet peuvent
  être actives ensemble. Fermer le livre libère les mains.
  Les actions de livre durent 16 frames au total, sans coût, déplacement, frappe
  ni annulation gratuite ; elles restent impossibles sous étourdissement.
  Changer une page coupe ses effets continus, sauf si le signet la maintient.
  Sun and Moon garde ses marques posthumes : L pose le Soleil à gauche ;
  H pose aussi le Soleil si le livre est ouvert, et la Lune à droite uniquement
  si le livre est fermé. Deux contacts sur une cible représentent la rencontre
  des marques ; charge et puissance restent réglées pour le duel.
  Black Voice transporte le téléphone original de Shalnark et ses deux antennes
  matérielles : aucune page acquise ne les conjure. L'implantation libère la main
  qui tenait l'antenne ; le téléphone associé permet ensuite les ordres d'arrêt,
  approche, recul et attaque, ainsi que la vue transmise par les yeux du sujet.
  Le contrôle dure jusqu'au retrait de l'antenne, à la mort du sujet ou à la perte
  de la page. L'objet implanté demeure réel lorsque le Nen cesse. Livre, téléphone
  et antenne respectent les mains disponibles ; dépôt, ramassage et nombre de
  pièces sont conservés, sans reconstitution gratuite à la manche suivante.
  Les ordres déjà donnés sont autonomes ; ranger le téléphone ne libère pas la cible.
  L'auto-manipulation est exécutable en duel K.-O. contre un seul ennemi visible :
  antenne sur soi, téléphone original, mission autonome sans annulation volontaire.
  La fin de mission conserve au moins deux jours simulés de douleurs et de faiblesse,
  même entre les manches, pendant le hitstop et Cat’s Name. Le corps n'ajoute pas
  les événements de la mission à ses souvenirs conscients. Coûts et multiplicateurs
  restent des réglages de duel ; les missions contre plusieurs ennemis restent ouvertes.
  Le vol désactive le Hatsu adverse même quand sa page
  est refermée. L’entretien et la paume sont des commandes réelles ; observer le
  Hatsu puis frapper ne suffit pas. Les conditions supplémentaires inconnues de Double Face ne sont pas
  inventées. Le HUD, le livre à droite, le livre fermé à la ceinture et le ruban
  rendent les états visibles. Livre et vols repartent à zéro à la manche suivante.
  Les commandes fonctionnent aussi en versus local et au tactile.
  Gallery Fake permet aussi le repérage des copies depuis le contact de la main
  gauche avec l'original (`gallerySense.ts`). Le relevé privé reste daté après
  interruption ; il ne dévoile que les positions et contacts dans les volumes
  réellement copiés. Les originaux humains et les appareils portés suivent leurs
  corps effectifs, y compris lors d'un relais d'équipe. L'ouverture du livre et
  les gestes historiques utilisent les mains réellement disponibles. Voir
  [l'extension détaillée](../../../../../docs/clash-arsenal-integral.md).
  Les outils ramassés et leurs pièces détachées conservent la provenance de leur
  matière Nen : flûte, aiguilles, balles, feuilles et objets retenus ne deviennent
  pas permanents par ramassage ou stockage. Les réserves, prévisions, replays et
  séquences de Cat's Name suivent la même disparition matérielle.
- Feitan mémorise les PV effectivement perdus pendant la manche (`feitanPain.ts`).
  Après une blessure, L revêt Pain Packer sans soin ni frappe ; H libère le soleil
  fixe de `feitanSun.ts`. Les blessures engagées augmentent la chaleur, le rayon et
  la durée, puis sont dépensées. L’armure protège de la chaleur, jamais des coups.
  Les valeurs, la dépense des blessures et la séparation L/H adaptent le manga au
  duel. La chaleur atteint les corps dans son cercle, traverse la garde et laisse
  fuir sans hitstun. Un soleil marque au plus un point par cible ; la Tour conserve
  sa victoire aux points, l’entraînement ne termine pas sur un K.-O. Zetsu et le vol
  du Hatsu dissipent l’armure et le soleil. `feitanScene.ts` dessine l’habit sur le
  rig et le périmètre de chaleur dans le monde ; le HUD affiche la douleur et l’état.
  L’armure de `tour/painPackerModel.ts` est commune à la visite et au combat.
  `painPackerRig.ts` suit les articulations des manches, de la capuche et du manteau,
  puis restaure les parties masquées du porteur quand l’armure disparaît ou change de rig.
- Les autres Hatsu ont des effets propres : Three Monkeys scelle les sens, le corps naturel de Biscuit renforce attaque et défense, tandis que
  LSDF apporte sa réponse défensive ; Sweet Home transfère les blessures.
- `fightStyles.ts` donne à chacun sa distance, son tempo, ses priorités d'IA et
  ses réglages de coups ; `normalFightMoves.ts` traduit ce profil en gestuelle.
- Biscuit commence sous sa petite apparence. **L sans direction** révèle son corps
  naturel, adulte et massif, jusqu'à la fin de la manche : aucun délai de six
  secondes, coût d'aura, coup d'activation ou effet copiable par Skill Hunter.
  `biscuitFormAction.ts` porte cette action corporelle et `biscuitFigure.ts` sa
  silhouette de combat. Les multiplicateurs de force et de résistance restent un
  équilibrage arcade. Cookie reste hors du duel ; avant + L est un « Direct du
  maître », sans massage offensif. La manche suivante rétablit la petite forme.
  `biscuitCamera.ts` cadre les deux silhouettes selon la largeur de l’arène, en
  gardant le corps naturel entre le HUD et les commandes tactiles.
- Les corps, visages, coiffures et costumes viennent du rig partagé de la visite
  (`tour/humanFigure.ts`) et des ressemblances déclarées dans `appearance.json`.
- `engine.ts` est le moteur pur : simulation déterministe à 60 images/s, mouvement,
  garde, impacts, aura, IA et verdict.
- `frameData.ts` décrit les phases de chaque coup en frames, ses boîtes, ses stuns,
  son hitstop, son recul et sa fenêtre de buffer.
- `movesets.ts` et les fichiers `movesetWaveOne*` donnent à la première vague
  (Kurapika, Hisoka, Chrollo, Benjamin, Tserriednich, Feitan, Saiyu, Theta,
  Biscuit et Phinks) quinze coups identifiés : six normales, trois command normals,
  quatre techniques, une projection et un finisher conditionnel. Chaque fiche
  expose aussi sa mécanique propre et au moins trois routes courtes.
- La deuxième vague applique le même contrat à Franklin, Machi, Illumi, Kalluto,
  Bonolenov, Shizuku, Hinrigh, Mizaistom, Leorio et Hanzo.
- Bonolenov utilise trois pièces distinctes de **Battle Cantabile**. L prépare
  Prologue pendant 60 frames sans frappe ni bonus global, puis matérialise une
  tenue guerrière et une lance ; →+L frappe avec cette lance seulement après
  la préparation. La danse et sa musique sont rendues par le corps aux orifices
  découverts ; déplacement volontaire pendant la préparation, garde, saut,
  blessure ou entrave l’interrompent. ←+L cesse volontairement les pièces.
  H et U engagent chaque fois une nouvelle danse de 90 frames pour **Jupiter** :
  la sphère géante apparaît autour du danseur, poursuit le corps réel de la cible,
  puis utilise les collisions et dégâts ordinaires du moteur. Elle disparaît si
  la source musicale est interrompue ou si la cible sort de son rayon de 58 unités.
  Cette portée est spatiale : se couvrir les oreilles n’annule pas la sphère.
  ↓+L prépare **Metamorphosen** pendant 45 frames : un échange parlé avec le
  modèle est exigé avant de prendre son apparence. À proximité, T et V (ou les
  boutons Parler des deux joueurs) fournissent les deux voix ; une IA disponible
  peut répondre au joueur. Le temps passé à moins de 18 unités du modèle est
  compté dans ce duel, y compris auprès de ce modèle devenu inconscient ; son
  inconscience ne remplace jamais l’échange parlé préalable. La durée acquise
  est figée au début de la préparation et la forme expire sans se prolonger
  toute seule. Seul l’adversaire fournit un modèle ; aucune rencontre historique
  n’est présumée. Apparence, statistiques et pouvoirs restent séparés : aucune
  capacité du modèle, invulnérabilité ou nouvelle collision n’est copiée.
  Zetsu, épuisement, sceau ou vol dissipent les pièces ; chaque manche efface les
  modèles appris. Les copies n’obtiennent pas les orifices corporels nécessaires
  à la musique ; Steal Chain peut retenir le pouvoir sans charger un Dolphin
  inutilisable ni verrouiller Emperor Time. Coûts (40/55/30 aura), préparation,
  rayon sonore, dialogue, durée maximale de poursuite (180 frames), sphère
  indépendante du corps et collisions fixes sont des adaptations explicites au
  duel. Aucune limite de taille ou acquisition de modèle supplémentaire n’est
  inventée. `battleCantabileAction.ts`, `battleCantabileFrame.ts`,
  `battleConversation.ts`, `jupiterFlight.ts` et `bonolenov.test.ts` portent ces
  règles ; `ui-tests/bonolenov` et `scripts/check-bonolenov.mjs` vérifient le rendu.
  La [révision du combat et ses références vidéo minutées](./BONOLENOV_COMBAT.md)
  détaille les appuis alternés, les pivots et l'estoc de la main droite. Les
  orifices restent découverts entre les coups ; leur chant synthétisé suit aussi
  les frappes et les déplacements, puis s'éteint au repos ou sur interruption.
- Leorio fait exception au format de quinze coups : dix coups physiques ordinaires
  et un seul Hatsu attesté, le poing transmis par une surface (chapitre 325).
  `leorioMoveset.ts` retire les variantes médicales, la double émission et le finisher.
  L (avec ou sans direction) et U déclenchent la même frappe au sol, pour 40 aura.
  `remotePunch.ts` fixe le point de sortie au contact du sol, limite la portée et
  fait voyager l’aura sous la surface sans collision avant la sortie du poing.
  Le délai, la portée et les dégâts sont des réglages arcade ; aucune poursuite
  automatique, onde diagnostique ou condition de faible santé n’est attribuée au manga.
  `keyPosesLeorio.ts` anime la frappe du sol et `remotePunchScene.ts` dessine le
  poing émis qui monte puis se rétracte. La garde, la parade et l’esquive restent actives.
- Hinrigh transforme deux paires de **menottes réelles** avec Biohazard (ch. 390–391).
  L touche une paire portée et la transforme pendant 18 frames, sans frapper.
  Le pigeon conserve la fonction de l’objet : un contact sur une cible libre au
  sol referme les menottes, sans dégâts, points, knockdown ou Zetsu. Garde, saut,
  relevée invulnérable et frappe active empêchent la capture. Une frappe repousse
  ou détruit le pigeon ; son métal renforcé arrête les balles ordinaires, tandis
  que les projectiles de Nen et les autres attaques peuvent l’endommager.
  Un projectile intercepté ne frappe pas aussi le corps protégé.
  La capture dure au plus 48 frames et cesse sur blessure, puis accorde 90 frames
  contre une nouvelle capture. Une blessure de suivi détruit la paire ; à la fin
  du délai, elle reste ouverte au sol. Approcher à trois unités la récupère.
  ↓+L rappelle les pigeons libres ; ouvrir et récupérer des menottes déjà fermées
  exige le contact (quatre unités), sans transformation à distance. Un pigeon
  expiré ou privé du Nen redevient l’objet réel et tombe. Des menottes déjà fermées
  restent physiques même si leur propriétaire entre en Zetsu, jusqu’à la libération.
  Le stock de deux objets, les 20 aura, la préparation, la trajectoire horizontale,
  la résistance de 12, les cinq secondes d’autonomie et les durées de capture sont
  des réglages de duel, pas des limites affirmées du manga. L’épuisement de l’aura
  et le retour à l’objet sont expliqués au chapitre 398. Chaque manche rétablit le stock.
  Chrollo et Stealth Dolphin doivent disposer de leurs propres menottes : le vol
  du Hatsu ne copie aucun équipement. U lance un couteau réel sans coût d’aura,
  adaptation martiale. Aucun bonus personnel, faux serpent, mur de créatures,
  projectile de Nen ou finisher « Ménagerie » ne remplace Biohazard.
  `biohazard*.ts` porte l’inventaire, la transformation, les collisions et la capture ;
  `FightBiohazardStatus.svelte` affiche chaque objet et le temps de capture restant.
- La troisième vague couvre Rihan, Zakuro, Melody, Basho, Camilla, Halkenburg, Gel,
  Lynch, Luini et Bill.
- Illumi sépare Needle People et le remodelage physique (`illumiState.ts`,
  `illumiAction.ts`, `illumiFrame.ts`). **L** engage 40 aura dans une aiguille
  spéciale et tente une implantation dans le crâne : le volume de contact doit
  atteindre la tête réelle ; toucher seulement le torse, manquer, être bloqué,
  paré ou esquivé ne crée aucun contrôle (`illumiImpact.ts`). Une cible déjà
  sous contrôle absolu ne peut pas être réattribuée. Les aiguilles ordinaires
  de U restent des armes physiques, sans manipulation automatique.
  L’implantation porte une consigne : **Reste** par défaut ; **avant + L** prépare
  ou ordonne **Approche**, **bas + L** **Éloigne-toi**. Répéter L sur sa marionnette
  ordonne de rester, sans payer une nouvelle implantation. Les ordres annulent
  les commandes personnelles de mouvement, garde, attaque et Nen ; ils n’imposent
  aucun Zetsu, drainage d’aura, rafraîchissement de hitstun ou libération après
  deux secondes. Une aiguille est représentée par marionnette ; le duel ne fournit
  qu’un adversaire, sans affirmer une limite canonique d’une seule victime.
  Needle People détruit l’autonomie de la victime : consommer l’aiguille avec
  Predator, ou fermer une page copiée, ne guérit pas ses séquelles. Le corps reste
  incapable d’agir librement pour la manche. Les corps et les aiguilles repartent
  à zéro à la manche suivante ; épuisement mortel et handicap permanent hors
  combat ne sont pas simulés. Ces consignes simples et cette limite de persistance
  sont des adaptations de duel. L’aiguille de conditionnement de Killua et la
  manipulation des cadavres ne sont pas confondues avec cette implantation.
  **Arrière + L** prépare un visage remodelé pendant 30 frames pour 20 aura,
  sans frappe, soin, esquive ni bonus défensif. Mouvement ou blessure interrompt
  la préparation ; répéter la commande retire les aiguilles et le déguisement.
  `illumiFigure.ts` modifie le visage et montre les aiguilles physiques ; les
  valeurs de combat et les volumes corporels restent identiques. Le prix et
  la préparation du déguisement sont des réglages arcade, pas des chiffres du manga.
  Le finisher « Contrôle total » a été retiré (`illumiMoveset.ts`).
  Skill Hunter et Stealth Dolphin exigent leurs propres aiguilles réelles ;
  le vol ne transfère aucun équipement. Le panneau **Aiguilles physiques portées**
  permet de préparer un stock avant le duel, indépendamment du Hatsu copié. `FightIllumiStatus.svelte` affiche la consigne,
  l’implantation, les séquelles et la préparation du déguisement ; l’IA tente
  l’implantation au contact puis conserve ses coups physiques.
- Rihan étudie personnellement **un Hatsu précis** avec L (`predator.ts`).
  Seules les manifestations actives qu’il voit entrent dans son catalogue ; In
  exige Gyo, une information rapportée ou un simple indicateur de Hatsu aperçu ne
  suffit pas. Avant/arrière + L change d’enquête et recommence la fiche ; bas + L
  l’abandonne. La fiche (`predatorSheet.ts`) a cinq lignes, chacune remplie par ce
  que Rihan voit lui-même : **déclencheur** (une apparition survenue pendant son
  observation, même s’il encaissait le coup à ce moment — une manifestation déjà
  active avant l’observation ne le documente pas), **cible**
  (manifestation et utilisateur à vue ensemble), **portée** (tenue malgré un écart
  entre combattants qui varie de 6 unités), **conditions** (tenue pendant qu’un des
  deux combattants change d’état : attaque, saut, garde, choc) et **comportement**
  (180 frames d’observation cumulée). Fiche complète, Predator part seul la frame
  suivante pour 40 aura (dès que l’aura est disponible) : le joueur ne choisit ni
  le moment ni la créature, et le contre vise toujours la manifestation étudiée —
  jamais de « mauvais Predator » aléatoire. La durée, le coût, le déplacement et
  la dissipation du chasseur en un coup sont des adaptations de duel, sans
  prétendre simuler toutes les déductions du manga.
  `predatorPrey.ts` limite la prédation aux manifestations prises en charge,
  notamment Bungee Gum, Hanzo Skill 4 et Rising Sun : elle retire uniquement la
  manifestation étudiée, sans dégâts au corps, point, Zetsu adverse ou bonus
  défensif. Les autres Hatsu restent utilisables. Les coups renforcés et émissions
  simples ne constituent pas des proies ; les gardes LSDF invulnérables ne sont pas
  automatiquement contrés. Le chasseur peut être détruit avant capture, sans
  contrecoup de réussite. `predatorScene.ts` réutilise la forme attestée contre
  Salé-salé, commune à la visite et au Nendex, comme référence visuelle du duel ;
  cela ne définit ni une anatomie universelle ni un contre universel.
  Une capture réussie prive **son utilisateur** de tout Nen pendant **48 heures
  simulées**, soit 10 368 000 frames, hitstop compris (`predatorSeal.ts`). Le prix
  persiste entre les manches et après fermeture du livre ou restitution de la
  capacité copiée ; les commandes Nen, On et attaques chargées restent bloquées.
  Le combat physique continue. Un nouveau match réinitialise ce prix, comme les
  autres états du duel. Le HUD montre la technique ciblée, les cinq lignes de la
  fiche, la progression et le compte à rebours ; l’IA étudie et Predator part seul.
- Zakuro utilise son propre sang avec la perfusion réelle portée dès le début du
  duel (`blood-infusion` dans `preparationTypes.ts`). `bloodyMary.ts` sépare sang,
  poches, matière déployée et prise physique ; le Hatsu ne copie aucun matériel
  ni plaie du modèle. Le panneau de `FightBloodyMary.svelte` donne six commandes :
  ouvrir une plaie (2 PV et 1 aura), déployer la prise (3 unités et 12 aura),
  projeter au sol, explorer (3 gouttes et 8 aura), rappeler et perfuser.
  Le sang voyage réellement : esquive, garde ou Ren/Ken avec 30 aura peuvent
  empêcher la capture. Une prise immobilise le corps, sans étourdissement,
  silence ni Zetsu ; maintenir Ren/Ken pendant 24 frames permet de se dégager.
  La projection exige une prise maintenue au moins 30 frames et provoque une
  blessure physique et un knockdown ordinaires, avec le verdict et les transferts
  de dégâts communs. Une prise expire à 90 frames et cède si le lanceur est
  frappé, perd son Nen ou s’éloigne, ou si la cible reçoit une autre blessure.
  Ces délais, la résistance, les 6 unités disponibles, les 6 unités en poche,
  la portée et les dégâts sont des adaptations de duel déclarées. Une perfusion
  immobile transfère une unité en 120 frames, sans soin. Le rappel ne récupère
  que le sang effectivement déployé ; ni sang adverse, bouclier ni exsanguination.
  Les gouttes-yeux explorent indépendamment, se reforment après écrasement et ne
  donnent qu’une dernière position réellement observée à proximité. Leur durée
  est de 30 minutes simulées, dans les 30–40 minutes du manga, sans accélération
  en secondes de duel. `bloodyMaryScene.ts` dessine la perfusion, la prise et les
  gouttes ; `bloodyMaryFrame.ts` les fait avancer à l’horloge de combat. Les copies
  conservent les conditions matérielles et le prêt de Dolphin ne déploie qu’un lot.
  Une nouvelle manche réinitialise les réserves et les captures. L’ancien
  `bloodBoundFrames` est retiré, et Predator observe la matière réellement active.
- Basho dispose des trois compositions attestées des chapitres 68, 402 et 404 dans
  `FightBashoPoem.svelte` : poing incendiaire, réponse mensongère punie par le feu
  mortel, talisman contre les faibles esprits. `bashoPoem.ts` reconnaît les
  adaptations FR/EN proposées, sans interpréter les souhaits libres ou noter leur
  qualité littéraire. Les feuilles, le pinceau et l'encre sont physiques ; les
  copies du Hatsu n'en reçoivent pas gratuitement. Une feuille est consommée dès
  le début, les deux mains sont occupées et le mouvement, la garde ou une frappe
  interrompent l'écriture. Les papiers prêts restent distincts dans l'archive.
  Le poing exige un vrai contact, pas un coup de pied ou un projectile. Les
  questions exigent une parole audible et une réponse volontaire sur un fait
  représenté ; le silence et le texte libre ne sont pas jugés automatiquement.
  Le talisman exige une bande écrite et un contact, sans soin ou exorcisme de
  malédiction puissante. Les faibles esprits suivent le corps réellement visé.
  Trois feuilles, une seconde d'écriture, 25 aura, le feu de contact de 90 frames
  et la minute du talisman sont des réglages de duel. Les copies conservent
  les conditions du pouvoir et la durée de vie de leur support matériel ; les
  effets portent l'identité du lanceur pour le verdict. Les nouvelles manches
  réinitialisent ces préparations. Voir [l'extension détaillée](../../../../../docs/clash-arsenal-integral.md).

- Bill conserve ses dix coups physiques ordinaires et son Ken de garde du corps.
  `billMoveset.ts` ne garde qu’un Hatsu attesté : **Erigeron · Soutien** (chapitre 388),
  qui accélère la croissance d’un être vivant et peut favoriser le développement du
  Nen d’autrui, avec un effet faible sur les personnes non entraînées. Ce n’est ni
  un soin personnel, ni un bonus automatique d’attaque ou de défense.
  Le duel sans cible conserve L indisponible. En combat scénarisé, une graine réelle
  proche peut germer avec Erigeron ; cela ne soigne pas Bill et n’inflige aucun dégât.
  Les racines offensives/protectrices, floraisons et finisher
  à faible santé sont retirés. Les copies de Chrollo et de Stealth Dolphin conservent
  la même exigence de cible adaptée ; Erigeron demeure une capacité réelle et copiable.
  `billSupport.ts` et `hatsu/bill.ts` ne lui attribuent aucun effet de combat inventé.
- La quatrième vague ajoute Furykov, Cluck, Beyond, Longhi, Musse, Padaille, Sayird,
  Terebellum et Voconte.
- Longhi utilise un **contrat volontaire**, sans entrave sur touche ni finisher.
  L propose les clauses affichées dans `FightMoonlightPanel.svelte` ; seul le
  destinataire peut signer ou refuser. Silence, éloignement ou refus n’imposent
  rien. La signature exige deux personnages conscients, au sol et à portée des
  mains ; elle ne prend pas la forme d’un coup. Les commandes existent aussi
  pour le second joueur et au tactile ; l’IA décide uniquement pour elle-même.
  Le scénario de duel est une trêve de cinq secondes de combat, sans démarrer
  de coup, projectile ou technique. Déplacements, garde et Nen de base restent
  libres. Respecter le pacte accorde au destinataire **un usage de Moonlight Act**,
  proposé depuis le panneau sans remplacer son Hatsu personnel. Les deux parties
  encourent Zetsu si elles rompent la même clause. La semaine du chapitre 401
  compte une semaine de simulation, avec le temps restant conservé entre les manches ; aucun
  hitstun contractuel n’est appliqué. `moonlightContract.ts` porte les signatures,
  la durée, le prêt et la sanction ; `moonlightAction.ts` contrôle le démarrage
  effectif des commandes. Les clauses de cette trêve sont une adaptation explicite,
  pas un contrat montré au manga. Une nouvelle partie réinitialise prêts et sanctions.
  Le panneau propose un **catalogue fermé** (`moonlightClauses.ts`), jamais un
  éditeur libre : trêve mutuelle (5 s, un usage au destinataire), duel à mains
  nues (8 s, coups physiques sans aura chargée seulement, +20 d’aura à chaque
  signataire) et longue trêve (10 s, aucune attaque, +35 d’aura à chaque
  signataire). La touche L offre la trêve mutuelle. Toute l’entente — termes,
  durée, récompense, sanction — est copiée dans l’offre et affichée au
  destinataire avant signature ; la récompense ne touche que les signataires.
  Sous mains nues, l’IA continue de frapper à mains nues et ne lance rien d’autre.
- Yokotani utilise LSDF (chapitre 399) uniquement dans la **planque Heil-Ly**
  si **Morena est présente** et si son adversaire est déclaré **intrus en infraction**
  dans la préparation du duel. `fightEnvironment.ts` transmet ce scénario au moteur.
  L le présente à l’intrus et invoque sept gardes numérotés ; ils restent
  invulnérables, poursuivent la cible et l’escortent hors de la planque sans dégâts,
  points ni knockdown. L’expulsion termine la manche avec le verdict `expulsion`,
  sans animation de K.-O. ; en entraînement, le mannequin est replacé sans victoire.
  Les gardes disparaissent si Morena part ou si le lien de Nen est coupé.
  Yokotani lui-même reste vulnérable. La gravité supplémentaire des agressions
  augmente le niveau d’alerte, plafonné à cinq dans cette adaptation.
  `lsdf.ts`, `lsdfAction.ts` et `hatsu/yokotani.ts` portent ces règles ; `lsdfScene.ts`
  réutilise les gardes de la visite et montre Morena en arrière-plan.
  Le moveset conserve une seule technique LSDF, sans coup d’activation ni finisher
  offensif inventé. Les coups physiques ordinaires restent des abstractions arcade.
  Le coût d’aura et les vitesses de poursuite/escorte sont des réglages de duel.
