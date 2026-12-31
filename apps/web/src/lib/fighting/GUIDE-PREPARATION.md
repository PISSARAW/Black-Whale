# Fighting

Le menu, le combat tactile et la pause sont décrits dans [LOBBY.md](./LOBBY.md).
Les [sept techniques avancées au combat](./NEN_COMBAT.md) proposent des usages
complémentaires, leurs contre-jeux, les commandes Xbox et six exercices pratiques.
Le menu et la préparation en plusieurs pages sont décrits dans [LOBBY.md](./LOBBY.md).

Les [combos signature](./SIGNATURE_COMBOS.md) de Kurapika et d’Hisoka tiennent dans un
seul compteur, du premier coup à la technique finale, par les vraies commandes.

Les [profils En des quarante combattants](./EN.md) séparent preuves, portées
observées et réglages arcade ; seules les pratiques qualifiées sont activables.

La [référence reproductible des six combattants](./BASELINE.md) fige leurs routes,
les sept situations d’essai, les mesures et la bibliothèque de replays de départ.

La [qualification des commandes et de la cadence](./COMMAND_QUALIFICATION.md)
mesure les six personnages à partir de cette référence et conserve les limites matérielles.

Les [expressions pendant le combat](./EMOTIONS.md) ajoutent concentration, effort
et douleur aux visages et aux postures des 40 combattants sélectionnables.

Les profils graphiques, les contacts et le diagnostic Xbox de l’[étape 2](./STEP2.md)
complètent les contrôles de réactivité et de performance.

L’[étape 3](./STEP3.md) corrige les répétitions infinies de coups physiques au sol
et ajoute les situations et relevés du laboratoire pour les essais d’équilibrage.

L’[étape 4](./STEP4.md) fiabilise les reprises PvP, les commandes retardées et
la reconstruction privée, avec des essais jusqu’à 300 ms de RTT simulé.

L’[étape 5](./STEP5.md) ajoute cinq exercices pratiques et un diagnostic vérifié
des replays pour revoir puis essayer une réponse à une erreur observable.

L’[étape 6](./STEP6.md) ajoute les files non classée et classée, les séries
vérifiées, la récupération d’identité et les tournois reliés aux résultats serveur.

L’[étape 7](./STEP7.md) ajoute trois parcours scénarisés avec fins et sauvegardes,
puis Survie, Contre-la-montre et Score Attack, sans bonus de statistiques.

L’[étape 8](./STEP8.md) approfondit la sélection des équipes, les ressources,
les refus de relais et la conservation du terrain physique entre combattants.

L’[étape 9](./STEP9.md) enrichit les dialogues, fins et tenues locales,
avec les titres des parcours solo équipables dans le profil.

Le [combat historique Hisoka contre Chrollo](./heavensDeathMatch/README.md) pose le
format à mort, le livre préparé et la machine d’état des chapitres 351 à 357.

## Capacités d’arène

L’option « Arène interactive » ajoute des couverts physiques destructibles.
**O** (P1), **P** (P2) et le bouton tactile utilisent l’application de terrain du
personnage ; **6** et **=** poussent une caisse proche. Les 40 applications et
leurs conditions sont détaillées dans [capacites-arene.md](../../../../../docs/capacites-arene.md).
Les animaux, graines, pièces et partisans restent fournis par la préparation
scénarisée. Les noms d’applications, dimensions, coûts et dégâts ajoutés sont des
réglages du duel. `arenaTechnique.test.ts` vérifie collisions, destruction,
interruption, stockage, marques, prévisions et réinitialisation ;
`scripts/check-arena-techniques.mjs` vérifie clavier, tactile et rendu mobile.

`fighting` est le mode de duel 2D du Black Whale. Il reprend les personnages et
leurs Hatsu canoniques, mais utilise un moteur arcade autonome : aucune sauvegarde,
campagne ou règle n'est partagée avec l'Arena 3D.

La [reprise des vérifications globales](./GLOBAL_CHECKS.md) corrige les traitements
et observations existants sous `clash-combat-20`, avec des références versionnées
et sans nouvelle capacité de Nen.

## Verrouillage transversal du Nen

L’[entrée en On](./ON_PRESENTATION.md) accompagne le serment réel d’un geste,
de volutes noires et indigo et d’un cadrage sur le regard. Les iris dorés et les
sclères sombres persistent jusqu’à la fin effective du On.

Les [apparitions de Pain Packer et Rising Sun](./FEITAN_PRESENTATION.md) distinguent
la matérialisation de la tenue et l’embrasement du soleil, avec leurs cadrages propres.

La [présentation de Kurapika](./KURAPIKA_PRESENTATION.md) réserve les accents brefs
aux chaînes courantes et les plans de 1,4 seconde aux manifestations majeures confirmées.

La [présentation de Chrollo](./CHROLLO_PRESENTATION.md) distingue les accents du livre,
les acquisitions et manifestations confirmées, et la détonation Sun and Moon décisive.

Les [accents d’Hisoka](./HISOKA_PRESENTATION.md) accompagnent Bungee Gum et Texture
Surprise pendant 0,3 seconde dans la vue de combat.

Les [accents de Benjamin](./BENJAMIN_PRESENTATION.md) réservent le type 1 à Air Blow,
à la capture de Culdcept et à sa restitution effectivement émise.

Les [rafales de Franklin](./FRANKLIN_PRESENTATION.md) restent en type 1 : départ de
0,3 seconde et accents sur les émissions réelles des dix doigts.

Les [matières manipulées de Machi, Kalluto et Zakuro](./FINE_CONTROL_PRESENTATION.md)
reçoivent des accents de type 1 sur les fils, les fragments de papier et le sang.

Les [transformations de Gel et Padaille, et la transmission de Leorio](./BODY_HATSU_PRESENTATION.md)
restent en type 1 : bras droit, outil choisi et poing émis depuis la surface.

L’[aspiration de Shizuku](./BLINKY_PRESENTATION.md) reste en type 1 : objets
réellement stockés et sang effectivement extrait convergent vers la bouche de Blinky.

Les [passages de Luini et Voconte](./PASSAGE_PRESENTATION.md) restent en type 1 :
ancrage, liaison des seuils, franchissement réel et fermeture confirmée.

Les [retours d’information de Musse, Sayird, Furykov et Lynch](./PERCEPTION_PRESENTATION.md)
reçoivent des accents de type 1 dans le point de vue du participant autorisé.

La [croissance de Bill, la mission du pigeon de Cluck et le traitement de Cookie](./SUPPORT_HATSU_PRESENTATION.md)
restent en type 1, sur les cibles réelles et les étapes effectivement confirmées.

L’[interprétation de Melody, l’écriture de Basho et l’observation de Rihan](./PERFORMANCE_PRESENTATION.md)
restent en type 1 : flûte réelle, tracé progressif et concentration privée.

L’[absorption et le transfert de blessures de Terebellum](./SWEET_HOME_PRESENTATION.md)
restent en type 1 sur les mains et le réceptacle effectivement concernés.

Les [rotations complètes de Phinks](./PHINKS_PRESENTATION.md) restent en type 1 ;
seul l'impact confirmé du poing chargé déclenche un plan de type 2 de 1,4 seconde.

L’[audit courant des 40 personnages](../../../../../docs/audit-hatsu-fighting.md)
distingue règles référencées, adaptations du duel et limites de représentation.
`nenCanonFirst.ts` et `nenCanonSecond.ts` donnent un contrat explicite à chaque
combattant ; les contrats particuliers des techniques restent prioritaires.
Le ruleset courant `clash-combat-33` inclut le réglage du hitstun de l’étape 3,
les évolutions des combos, les décisions d'arsenal de l'IA, les armes de service
des gardes du corps, la grammaire à niveaux de Kurapika et Benjamin et les
[usages des sept techniques avancées](./NEN_COMBAT.md).

`nenAccess.ts` définit l’accès au Nen volontaire : vie, épuisement, Zetsu imposé,
vol et sceaux. `nenActionRules.ts` applique ce contrat aux commandes directes,
à l’IA, aux coups en attente et aux actions maintenues. Chaque pouvoir conserve
ses conditions matérielles et son propre mode d’interruption. Les prédicats de
maintien utilisent le même accès, sans confondre blessure, entrave et manipulation.

`fightAttackCost.ts` calcule le coût réellement exécuté, y compris la page copiée
et le surcoût de In. Le coût est fixé avant les effets de départ, payé une seule
fois et revalidé à la sortie du buffer ; une interruption ne rembourse pas un
geste commencé. Ces nombres restent des réglages de duel, pas des coûts du manga.
Une action déjà payée peut engager la dernière unité d’aura ; l’épuisement et
l’entretien sont contrôlés séparément. Étudier avec Rihan ne coûte pas 40 aura.

Les exceptions sont explicites : le Zetsu volontaire de Parallel Future ne
neutralise pas sa propre vision ; les armes physiques et le corps de Biscuit ne
reçoivent pas un coût de Hatsu ; les séquelles de Needle People restent physiques.
Cat’s Name conserve son déclenchement post-mortem sans aura et en Zetsu, mais
Steal Chain peut le retenir. Dolphin ne le charge pas comme une attaque volontaire.

`nenWitness.ts` mémorise seulement une manifestation visuellement accessible :
ni cécité ni yeux fermés ne donnent de témoignage ; une manifestation explicitement
dissimulée par In demande Gyo, sans rendre invisibles ses supports physiques. Une observation
antérieure reste acquise. Le hibou privé de Secret Window ne devient pas public.
`nenRules.test.ts` et `nenImport.test.ts` vérifient les chemins communs et les
exceptions, en complément des suites propres aux personnages et aux copies.

## Laboratoire d’entraînement

Le mode entraînement conserve le moteur de combat à 60 Hz. `trainingFrame.ts`
applique les réglages et le mannequin à chaque frame simulée ; les aides ne sont
jamais activées en versus. `trainingAction.ts` observe les commandes tentées sans
changer le contrat des commandes de combat refusées.

- L’historique P1/P2 montre les entrées maintenues, leur durée en frames et les
  commandes exécutées, mises en attente ou refusées. Il conserve 60 événements.
- Les resets centre, coin gauche et coin droit reconstruisent les combattants,
  projectiles, terrain, copies et conditions de la manche. Ils gardent les réglages
  et l’enregistrement, arrêtent sa lecture et vident les commandes en attente.
- Les PV et l’aura sont réglables séparément pour chaque camp. Les options de
  valeurs fixes rétablissent ces ressources à chaque frame. Elles ne créent ni
  équipement, ni page volée, ni blessure requise, ni charge de Hatsu ; les coûts,
  sceaux et autres prérequis restent contrôlés par le moteur.
- Le mannequin peut rester manuel, immobile, garder debout ou accroupi, sauter,
  répéter une attaque ou riposter une fois après un hitstun, blockstun ou knockdown.
  Le geste et le délai de 0 à 120 frames sont réglables.
- L’enregistrement P2 mémorise les entrées, les directions des attaques et la
  durée complète des touches maintenues, jusqu’à 3 600 frames. La lecture peut
  boucler ; un reset l’arrête. Pause et avance d’une frame permettent l’inspection.

`trainingMeasurement.ts` suit, après le dernier contact réel, la première frame
où chaque camp peut démarrer un coup ordinaire sans cancel. L’avantage est la
frame de disponibilité du défenseur moins celle de l’attaquant : positif signifie
que l’attaquant récupère en premier. Le hitstop commun ne compte pas. La mesure
inclut les frames actives restantes, les stuns et la relevée, y compris après un
projectile dont le lanceur est déjà libre. Elle reste en attente tant qu’un camp
est bloqué et n’affiche pas de nombre pour une récupération indéfinie. Un nouveau
contact recommence la mesure ; ce n’est pas une estimation `blockstun - recovery`.

`training.test.ts` et `trainingMeasurement.test.ts` couvrent moteur, ressources,
resets, mannequin, enregistrement et disponibilité réelle. La régression visuelle
`pnpm --filter @black-whale/web test:training-ui` vérifie les composants de
production à 1440, 390 et 320 px.

## Échanges fondamentaux

`combatProperties.ts` sépare le type de garde (`mid`, `low`, `overhead`, `throw`)
de `targetZone`, qui sert aux blessures et à la répartition du Nen. Chaque coup
déclare sa garde dans le moveset ; les projectiles possèdent leur propre propriété.
Une balle visant les pieds n’exige donc pas automatiquement une garde basse.
Le manuel et le laboratoire affichent la réponse défensive des attaques.

`throwRules.ts` fixe les fenêtres du duel : déprojection pendant 8 frames après
le démarrage d’une projection, récupération de 12 frames pour les deux corps,
protection de relevée de 10 frames et fenêtre de reversal de 5 frames. Une
projection ne saisit pas un corps en l’air, en stun, au sol ou encore protégé à la
relevée. Deux projections lointaines ne constituent pas une déprojection. Celle-ci
n’inflige aucun dégât et ne donne aucun point ; sa récupération reste vulnérable.
Démarrer une attaque consomme la protection de relevée. Le marqueur de reversal
ne fournit aucune invulnérabilité générique : celle-ci doit être déclarée pour le
coup, et aucun coup ne reçoit ici un nouveau pouvoir de Nen.

Les commandes peuvent attendre dans les six dernières frames de stun, chute ou
récupération. Le buffer expire après six frames de simulation active ; le hitstop
le suspend. Les conditions et les coûts sont revérifiés au départ réel du geste.
Les cancels sur touche restent propres à chaque coup ; les cancels sur garde
ont une liste distincte. Kurapika peut enchaîner son léger debout vers son lourd
debout sur une garde ordinaire, sans autorisation sur parade ou à vide.

`guardRecoil.ts` reporte sur l’attaquant le recul en garde que le mur empêche la
cible de recevoir. Ce réglage de duel conserve une distance après le contact au
coin, sans bonus de Nen. `combatTargets.ts` applique la même limite de trois
juggles aux frappes et à chaque projectile d’une rafale. Une attaque ordinaire ne
frappe pas une cible au sol ; un tel contact doit être explicitement autorisé.
Le corps endormi séparé de Hanzo reste une cible physique vulnérable.

`combatFundamentals.test.ts` vérifie garde et zones, les quarante movesets,
projections, déprojections, buffers, relevée, cancels, pression aux deux coins,
punition réelle et reproductible, juggles et corps séparé. Les fenêtres et
propriétés de combat sont des réglages arcade, pas des valeurs tirées du manga.

## Styles et contre-jeu

L'[exigence d'arsenal intégral](../../../../../docs/clash-arsenal-integral.md)
retient toutes les techniques attestées, même historiques, et conserve le On à
la demande de l'utilisateur. Elle distingue l'usage des capacités déjà exécutables
des extensions encore nécessaires avant de pouvoir annoncer une couverture complète.

`arsenalAiFirst.ts` et `arsenalAiSecond.ts` donnent un plan aux quarante combattants.
Les conditions du moteur restent prioritaires : aucun équipement, consentement,
sens retiré ou charge n'est accordé par le plan. `arsenalAiAction.ts` utilise aussi
les armes à distance ; `arsenalAiNen.ts` applique In et Ko avec les coûts et risques
ordinaires. Les tests `arsenalAi.test.ts` et `arsenalAiNen.test.ts` vérifient les
choix, leurs effets réels, la perception et la conservation du On.

`styleMatchupsFirst.ts` et `styleMatchupsSecond.ts` donnent aux quarante
combattants un plan de jeu et une réponse en français et en anglais. Le manuel
les expose dans « Plan de jeu et contre-jeu ». Les conseils décrivent les règles
implémentées : ni arme, ni partisans, ni condition de copie ne sont fournis.
Les pouvoirs de soutien conservent leur rôle ; Cat’s Name et LSDF ne reçoivent
aucune faiblesse ou attaque de remplacement inventée.

`styleMobility.ts` règle la marche, le recul et les dashs par rôle physique :
mobile, assaut, contrôle, distance, préparation ou soutien. Les deux camps
contrôlés et le déplacement de l’IA utilisent cette mobilité. Le corps naturel
de Biscuit s’engage davantage dans le recul que sa petite forme. Une identité
d’exécution empruntée par Skill Hunter ou Dolphin ne copie pas le corps, le
pas ou le dash. Le saut conserve son arc ; aucun dash aérien, téléportation,
armure, invulnérabilité de backdash ou combo breaker n’est ajouté.

`fightCounterplay.ts` repère seulement une manifestation accessible : projectile
en approche, chaleur solaire, performance, corps endormi, préparation visible,
récupération ou gomme repérée. In cache l’aura, pas un projectile matériel.
Gyo exige la vue ; En localise les contacts, même immobiles, dans son rayon et exige un Nen
disponible. Le lecteur ne consulte ni commande en attente, ni analyse privée,
ni condition inconnue, ni branche future. Le laboratoire permet de choisir
explicitement P1 ou P2 pour consulter ces indices de perception.

`counterplayOpponent.ts` attend 10 frames observées pour un style mobile et
14 pour les autres, puis utilise les commandes ordinaires : saut ou garde
contre un projectile, déplacement hors de la chaleur et attente hors du cercle,
oreilles couvertes contre une performance, approche d’un corps ou d’une
préparation. Une menace nouvelle ou disparue réinitialise cette observation.
Couvrir les oreilles occupe les mains ; cela ne donne ni garde ni attaque.
Une balle trop proche peut toucher avant la réaction. Les réactions passent
par les collisions, les limites, les entraves et les interruptions du moteur.
Elles ne dépensent pas automatiquement de Nen et ne neutralisent aucun Hatsu.
`styleCounterAttack.ts` privilégie des coups physiques après une ouverture vue
et une réaction achevée ; l’admission habituelle garde le dernier mot.

`counterplay.test.ts` et `styleCounterplay.test.ts` vérifient perception,
réactions retardées, trajectoires réelles, chaleur, corps séparé, mains occupées,
les quarante styles, les copies et les explications du manuel. Les profils,
distances et délais sont des réglages du duel, pas des valeurs du manga.

## Commandes et lisibilité

Le remappage clavier P1/P2 et les deux manettes standard passent par
`fightInputBindings.ts` et `fightGamepad.ts`. Les indications de pause suivent
la touche configurée. Back + LB couvre les oreilles ; Back + RB couvre les
plaies. Ces accords occupent les mains, sans maintenir simultanément la garde,
l’aura ou la parole ; couvrir les oreilles prend priorité si les trois touches
sont maintenues. Les règles ordinaires du Nen restent appliquées.

`commandFeedback.ts` observe les tentatives de coups au clavier, à la manette
et au tactile, ainsi que les panneaux de Hatsu. Il distingue exécution, buffer
et refus. Les motifs décrivent le corps et les prérequis connus du joueur :
aura, récupération, mains occupées, équipement, préparation ou cible matérielle
absente / hors de portée. Les conditions non identifiables restent génériques ;
aucune condition cachée adverse n’est expliquée automatiquement. Les gestes
qui manquent leur cible restent des gestes exécutés, pas des refus de portée.
`commandHands.ts` applique les postures maintenues avant les coups en attente :
une attaque simultanée avec la protection des oreilles ou des plaies ne profite
pas d’une frame où les mains semblaient encore libres. Le moteur conserve ses
contrats de coût, d’interruption et de refus sans effet. Les prévisions privées
ne produisent pas de retours de commande supplémentaires.

« Mes commandes et engagements » sélectionne les données propres de P1 ou P2
en local / laboratoire, et reste sur P1 contre l’IA. Les durées exactes concernent
le joueur sélectionné : fin du geste, stun, relevée, danse, écriture et prochaine
rotation. Les tours conservés sont un compte, pas une durée d’expiration. Une
liaison ne paraît qu’après perception ; aucun minuteur privé adverse n’est exposé.
Les durées utilisent les frames simulées à 60 Hz, suspendues en pause et hitstop.

Les réglages de confort visuel sont locaux et persistants : secousses à 0, 50 ou
100 %, flashs d’impact et contraste renforcé. Le choix système d’animation réduite
prime sur les secousses et les flashs. Ils modifient seulement la présentation,
sans changer les manifestations accessibles à Gyo / En ni les collisions.
Les commandes tactiles utilisent des boutons nommés de 44 px minimum, avec
capture du pointeur. Annulation, perte de capture, de focus ou démontage relâchent
les actions sans déclencher le Hatsu. Les interactions et protections restent
accessibles en petits écrans ; les panneaux propres aux capacités sont conservés.

`commandReadability.test.ts` et `fightComfortControls.test.ts` vérifient refus,
buffers, coût, prérequis, perception, engagements, protections simultanées,
annulation des entrées et persistance. `node scripts/check-fighting-readability.mjs`
(depuis `apps/web`) vérifie les composants de production, les trois largeurs
1440 / 390 / 320 px, le tactile, le stockage et l’animation réduite. Les manettes
standard sont simulées ; aucune mesure de latence matérielle n’est revendiquée.

## Phase 8 : carrière et extension de l’expérience

La [phase 9](./PHASE9.md) ajoute la navigation vérifiée dans les replays, les essais
locaux depuis leur état réel, les équipes de trois avec une assistance par relais,
et la persistance des identités et classements PvP après redémarrage. Les essais
et équipes sont exclus de la carrière et des classements. Les coûts, corps,
conditions de copie et engagements du Nen restent ceux du moteur ordinaire.

`/fighting/profile` ajoute l’historique local, la maîtrise des quarante personnages,
les habillages, introductions et poses de victoire. Les replays et le laboratoire
ne donnent pas de progression. Le classement mensuel partagé suit seulement les
matchs PvP terminés et validés par le serveur entre deux identités inscrites.
Les spectateurs utilisent un secret séparé, sans accès aux commandes ou aux visions
privées. `/fighting/tournament` propose un tableau local de deux à seize participants.
La présentation ne modifie aucune condition du Nen. Détails, persistance et limites :
[CAREER.md](./CAREER.md).

## Phase 7 : PvP privé

« Jouer en duel privé » ouvre `/fighting/pvp` : invitation, deux places authentifiées,
configuration confirmée, commandes exécutées par le serveur et verdict du moteur.
Le transport vérifie les états, affiche la connexion et permet la reconnexion après
une courte coupure. Les observations privées du Nen sont filtrées par destinataire.
Les invitations restent en mémoire d’un processus. Une prédiction visuelle bornée
couvre les 40 personnages hors séquences temporelles et post-mortem ; il n’y a pas de rollback complet.
Contrats, limites et vérifications : [PVP.md](./PVP.md).

## Phase 6 : apprentissage, défis et Arcade

Les cinq exercices de `fightFoundationLessons.ts` ajoutent distance, garde,
projection, punition et Ten aux dix exercices de Nen existants. Une touche ou
une punition exige un impact réel ; une projection lointaine ne valide rien.
Les consignes FR/EN reprennent les touches configurées. La pause ne fait pas
progresser les objectifs.

`fightChallenges.ts` propose quatre scénarios courts : interrompre le moulinet
de Phinks, arrêter une traction sans dissiper Bungee Gum, réintégrer le corps de
Hanzo puis garder bas une véritable rafale, et percevoir In avec Gyo sans retirer
le lien. La projection et la rafale sont préparées par les commandes ordinaires,
avec leurs coûts réels. Les contacts sont mémorisés avant la confirmation de
l’interruption à la frame suivante. Le scénario échoue après vingt secondes de
simulation, après changement de scénario ou, pour Hanzo, si le corps prend un
coup non gardé. La garde peut conserver son chip normal. Les outils du laboratoire
et les commandes P2 sont écartés pendant ces scénarios. Les objectifs observent
chaque frame simulée, même quand plusieurs frames arrivent dans un même rendu.

`clashArcade.ts` enchaîne cinq matchs en deux manches gagnantes : Hisoka,
Franklin, Phinks, Hanzo et Chrollo. Chacun annonce la règle à travailler.
Une victoire de manche ne suffit pas à avancer. La défaite peut être rejouée,
sans bonus de statistiques ; chaque nouvelle rencontre reconstruit corps, aura,
équipement et conditions ordinaires. Le choix « Parcours Arcade » est distinct
du simple format de duel nommé Arcade. Les graines sont déterministes.

`opponentHabits.ts` mémorise au plus douze manifestations sur quinze secondes :
coups bas, actions aériennes et tirs effectivement perçus. Trois observations
peuvent infléchir une garde, un anti-air ou une approche sautée, avec les délais
et limitations physiques ordinaires. L’IA ne lit ni buffer, ni réponse privée,
ni analyse de Rihan, ni branche future. Une cible aveuglée n’est pas suivie à sa
position secrète : le dernier point connu expire après deux secondes ; En ne
localise qu’à portée et avec un Nen disponible. Les scans de Gyo/En suivent une
horloge propre plutôt que le mode de Nen caché adverse.

`clashLearning.test.ts`, `opponentHabits.test.ts`, `clashReplayAdvanced.test.ts`
et `clashImportOrder.test.ts` couvrent ces parcours et les interactions du Nen.
`node scripts/check-fighting-progression.mjs` depuis `apps/web` vérifie les
composants de production, les vingt exercices proposés, un défi réussi, la
bibliothèque persistante, l’import/export, la lecture vérifiée, l’enchaînement
Arcade et les largeurs 1440 / 390 / 320 px. Le détail des replays est dans
[REPLAYS.md](./REPLAYS.md).

## Préparation et ressources du combat

`FightPreparationSetup.svelte` distingue le duel avec équipement personnel et le
combat scénarisé. Le scénario installe de vraies entités dans `FightState.battlefield` :
petits animaux, pigeons, graines, caisses, flûtes au sol, pièces et destinations.
Les partisans consentants de Halkenburg, déjà marqués du panache et partageant
la volonté de l'utilisateur, constituent une prémisse explicitement sélectionnée
pour chaque camp. Morena reste liée au scénario de la planque Heil-Ly.

`preparationRequirements.ts` vérifie les conditions à l'usage du Hatsu, avec la
source réelle d'une page de Skill Hunter ou d'une capacité de Stealth Dolphin.
Voler ou copier ne transfère ni équipement, ni animaux, ni soutiens, ni visites,
ni consentement. Melody arrive avec sa flûte ; un emprunteur doit en ramasser une
et Chrollo doit libérer ses mains en fermant son livre avec le signet approprié.
Le HUD montre les conditions manquantes et leur évolution pendant la manche.

- Little Eye contrôle une souris réelle, jamais une créature de Nen. Elle suit
  la cible et relaie une observation locale ; le contrôle résiste à l'inconscience.
- Cluck envoie un pigeon réel à son point de livraison, sans attaque inventée.
  Seul cet usage attesté est représenté ; ses limites complètes restent inconnues.
- Erigeron fait germer une graine proche, sans soin personnel ni bonus offensif.
- Halkenburg rassemble la volonté de vrais partisans disponibles ; le partisan
  sélectionné devient indisponible pendant la possession.
- Luini utilise L en trois phases : ancrer depuis l’intérieur d’une pièce fermée
  à porte unique (sans déplacement), partir de cette pièce vers un lieu visité par
  cet utilisateur, puis revenir de n’importe où dans l’arène. La pièce est une zone
  représentée dans la même arène, pas un changement de décor ou de manche.
  `luiniSpatial.ts` garde un ancrage personnel distinct des ressources fournies.
  L’ancrage n’exige pas encore de destination et le retour ne dépend ni de la
  proximité ni de la présence de la destination. Ouvrir la porte invalide
  définitivement la pièce pour la manche, même si elle est refermée.
  Skill Hunter ne copie ni ancrage ni historique de visite ; Dolphin reste occupé
  pendant un passage emprunté jusqu’au retour ou à la perte de l’ancrage.
  Le HUD FR/EN distingue les trois phases et signale la pièce perdue. L’intervalle
  intérieur de 12 unités, sa hauteur de 16, les destinations fournies, les 20 aura
  par opération et les 18 frames de récupération sont des conventions du duel.
  Référence : règles énoncées au chapitre 379. `luini.test.ts` couvre ces transitions.
- Voconte dispose de deux huisseries physiques fournies par le duel et gérées
  par `voconteDoors.ts` : activer Door les relie, puis il faut réellement franchir
  un seuil. Les conditions de pièce fermée et de visite de Luini ne lui sont pas
  appliquées ; les conditions complètes de Door restent inconnues.
- LSDF exige Morena effectivement présente, la planque et un intrus en infraction,
  y compris après copie. Sweet Home peut transférer une blessure à une caisse
  réelle au contact de la main gauche ; la caisse reçoit les dégâts transférés.

**6** (P1), **=** (P2) ou le bouton tactile interagissent avec la ressource proche :
ramasser une flûte, ouvrir une porte, demander le retrait d'un partisan. Les états
sont immuables pour les prévisions de Parallel Future et reconstruits à chaque
manche. Coûts, portées, huit secondes de charge collective, trois partisans,
vitesses, santé des objets et durées de possession sont des réglages du jeu.
`preparation.test.ts` couvre moteur, copies, rétentions, pertes de prérequis et
réinitialisation ; `pnpm --filter @black-whale/web test:preparation-ui` vérifie
le parcours et le rendu à 1100, 390 et 320 px.
