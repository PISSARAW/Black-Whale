## Déclenchement des Hatsu et poses de combat

- `hatsu/registry.ts` associe chaque combattant à un contrat `FighterHatsu`. Chaque
  Hatsu vit dans son propre module et reçoit les crochets de déclenchement, d'impact
  et de frame ; le Bungee Gum ne dépend donc plus de `engine.ts`.
- Hisoka distingue **L** (frappe qui attache sur contact non gardé), **→ + L**
  (rappel de la cible) et **← + L** (Hisoka se propulse vers la cible ancrée).
  Rappel et rebond exigent sa propre liaison tendue, attendent la fin du startup,
  ne frappent pas et s’interrompent sur un impact reçu. La liaison reste attachée
  une fois détendue ; Zetsu ou la perte du Hatsu la dissipe. **↓ + L** prépare au
  sol Texture Surprise sur le panneau plat de son vêtement : seul son aspect
  devient celui de la peau, sans soin, défense, esquive ni modification des
  collisions. Un contact reçu expose ce masque. Le support choisi, la préparation
  au sol et cette interruption sont des adaptations au duel. **H** exige une
  liaison et la consomme sur un coup réussi. `hisokaTechnique.ts` vérifie ces
  conditions à la commande et à l’activation ; `hisokaMoveset.ts` supprime les
  frappes des trois utilitaires. Les quatre gestes sont distincts dans
  `keyPosesHisokaSpecials.ts`. In cache réellement la liaison adverse jusqu’à Gyo.
- Furykov ouvre **Combo Master** avec L, sans frappe, déplacement ni protection.
  `comboMaster.ts` alerte immédiatement sur une attaque de Nen dissimulée déjà
  engagée contre lui ou sur une liaison cachée qui l’affecte ; aucun buffer ni
  action future n’est lu. Les projectiles ordinaires, le Nen visible et les tirs
  qui s’éloignent ou passent hors de sa hauteur ne déclenchent pas d’alerte.
  `FightComboMaster.svelte` affiche « ? » si la signature est illisible : dans
  cette adaptation, seul Gyo permet de la lire, sans dissiper In. La liste des
  personnes affectées ne reprend que les destinataires confirmés d’un effet
  représenté dans ce duel (actuellement Bungee Gum), jamais son auteur ni une
  victime future ; elle ne sonde pas les personnes hors arène. Zetsu, épuisement,
  sceau de On, vol du Hatsu ou mort dissipent la console. Une page copiée doit
  rester active ; la manche suivante repart sans console. Déchiffrage et fabrication
  sur plusieurs jours restent hors duel. Coût d’ouverture (40 aura), engagement
  et règle de lisibilité par Gyo sont des adaptations ; ses autres techniques
  restent martiales, sans bonus de dégâts ni esquive automatique.
- Cluck et Sayird combattent avec des coups martiaux chargés de Ren,
  sans transformer leurs Hatsu en effets offensifs inventés. L’absence de cible
  ou de préparation adaptée dans ce mode ne rend pas leurs pouvoirs inexistants.
- Beyond conserve ses quatorze coups physiques, dont quatre frappes chargées au
  Ren : leurs noms, gestes, puissance et coûts sont des adaptations de duel.
  L est explicitement une charge physique, distincte de son véritable Hatsu.
  Le finisher « Dernière frontière » et le seuil de santé sont supprimés ; H ne
  déclenche aucun remplacement, même avec un identifiant de coup périmé.
  `hatsu/beyond.ts` déclare une **malédiction sacrificielle réelle**, sous un nom
  descriptif : son nom officiel reste inconnu. Les chapitres 401 et 415 décrivent
  un porteur marqué à l’avance, une cible désignée et un déclenchement à la mort
  du porteur. Le duel ne représente pas cette préparation ; ni une frappe, ni les
  blessures ou la mort de Beyond ne la remplacent. Aucun contre posthume ou
  malus immédiat n’est ajouté. L’interface affiche son indisponibilité pour les
  deux côtés, tout en gardant la commande physique L jouable.
  Steal Chain retient `beyond:sacrificialCurse`, pas un coup martial. Son chargement
  dans Stealth Dolphin ne fournit ni porteur ni cible : l’usage reste bloqué,
  sans attaque de remplacement, dépense d’aura ou consommation de l’usage.
  Une page de Chrollo conserve le même prérequis, y compris au signet ; la gestion
  du livre reste possible. `beyondMoveset.ts`, `beyondCurse.ts` et
  `beyondCurseAction.ts` portent ces distinctions.
- Cluck conserve son **contrôle d’oiseaux**, attesté pour la livraison de bulletins
  de vote (chapitre 320), sans restriction canonique au courrier : les conditions
  et limites complètes restent inconnues. Le duel strict ne fournit aucun oiseau ;
  le scénario peut fournir un pigeon réel et un point de livraison.
  `hatsu/cluck.ts` déclare une capacité réelle retenable par Steal Chain sous
  l’identité `cluck:birdManipulation`, distincte de ses coups. Sans cible adaptée,
  l’usage de Stealth Dolphin reste bloqué, mais son chargement reste possible.
  Le HUD nomme le pouvoir et explique l’absence d’oiseaux ;
  aucune volée, protection, information partagée ou attaque d’oiseaux n’est inventée.
  Le vol ne scelle que ce Hatsu, pas ses techniques martiales après récupération
  de l’aura drainée. Retour de capacité et nouvelle manche lèvent la rétention.
- Little Eye reste un Hatsu réel de Sayird : il contrôle un petit animal réel
  (jusqu’à la taille d’un hamster) et transmet sa vue et son ouïe, sans agir sur
  une créature matérialisée par le Nen. Kurapika peut le retenir après drainage,
  sous l’identité `sayird:littleEye`, distincte des frappes martiales. Aucun animal
  cible n’est fourni en duel strict. En scénario, un animal réel fournit une
  observation distante ; le contrôle persiste même si l’utilisateur est inconscient.
  La boule d’aura voyage réellement : une couverture réelle de l’arène entre
  Sayird et l’animal l’arrête. Les seuls ordres sont se déplacer, regarder,
  rester et libérer — l’animal n’a aucune attaque. Le corps de Sayird reste
  frappable pendant le pilotage. Un projectile réel ou un coup bas (accroupi
  ou visant les pieds) qui balaie l’animal le blesse ou le tue, et le contrôle
  se perd.
  Dolphin conserve l’exigence d’un animal réel au moment de l’usage.
  Les coups de Sayird restent des adaptations martiales même quand Little Eye
  est retenu. La manche suivante rend la capacité à son propriétaire.
- Musse utilise **U** pour son pistolet ordinaire : une balle physique par pression,
  sans coût d’aura ni renforcement automatique par Ren, Ko ou un Hatsu. L’arme
  reste utilisable en Zetsu ou si son Hatsu est volé. Le modèle tient le pistolet
  en main droite, vise, produit un éclair au départ du tir puis le rengaine.
  **L**, avec ou sans direction, pose **Secret Window** par contact (chapitre 373),
  y compris sur un bras en garde, sans dégâts, stun, recul, points ou bonus défensif.
  Hors de portée, pendant une invulnérabilité ou après interruption du geste,
  aucun hibou n’est attaché. Une esquive effective empêche le contact.
  Un seul hibou suffit pour la cible du duel ; il rapporte ses gestes observables,
  sans nommer un Hatsu caché ni lire son aura, ses pensées ou son avenir.
  Il suit le corps physique de Hanzo, jamais son double distant. Seul son utilisateur
  voit le hibou ; la scène prend le point de vue du joueur 1 et le versus local
  partage les deux affichages de surveillance. Le hibou disparaît à la perte du Nen
  ou au changement de manche. Skill Hunter ne considère pas ce hibou privé comme
  un Hatsu vu ; une copie déjà acquise conserve les contraintes du livre, et un
  emprunt de Dolphin reste actif tant que sa surveillance perdure.
  Le moveset retire les variantes offensives et le finisher inventés : dix gestes
  physiques de garde et une technique de surveillance. Coût (16 aura), frames,
  portée, interruption par Zetsu et munitions non comptées sont des réglages de duel.
  L’écoute à travers une paroi et la restitution après observation prolongée ne
  sont pas transformées en bonus de combat dans cette arène ouverte.
- Camilla conserve **Cat’s Name** comme Nen posthume automatique (chapitre 373),
  sans finisher à faible santé ni coup de chat de son vivant. U tire une balle de
  pistolet réelle, sans coût d’aura et utilisable en Zetsu ; ses autres coups sont
  des gestes physiques de duel. Aucun Zetsu obligatoire n’est inventé.
  `fightDeaths.ts` enregistre l’auteur et la cause d’une mort ; `fightOutcome.ts`
  applique un verdict commun après les coups, projectiles, transferts, chaleurs
  et morts de Judgment Chain. Les deux frappes d’un échange simultané sont
  entièrement évaluées avant le Nen posthume ; points, TKO et temps restent non létaux.
  Une Camilla tuée par un adversaire vivant déclenche `camillaCat.ts` : apparition
  (24 frames), capture (24), absorption (36), résurrection (36). Le chat géant,
  ses pattes et sa queue lumineuse suivent ces mêmes phases ; l’énergie rejoint
  le corps et Camilla retrouve sa réserve complète. Le meurtrier consommé reste
  absent de la scène jusqu’à la prochaine manche. Chronomètre, inputs, projectiles
  et autres effets sont suspendus pendant ces deux secondes. La victoire est
  attribuée une seule fois à la fin. En entraînement, la séquence joue puis les
  deux réserves sont rétablies sans victoire. `camillaCamera.ts` inclut le corps
  et la queue dans le cadrage mobile ; `FightCatsName.svelte` nomme chaque phase.
  Pour les interactions non montrées dans le manga, la mort est attribuée au
  propriétaire de l’effet fatal : chaleur, transfert ou Judgment Chain. Un retour
  sur soi, une mort sans auteur ou un meurtrier déjà mort ne fournissent pas de
  vie au chat dans cette adaptation ; un double décès simultané reste une égalité.
  Cette convention de duel n’affirme pas résoudre les limites inconnues du manga.
  Elle évite aussi une boucle de résurrections dans un miroir Camilla/Camilla.
  Une mort en Zetsu ou sans aura peut déclencher le Nen posthume. Le vol du Hatsu empêche son activation.
  `camilla.test.ts` couvre ces règles ; `scripts/check-camilla-cat.mjs` capture
  les quatre phases et le verdict sur écran large et mobile.
- Hanzo utilise **Hanzo Skill 4** avec L : son corps reste endormi au sol, sans
  déplacement ni garde, pendant que les commandes pilotent le double. Haut/bas
  le font flotter ; il traverse l'adversaire et peut le frapper. Le corps conserve
  sa propre hurtbox : un coup ou un simple contact interrompt la projection, sans
  annuler les dégâts ni offrir l'invulnérabilité de relevée. Revenir près du corps
  puis L permet de le réintégrer sans repayer le coût. Le double ne lance pas
  d'objets physiques. H devient un étranglement à courte portée pendant la projection.
  Le coût d'aura, les 24 frames de préparation et les dégâts restent des réglages
  de duel. T (joueur 1), V (joueur 2) ou le bouton tactile permettent d'interpeller
  le corps à proximité : la parole interrompt aussi la projection, sans dégâts.
  Le double peut parler et écouter à sa propre position ; parler près du double
  ne réveille pas le corps distant. Le papier planté sur le corps y reste, tandis
  que la caméra capte la voix à son lieu d'émission et filme les deux corps visibles.
  La portée audible de 18 unités est une abstraction du duel.
- Sweet Home (`hatsu/terebellum.ts`, `sweetHomeImpact.ts`) vérifie les contacts
  pendant les frames actives, avant le recul : L/←+L/H transfèrent ses blessures
  à l'adversaire touché à gauche ; →+L absorbe à droite vers son propre corps
  touché à gauche ; ↓+L absorbe à droite sans réceptacle et blesse sa main gauche.
  Sans contact requis, la cible initiale garde les dégâts. Chaque blessure est
  déplacée une fois, sans nouvelle réduction ni esquive. Portée, frames et coups
  porteurs sont des abstractions du duel ; aucun objet-réceptacle n'est inventé.
- Phinks prépare **Ripper Cyclotron** par de véritables tours du bras droit.
  L lance le moulinet ; L l’arrête sans frapper. Chaque tour complet est compté
  après 36 frames de simulation et coûte 2 aura ; ces valeurs règlent le duel,
  sans prétendre être des nombres du manga. H engage les tours terminés dans
  un seul poing droit, dès le premier tour, sans plafond de sept tours ni seuil
  spécial à quatre. Le coup n’accorde aucun bonus aux attaques ordinaires ou aux tirs.
  La charge est dépensée dès l’exécution du poing, y compris sur un coup manqué,
  gardé ou interrompu : c’est la convention du duel pour les cas non détaillés au manga.
  Le moulinet laisse le corps exposé, immobile et sans garde ; une touche interrompt
  le tour en cours mais conserve les tours déjà terminés. Une pause jette seulement
  le tour incomplet. Zetsu, sceau, vol du Hatsu ou fermeture de sa page annulent la
  réserve et son renforcement ; la manche suivante repart à zéro. Les copies suivent
  les mêmes rotations : réutiliser la capacité chargée libère le poing.
  `phinksCyclotron.ts` compte les tours et porte les données du poing ;
  `phinksMotion.ts` anime l’épaule anatomiquement droite dans les deux orientations.
  L’IA charge réellement à distance et revient au contact ; le panneau affiche les
  tours complets et la progression du moulinet. Référence : chapitre 226.
- Tserriednich utilise **Laplace Devil** avec L (P2 : virgule) : il entre
  volontairement en Zetsu et ferme les yeux. Les 30 frames de préparation sont
  un réglage du duel ; il ne bouge ni ne garde, et une touche réelle l'interrompt.
  Le moteur simule ensuite exactement 600 frames dans une branche isolée, avec
  les mêmes projectiles, collisions, IA et graine aléatoire. Le joueur voit ces
  dix secondes dans la scène et peut les inspecter avec le curseur ; le temps
  réel, les ressources, dégâts, points et verdicts restent suspendus pendant
  cette lecture de la vision initiale. L ou H rouvre les yeux et commence une
  fenêtre de divergence de dix secondes. Tserriednich se déplace et agit dans
  la réalité ; l'adversaire perçoit le déroulement prédit. Les collisions utilisent
  toujours les corps réels : rester dans la trajectoire prévue fait subir le coup.
  L'IA adverse vise l'image et rejoue ses commandes prédites ; Tserriednich IA peut
  anticiper un danger mais doit physiquement s'en écarter. En versus local,
  prévoir des décisions humaines est impossible : les commandes présentes sont
  prolongées lors du calcul puis rejouées pendant la fenêtre, adaptation affichée
  dans le panneau. Deux boutons de point de vue permettent de comparer les perceptions
  sur l'écran partagé. Zetsu imposé, vol, sceau de On ou changement de page interrompent
  la capacité ; les manches effacent la branche. Les gestes inventés de bête gardienne
  et l'ancienne charge d'esquive sont supprimés. Référence : chapitres 385–387.
- Benjamin commence le duel après les morts de Vincent, Musse et Shikaku :
  `benjaminBaton.ts` fixe les trois héritages et vérifie mort, loyauté, diplôme
  militaire et appartenance à son armée. Aucun coup ne crée de charge de dégâts.
  L = Air Blow depuis la paume gauche ; avant + L = oiseau de Secret Window
  attaché au contact, sans dégâts ni contrôle ; bas + L = rectangle de Culdcept
  chargé avant une fenêtre de capture ; H = rejouer la carte capturée, une fois.
  Les mécanismes complets d'Air Blow et de Culdcept restent inconnus : leur
  portée et la capture d'un projectile de Nen sont explicitement des adaptations
  de duel (`benjaminCanon.ts`), sans vol automatique du Hatsu entier. Les balles
  réelles et la flèche de Halkenburg ne sont pas capturables. U tire une rafale
  de trois balles réelles : l'arme reste utilisable sans aura et en Zetsu, et
  interrompre le tireur coupe la rafale. Le HUD et la scène montrent les
  héritages, l'oiseau, le rectangle, la carte et l'arme physique.
- `projectiles.ts` fait apparaître, avancer et expirer les tirs. Seuls les
  projectiles attestés sont propres au combattant ; les gardes du corps utilisent
  leur arme de service ([armes et conventions du duel](./BODYGUARD_FIREARMS.md)).
  Les autres lancent une pierre, sans leur inventer de technique de Nen. Les collisions sont transmises à
  `combatImpact.ts`, qui leur applique la même garde, parade, aura et décision de
  score qu'aux coups physiques.
- Franklin tire **Double Machine Gun** avec U et L : les balles de Nen partent
  successivement des deux mains, en parcourant les dix doigts. U produit dix
  tirs, L vingt, et H une rafale prolongée sans seuil de PV adverse. Les variantes
  directionnelles changent la durée ou la hauteur de tir, sans ajouter de Hatsu.
  Les dégâts dépendent exclusivement des collisions des balles ; un impact reçu,
  Zetsu, un vol de capacité ou un sceau de On empêchent les émissions suivantes.
  Les doigts sectionnés, leurs chaînettes et les éclats au départ des tirs sont
  animés sur le rig de duel. La mutilation est une restriction permanente du
  personnage, pas une transformation à activer. Cadence, coûts et dégâts sont
  des réglages arcade ; les gardes Nen ne sont pas universellement ignorées.
- `FightScene.svelte` rend les deux rigs, le décor, les impacts et la caméra dans
  une seule scène WebGL. Les portraits de sélection restent des instantanés séparés.
- `stages.ts` liste les terrains. La soute et la Tour Céleste sont dessinées ici
  (`stageScenery.ts`, `stageHeavensArena.ts`) ; les salles du navire sont levées depuis
  le plan de la visite (`stageShipRoom.ts`) et la bande de combat y est dérivée de
  l'emprise et du mobilier (`stageLane.ts`). Le mobilier modélisé de la visite est repris
  tel quel (`stageRoomDetails.ts`, `stageRoomModels.ts`), avec un seul modèle par
  pièce et le retrait de ses volumes visuels simplifiés. `stageCatalogue.ts` ajoute
  24 stages : les douze salons princiers dégagés, Nasubi, Unma, l’entrepôt Cha-R,
  le réfectoire, deux espaces du cinéplexe, le bureau Cha-R, l’atrium du commissariat,
  l’entrée du hangar, les ressorts, le pont extérieur et les canots tribord.
  `stageRoomLane.ts` vérifie aussi les triangles du mobilier réel jusqu’à 2,7 m
  (`stageModelClearance.ts`), notamment les garde-corps et les bancs. La réserve
  autour des corps est de 2,4 m de large. Dans la chambre funéraire, la quatrième
  paroi est ouverte derrière les corps : les quatorze cercueils et les relais
  restent dans le décor arrière, sans déplacement ni suppression du modèle. Une pièce
  sans piste libre est refusée au lieu de forcer son axe central.
  `stageRoomFocus.ts` privilégie les tables, fauteuils et affiches du plan ;
  `stageLane.ts` recherche aussi un angle oblique lorsque le mobilier serait
  hors champ. La baie des ressorts reçoit un cadrage plus haut (`stageCamera.ts`),
  vérifié avec les deux combattants aux extrémités et la grande forme de Biscuit.
  `stageRoomClearance.test.ts` contrôle chaque modèle ; `pnpm --filter
@black-whale/web test:stages-ui` capture les 33 terrains à 1100, 390 et 320 px,
  au centre, aux extrémités et avec la grande forme de Biscuit.
  Le terrain ne modifie pas le barème ; LSDF exige
  toutefois la juridiction de la planque occupée par Morena.
- `/fighting` rend la sélection et les contrôles clavier/tactiles.
- Le type de combat est choisi avant le terrain : **Tour Céleste** se joue à
  dix points ou au TKO après trois knockdowns. **Combat K.-O.** et **Arcade** se
  jouent à la vie : trois barres de 100 PV, décision après 120 secondes, sans
  victoire aux points. Ces barèmes restent indépendants du terrain.
- `health.ts` définit les réserves de vie. Le HUD les représente par une grande
  jauge avec un repère tous les 100 PV ; une frappe peut traverser plusieurs réserves.
  Les PV exacts sont disponibles dans Affichage et en entraînement. Les états Nen,
  ressources et restrictions des personnages sont regroupés sous l'arène, sans
  masquer l'action. Affichage règle aussi la taille du HUD (100–130 %), les
  commandes tactiles automatiques et les détails tactiques ; le plein écran est
  disponible dans les navigateurs compatibles. Le manuel est repliable.
  Les soins, résurrections et réinitialisations d'entraînement respectent
  `maxHealth`. L'IA, les seuils de finishers et la musique utilisent le pourcentage
  de la réserve totale. Chaque nouvelle manche restaure les trois barres.
- Le jugement de la Tour attribue un point pour une touche nette, deux pour une
  touche critique et un point supplémentaire lorsqu'elle provoque un knockdown.

Le joueur utilise Q/D ou les flèches pour se déplacer (double appui : dash avant ou backdash), Z ou flèche haute pour
sauter, S ou flèche basse pour se baisser, Maj/I pour garder, J/K pour les coups,
direction + J/K pour les command normals, direction + L pour les techniques,
H pour le finisher et U pour le projectile propre au combattant. Espace est l'unique bouton Aura : maintenu seul il produit
Ren, avec garde Ken, avec bas Zetsu et avec haut Gyo. Le relâcher pendant l'amorce
d'un coup engage Ko. Ten est l'état de repos et Ryu dépend du timing de garde et
de riposte, sans touche dédiée.

La tranche verticale de référence est Kurapika contre Hisoka. Elle conserve le rig
procédural partagé : les coups sont posés par code et suivent les frames du moteur.
Le passage à des modèles glTF skinnés pourra remplacer cette couche de présentation
sans changer les règles, les boîtes ni les données de frame.

### Rig de combat et poses clés

- `fightRig.ts` donne au rig de la visite les articulations d'un duel, pour la
  scène de combat seulement : une poitrine qui pivote à la taille (tête et bras
  suivent), coudes, poignets, chevilles, et des pieds qui restent au sol quoi que
  fassent les genoux. `tour/` n'est pas modifié.
- `fightPose.ts` décrit une pose côté avant / côté arrière, pour un combattant
  tourné vers la droite ; tourné vers la gauche, elle est mise en miroir comme un
  sprite.
- `keyPoseTimeline.ts` épingle chaque pose clé à une phase de la frame data
  (startup, active, recovery) : anticipation pendant le startup, contact atteint
  en un ou deux frames et tenu pendant les frames actives (et le hitstop),
  recovery lente. Hors frames actives, les poses sont tenues deux frames.
- `fightStance.ts` donne la garde de chaque combattant (poitrine ouverte vers la
  caméra, rebond), ainsi que l'accroupi et le repli aérien communs.
- `keyPosesKurapika.ts` et `keyPosesHisoka.ts` posent leurs six normales à la
  main. Tous les autres coups de tous les combattants viennent de
  `fightGestures.ts` (jab, cross, uppercut, crochet, coups de pied, entaille,
  estoc, paumes de Nen, projection, finisher en trois frappes), distribués par
  famille dans `fightArchetypes.ts` : frappeur, kickeur, lame, lanceur, colosse.
  La famille est une lecture du manga ; elle ne change ni frame, ni boîte, ni
  dégâts. `keyPoseMoves.ts` sert la pose clé à la main avant l'archétype.
- `fightReactions.ts` dessine le coup reçu selon la zone touchée (tête, buste,
  mains, jambes), la chute sur le dos avec rebond, la relevée par l'accroupi, le
  K.-O. et le saut, sur la progression que mesure déjà `sceneMotion.ts`.
- `fightBodyMotion.ts` choisit le plan de chaque frame et fond la pose
  précédente dans la nouvelle à chaque changement (garde, coup, coup reçu), si
  bien que poitrine et poignets ne sautent jamais. Un combattant sans garde
  reçoit une garde simple. Seule la projection contrée reste dessinée par la
  scène.
