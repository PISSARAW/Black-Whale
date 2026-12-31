## Mouvement et rendu

- Saiyu distingue **L : Mizaru** (vue), **avant + L : Kikazaru** (ouïe) et
  **bas + L : Iwazaru** (parole). Chaque contact non gardé retire uniquement la
  faculté correspondante ; répéter le même singe n’en retire aucune autre.
  Les coups de bâton et le finisher n’ajoutent aucun sceau. Aucun Zetsu ni stun
  supplémentaire n’est imposé : perdre ses sens ne ferme pas automatiquement
  les pores d’aura et ne bloque pas tous les Hatsu.
  Le masque de Mizaru cache l’arène et ses informations visuelles ; Kikazaru coupe
  le mix de combat ; Iwazaru empêche d’interpeller le corps de Hanzo. Un corps
  privé d’ouïe n’entend pas non plus cet appel. Le versus local propose les
  perceptions J1/J2 sur son écran partagé, avec commandes conservées.
  Portées, blocage par la garde, finisher après deux facultés distinctes et maintien
  des privations jusqu’à la fin de manche restent des adaptations du duel ;
  le manga (ch. 349) n’en fixe pas les modalités complètes.

- `fighterMovement.ts` porte la marche, le dash et le backdash, différenciés
  par `styleMobility.ts`, au double appui sous 14 frames, le prejump de 3 frames, un saut
  à deux gravités (environ 38 frames en l'air) dont la dérive horizontale est fixée au
  décollage, puis 3 frames de landing sans déplacement.
- `fightInterpolation.ts` : le moteur reste à 60 Hz ; le rendu interpole entre les deux
  dernières frames simulées, ce qui supprime la saccade sur un écran 120 Hz.
- `sceneMotion.ts` : fondu instantané vers un coup ou une touche, foulée réglée sur la
  distance parcourue, caméra amortie indépendamment du framerate.
- `aiCadence.ts` : l'IA décide toutes les 16 à 24 frames simulées, dans le tick.
  Les appuis du joueur sont mis en file et appliqués au début de la frame suivante.

## Duel et règles d’échange

- Bas + J/K produit une variante basse ; saut + J/K produit une attaque aérienne.
  Les coups bas exigent une garde accroupie et les aériens une garde debout.
- O (ou le bouton tactile O) projette à courte portée et traverse la garde.
  O pendant l’amorce adverse protège huit frames contre la projection. Une cible
  aérienne ou en hitstun/blockstun ne peut pas être projetée.
- Sur touche confirmée uniquement, chaque coup ne peut annuler que vers les
  destinations inscrites dans les routes de son combattant. Sur garde ordinaire,
  seul le léger peut continuer vers le lourd explicitement déclaré. Aucun cancel
  sur parade, esquive ou coup dans le vide ; la route universelle J → K → L disparaît
  pour les personnages dotés d’un moveset complet.
- Les Hatsu en buffer déclenchent leurs effets et paient leur coût au départ
  effectif du coup, après revalidation des ressources.
- Les frappes simultanées sont évaluées sur le même état ; un double K.-O.
  ou une arrivée simultanée à dix points donne une égalité.
- Les coups lourds, critiques et les projections provoquent une chute persistante.
  La relevée offre dix frames d'invulnérabilité et une fenêtre de cinq frames pour
  buffer un reversal ; une projection laisse quarante-huit frames d'avantage brut.
- Un lourd debout sert d'anti-air et lance la cible. Trois impacts aériens au maximum
  sont autorisés avant que la hurtbox cesse d'accepter un juggle.
- Le moteur distingue counter hit (startup/active adverse) et punish (recovery),
  applique leurs bonus de stun/dégâts, puis réduit les dégâts de 10 % par coup de
  combo jusqu'au plancher de 40 %.
- Les pushboxes varient entre station debout, accroupie, saut et chute. Au mur, le
  recul est absorbé par la limite de scène et le wall contact prolonge le stun.
- Un match se joue en deux manches gagnantes. Les PV, points et knockdowns sont
  réinitialisés entre les manches, contrairement au score de match.

## Modes locaux et entraînement

- **Contre l'IA** conserve le pilotage automatique et son choix de coups.
- **Versus local** transmet un second jeu d'inputs au même tick déterministe : P2
  utilise les flèches, Entrée/Alt et N/M/,/./ sur le clavier.
- **Entraînement** désactive la limite de temps et la fin par K.-O., affiche startup,
  active, recovery, avantage sur garde, compteur de combo/juggle, hitboxes et
  hurtboxes. Le dummy peut enregistrer puis rejouer déplacements, garde et attaques.
- Le [PvP privé](./PVP.md) ajoute une couche HTTP autoritaire distincte du moteur.
  Le moteur fixe et les entrées P1/P2 séparées restent la base de resimulation ;
  la prédiction visuelle bornée couvre les 40 personnages ;
  le rollback complet n’est pas présent.

### Kurapika : chaînes et Emperor Time

- **Aura + H** (P2 : Alt + B), ou le bouton Emperor Time, active/coupe les yeux
  écarlates. L’efficacité atteint 100 % au niveau acquis : aucune réserve d’aura
  gratuite ni maîtrise de toutes les techniques. Le renforcement des normales et
  Holy Chain passent de 60 % à 100 %. Chaque seconde simulée, hitstop compris,
  consomme une heure de vie ; le compteur survit aux manches. Après trois heures
  d’usage continu, le moteur reproduit l’évanouissement observé et neuf heures
  d’inconscience, sans compresser ces durées en quelques secondes de duel.
- **L : Chain Jail**, chaîne du majeur. Une touche non gardée immobilise et force
  le Zetsu aussi longtemps que Kurapika la maintient. L libère ; perdre le Nen la
  dissipe. Le serment est mortel : tenter réellement ce coup sur un non-membre de
  la Brigade, Hisoka compris, tue Kurapika. L’IA évite cet usage interdit.
- **Avant + L : Dowsing Chain**, chaîne de l’annulaire. Arme physique de portée
  moyenne, elle peut intercepter les balles matérielles pendant sa phase active.
  La chaîne reste attachée ; aucun projectile de chaîne détaché n’est créé.
  **U tire le pistolet physique tenu à gauche**, sans coût d’aura ni bonus d’Emperor Time.
  La détection des mensonges et la recherche hors combat n’ont pas de cible dans
  ce duel sans dialogue.
- **Bas + L : Holy Chain**, chaîne du pouce. Un soin après préparation, sans
  hitbox offensive : 18 PV normalement, 30 avec Emperor Time, plafonné à la vie maximale.
  Un coup reçu avant le soin l’interrompt ; il ne ressuscite pas.
- **Arrière + L : Steal Chain**, chaîne de l’index. La seringue doit toucher sans
  être gardée, puis maintenir sa connexion : interruption du porteur ou distance
  supérieure à 24 unités rompt le drainage. Elle retire 40 unités d’aura/seconde ;
  à épuisement, une capacité est retenue et son propriétaire ne peut plus l’utiliser.
  Aucun pouvoir n’est inventé pour un combattant martial sans Hatsu de duel.
- Avec une capacité retenue, **arrière + L sous Emperor Time** la charge dans
  Stealth Dolphin ; le prochain arrière + L l’utilise une seule fois, avec ses
  propres conditions, coût et effets. Emperor Time reste verrouillé jusqu’à cet
  usage et la fin de ses effets. Un nouveau arrière + L détache une gomme active ;
  les effets temporisés doivent finir. Le moteur conserve l’identité et les règles
  de la capacité empruntée. Un duel sans allié ne propose pas de prêt à un tiers.
- **H : Judgment Chain**, chaîne de l’auriculaire. Emperor Time et un contact à
  courte portée sont nécessaires ; aucun seuil arbitraire de PV. La règle annoncée
  est « reste en Zetsu ». Elle persiste après l’arrêt d’Emperor Time. La cible peut
  marcher et combattre physiquement : une demande d’aura, de Hatsu ou de tir Nen
  enfreint la règle et la tue. Les inputs neutres maintiennent le Zetsu pour éviter
  qu’un retour automatique au Ten enfreigne la règle à la place du joueur.

Références : chapitres 83–84 (chaînes, serment, efficacité), 361 et 364
(Steal Chain / Dolphin, coût en vie), 368–369 (inconscience). Les PV de soin,
vitesses de drainage, portées et préparations sont des réglages du duel ; la règle
unique de Judgment Chain adapte le choix de conditions au combat sans dialogue.
Les décès conditionnels terminent la manche dans tous les formats ; l’entraînement
rétablit les PV. `kurapika.test.ts` couvre ces transitions par le moteur réel.

### Theta : pistolet réel, Hatsu inconnu

Theta conserve les fondamentaux du Nen et ses coups physiques. L et U tirent
une balle matérielle ; avant/bas/arrière + L changent la visée et le rythme.
Ces variantes de combat ne sont pas des Hatsu supplémentaires. Les balles
n’exigent pas d’aura et restent utilisables en Zetsu, sous épuisement ou sous
un sceau de Nen. Elles ne drainent aucune aura, n’imposent aucun Zetsu et ne
profitent pas d’un multiplicateur offensif de Nen ; la défense Nen adverse
continue à s’appliquer. Le calibre et la capacité du chargeur restent indéterminés.

Son Hatsu personnel et sa catégorie naturelle restent inconnus : aucune capacité
n’est exposée au vol par Skill Hunter ou Steal Chain. « Neutralisation absolue »
et sa condition de finisher ont été retirées. Les poses de tir et le pistolet
remplacent la présentation de lanceuse d’orbes. Les sources de référence sont
les chapitres 385 et 387 : elle tente de tirer sur Tserriednich pendant son Zetsu
volontaire, elle ne lui impose pas ce Zetsu. `theta.test.ts` vérifie les tirs
pour les deux joueurs et leur interaction avec garde, interruption et vol de Hatsu.

Melody utilise un seul Hatsu musical : L joue ou arrête une performance au sol,
avec 18 frames de préparation, 8 aura au départ puis 6 aura/s. La portée de
36 unités et ces durées sont des adaptations au duel. Aucun dégât, score,
knockdown, hitstun physique, barrière ou finisher offensif ne vient de la flûte.
Les auditeurs proches perdent l’initiative tant que le son les atteint. Un
déplacement, une garde, un coup reçu, la perte de la flûte ou du Nen coupe la
performance ; ses effets cessent aussitôt. E maintenu (P2 : C), aussi accessible
en tactile, couvre les oreilles mais occupe les mains : pas de garde ni d’attaque.
La garde ordinaire et Zetsu ne protègent pas de l’écoute ; le deuxième sceau
de Saiyu la supprime. Le son synthétisé suit le canal de performance, tandis que
le réglage muet du navigateur n’a aucun effet sur les règles de simulation.

L’ouïe corporelle de Melody reste passive, même en Zetsu ou si son Hatsu est volé.
Elle indique la direction du corps réel, un rythme cardiaque régulier ou agité et
la préparation physique visible d’une attaque, sans lire les entrées ni les
réserves d’aura. Après 12 frames d’écoute, une garde manuelle correcte bénéficie
de 3 frames supplémentaires de parade : c’est un équilibrage arcade, jamais une
esquive automatique. Les oreilles couvertes ou un sceau auditif réinitialisent
l’écoute. Une copie du Hatsu demande une vraie flûte et ne copie pas cette ouïe.

### Nen tactique et catégories dans le duel 2D

Les quatre bases gardent leurs commandes contextuelles : Ten au repos, Espace pour
Ren, Espace + garde pour Ken, Espace + bas pour Zetsu, Espace + haut pour Gyo.
Relâcher Aura pendant l’amorce d’un coup engage Ko (20 aura), puis l’impact ou la
fin du coup libère la concentration. Zetsu coupe toute protection et application
d’aura ; il ne rend pas un corps invisible. Ren augmente la puissance au prix de
la réserve. Ken protège aussi hors garde ; sous garde, son absorption est finie
et chaque contact consomme de l’aura. Une attaque très puissante peut le dépasser.

Commandes supplémentaires **à maintenir**, disponibles aussi au tactile :

| Technique | P1            | P2 local      | Effet et contrepartie                                                                                                                                                                                                                                                                |
| --------- | ------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| En        | R             | [             | Profils qualifiés : Hinrigh ≥ 5 m observés (20 u de jeu), Phinks portée inconnue (12 u arcade, concentration fragile). Contacts neutres, sans bonus de parade ; 9 aura/s en plus de Ren et protection dispersée (réglages de duel). Voir [EN.md](./EN.md).                           |
| Shu       | F             | ]             | Enveloppe l’objet réel ou matérialisé porté, ou la pierre du lancer commun. Renforce les coups de cet outil et les objets lancés ; 4 aura/s, 20 % d’aura corporelle engagée sur l’objet. Aucun bonus aux poings nus ni aux balles ordinaires d’arme à feu.                           |
| In        | X             | \             | Dissimule l’aura, les projectiles de Nen et les fils ; conserve le corps et les supports physiques visibles. 3 aura/s, préparation et surcoût sur les attaques cachées. Gyo révèle, En détecte le contact.                                                                           |
| Gyo       | G             | ;             | Gyo oculaire : Ren, lecture de In et des zones adverses (6,4 aura/s). Version faible : 2,4 aura/s sans contre universel à In. G + zone : concentration corporelle ; Aura + G + zone : Ryu et lecture ; Aura + Garde + G + zone : Ko défensif. Voir [NEN_COMBAT.md](./NEN_COMBAT.md). |
| Ryu       | 1 / 2 / 3 / 4 | 7 / 8 / 9 / 0 | Tête / torse / mains / jambes : 76 % sur la zone choisie, 8 % ailleurs ; les zones délaissées deviennent vulnérables. Redistribution maintenue sur une base Ren, coût de 6 aura/s.                                                                                                   |

En ne fournit ni garde ni esquive automatiques, ni connaissance des conditions d’un
Hatsu. Son cercle utilise les mêmes distances que les collisions. Les fils cachés
qui le traversent sont localisés, sans lui attribuer l’analyse visuelle de Gyo.
L’IA lit les gestes visibles et effectue des lectures Gyo périodiques ; sa décision
ne consulte pas un drapeau In secret ni la présence d’un projectile indétectable.
Les commandes supplémentaires sont enregistrées par le mannequin comme les autres
inputs. P continue à mettre le duel en pause.

`nenCategories.ts` applique l’efficacité selon l’hexagone (100 / 80 / 60 / 40 %)
aux **actions apprises**, sans attribuer de nouveaux Hatsu. Le Renforcement agit
sur les coups du corps, sa défense et les objets en Shu. L’Émission agit sur les
projectiles d’aura et le maintien de Shu après lancer ; la Matérialisation sur les
outils matérialisés et le déplacement des constructions (double et gardes LSDF) ;
la Transformation sur les propriétés de l’aura (traction de Bungee Gum, chaleur
de Rising Sun) ; la Manipulation sur les durées de contrôle réglées pour le duel.
La Spécialisation ne devient pas une aptitude accessible à tous par proximité.

`nenAbility.ts` choisit la capacité effectivement utilisée : une page du livre de
Chrollo, un héritage de Benjamin, une chaîne ou le Hatsu retenu dans Dolphin. Les
composantes déclarées dans `data/abilities/abilities.json` sont calculées ensemble
par moyenne géométrique de leurs facteurs de puissance ; les conditions, cibles,
consentements, morts et durées canoniques ne sont jamais multipliés. Copier un
Hatsu ne copie pas l’affinité de son propriétaire.

Emperor Time applique **simultanément 100 % d’efficacité** à toutes les catégories
utilisées par Kurapika : corps, défense, outils, émission et capacité empruntée.
Il conserve son niveau d’apprentissage, ses capacités disponibles et son coût
existant d’une heure de vie par seconde ; il ne crée aucune réserve d’aura.
L’efficacité offensive d’un projectile est mémorisée au départ : un changement
ultérieur de mode ou d’Emperor Time ne réécrit pas le tir en vol.

Le HUD affiche affinité, efficacités, distribution, contacts En et objet en Shu.
Les affinités inconnues restent nommées comme telles : une valeur neutre de 70 %
sert à l’équilibrage, y compris pour les catégories ordinaires d’un Spécialiste,
dont les efficacités ne sont pas universellement établies dans le manga. Les
multiplicateurs, rayons et coûts ci-dessus sont des réglages de duel. Les types
naturels et les catégories des capacités viennent du catalogue canonique, régénéré
avec `node scripts/generate-fighting-nen.mjs` (`nenCatalogue.gen.ts`).

Références de règles : chapitres 83 et 108 (efficacité et Emperor Time), 140–142
(Shu, Ko, Ken et Ryu), 361 et 364 (coût en durée de vie).

### Gel : bras-serpent sans propriétés inventées

Gel conserve sa transformation du bras et l’allonge de ses frappes. Les variantes
directionnelles représentent des gestes avec le même bras ; portées, dégâts,
timings et coûts d’aura restent des réglages du duel. Le nom « Bras-serpent »
est descriptif : le nom officiel, la catégorie et les règles complètes restent
inconnus. Aucun venin, drainage d’aura, mue protectrice, entrave automatique
ou finisher létal n’est attribué à cette capacité. Le contact applique seulement
les dégâts et réactions ordinaires ; la garde et l’interruption continuent à fonctionner.

### Mizaistom : avertissement avant la contrainte

`mizaistomMoveset.ts` conserve dix coups physiques ordinaires et un seul Cross Game :
**L, avec ou sans direction**, montre le carton jaune et annonce « Ne bougez plus :
ni déplacement, ni nouvelle attaque ». L’avertissement ne frappe pas et n’inflige
aucun dégât, stun ou point. La garde ordinaire ne l’annule pas. Le carton et l’ordre
doivent pouvoir être perçus ; les sceaux des sens et les oreilles couvertes sont
pris en compte. L’état et l’ordre sont affichés pour chaque joueur.

`crossGameAction.ts` vérifie un déplacement volontaire, un nouveau saut ou une
nouvelle attaque après l’avertissement : le carton se retourne alors et la cible
est enfermée brièvement dans un parallélépipède. Obéir ne déclenche rien ; un
second L et un coup reçu ne remplacent jamais la désobéissance. La parole et le
Nen de base restent disponibles sous contrainte. Aucun hitstun artificiel, Zetsu,
soin, bonus de dégâts ou finisher n’est ajouté. Un mouvement déjà engagé, une
entrée invalide et un déplacement subi sous un impact ne constituent pas une
nouvelle désobéissance.

`crossGame.ts` porte la condition et sa durée ; `crossGameScene.ts` dessine le
carton jaune et l’enceinte rectangulaire. Le coût de 40 aura, la portée de 28 unités,
la présentation et le délai de réaction de 18 frames, ainsi que la contrainte de
90 frames sont des réglages du duel. L’ordre choisi adapte la capacité au combat
sans dialogue libre. Les cartes bleue et rouge ne deviennent pas des attaques :
leurs usages d’admission et d’expulsion ne sont pas simulés ici. La zone offensive,
les sentences, le mandat aérien et « Cross Game · Verdict » sont retirés.

Les copies conservent avertissement et désobéissance ; fermer la page non marquée
ou perdre le Hatsu dissipe ses effets. Une nouvelle manche efface l’état.
`mizaistom.test.ts` vérifie le moteur, les deux joueurs, l’IA, les copies et le rendu
3D du carton et de la contrainte. Référence : Cross Game montré dans le manga,
lors des préparatifs de l’expédition ; la catégorie naturelle reste inconnue.

### Shizuku : Blinky ciblé et blessures ouvertes

L aspire le type de matière désigné dans le panneau (balles, cartes, pierres ou lames),
uniquement devant le tuyau et à sa hauteur ; ↓ L vise plus bas. Le vivant et les
constructions de Nen restent exclus, même lorsque le type correspond. L’aspiration
commence après le startup et s’arrête à l’interruption, en Zetsu, à l’épuisement,
sous un sceau ou quand la page copiée devient indisponible. → L conserve une frappe
physique avec Blinky. Les utilitaires n’ont aucune hitbox offensive.

← L régurgite seulement le dernier objet effectivement avalé, sous une nouvelle
identité de projectile et dans la direction du tuyau. L’objet est consommé et ses
anciens renforts de Nen ne sont pas restitués ; les objets précédents sont perdus.
Aspirer du sang remplace aussi cet objet mémorisé : le sang peut être rejeté sans
projectile offensif, et l’ancien objet reste irrécupérable.
H aspire le sang par les plaies exposées créées par des coups de Blinky non gardés,
sans seuil de PV. Tenir Y (P1) ou 5 (P2), ou le bouton tactile, occupe les deux mains
pour couvrir au plus deux ouvertures : ni garde ni attaque pendant cette couverture.
Relâcher ne soigne pas les plaies. Plusieurs ouvertures peuvent rester exposées.
Le sang ne vole aucune aura et ne soigne jamais Shizuku. La perte de sang passe par
le verdict commun du combat, avec attribution du décès et Nen post-mortem.

Les nombres de plaies par coup, leur couverture par deux mains, coûts, portées,
durées et pertes de PV sont des adaptations explicites de duel, pas des valeurs
énoncées dans le manga. La règle du sang vient du combat contre Pike (ch. 228) ;
la désignation et le dernier objet relèvent des règles de Blinky à Yorknew.

### Machi : suture, pistage et ligature

- L prépare une suture personnelle : 12 PV après 30 frames, plafonnés à la vie
  maximale. Aucun impact offensif, résurrection ou membre recréé ; un coup reçu
  avant la suture l’interrompt.
- Avant + L et U posent au contact une aiguille et un fil de pistage, sans dégâts
  ni immobilisation. Le HUD indique la direction et la distance de la cible.
  U dirige ce même geste : aucun projectile de Nen détaché n’est créé.
- Bas + L ligature la cible touchée sans garde. Un vrai lien mémorise propriétaire,
  cible et point de contention. Tant que le fil court est maintenu, la cible reste
  à cet endroit, peut employer son aura, mais ne peut pas frapper ni se déplacer.
  Marcher contre son corps ne déplace pas son ancrage.
- Un coup reçu par le porteur, la garde, un autre geste de ses mains ou une
  distance supérieure à 16 unités font perdre la contention : seul le pistage
  subsiste. Arrière + L lâche entièrement le fil. Perdre le Nen, le Hatsu ou la vie
  dissipe le lien ; la manche suivante le réinitialise.
- H exige un fil de ligature encore valide et le consomme sur touche. Les copies
  respectent ces mêmes règles ; Stealth Dolphin attend la libération du fil.
- Le fil visible et la boucle autour du corps correspondent au lien du moteur.
  `stitchedFrames` n’est plus qu’un indicateur dérivé ; il n’impose aucun hitstun.
  Le soin personnel, les coûts, frames, portées, seuil de contention et finisher
  sont des adaptations du duel. La suture ne régénère pas de tissu manquant.

### Lynch : question, coup de poing et réponse privée

`lynchAction.ts` fait de L une question parlée, sans frappe automatique. Le panneau
propose trois questions de duel : identité réelle, état de Nen et usage de In.
La question doit être audible à 18 unités et précéder un vrai contact du poing.
`lynchInterrogation.ts` vérifie la conscience avant et après le coup : aucune
réponse d’une cible morte, mise au sol, endormie en projection ou en blackout.
Le hitstun ordinaire n’est pas une perte de conscience. Une garde qui reçoit le
poing reste un contact ; parade, esquive, projectile, coup de pied et projection
ne donnent aucune réponse. La portée de parole, cette convention de mise au sol,
les questions prises en charge et les 10 aura par réponse sont des adaptations.

La réponse contient seulement le fait demandé, figé au moment du contact :
l’identité du corps réel, même déguisé, son état de Nen ou l’usage de In. Elle
ne prédit aucune commande et ne consulte aucune vérité que la cible ignorerait.
Les deux participants reçoivent un souvenir privé, conservé après la perte du
Hatsu ; aucun texte de réponse ne part dans l’impact, le statut ou le son public.
Le panneau la masque jusqu’au maintien du bouton d’écoute ; en local, il demande
le participant qui consulte. L’écran partagé exige toujours de lire à l’abri des
spectateurs. Les nouvelles manches effacent questions et réponses.

Les dégâts, le stun et le score viennent exclusivement du coup physique normal.
L’ancien malus de défense `soulExposedFrames` et le finisher « Confession » sont
supprimés. Skill Hunter garde les mêmes conditions ; Dolphin termine un seul
interrogatoire et rend ensuite la capacité, sans effacer l’information apprise.

### Voconte : Door et franchissement directionnel

`voconteDoors.ts` transporte les corps réels qui franchissent une huisserie active,
avec leur trajectoire simulée avant les collisions puis après une éventuelle poussée.
L relie ou referme deux cadres physiques du niveau. Avant la manche, chaque siège
capable de Door (`DOOR_CAPABLE_FIGHTERS`) choisit deux huisseries parmi celles du
décor (`voconteDoorSites.ts`, catalogue par type de scène, écart minimal de 20) ;
le choix vit dans `environment.doorFrames`, passe par la relecture et le protocole
PvP, et ne change plus pendant la manche. Sans choix valide, la paire historique
A à x=30 / B à x=70 s’applique. Le cadre de gauche est A (franchi vers la droite,
mène à B), celui de droite B (franchi vers la gauche, ramène à A). Le seuil de
retour fixe l’orientation d’arrivée. Les deux combattants peuvent subir le
transport, sans nettoyage du hitstun, invulnérabilité, impact offensif ou charge
d’esquive. Marcher à contresens ou sauter au-dessus du linteau ne déclenche rien.

`voconteDoorProjectiles.ts` fait passer les projectiles **matériels** (`matter:
'object'`) qui franchissent réellement un cadre ouvert, dans son sens et sous le
linteau : vitesse et cap conservés, sortie de l’autre côté du cadre lié, et le
monde situé entre les deux cadres (couverts, caisses) est sauté. L’aura émise,
les tirs attachés (Bungee Gum, poing télécommandé) et les constructions de Nen ne
passent pas ; le double contrôlé de Hanzo ne se substitue pas à son corps endormi.
Ce passage des objets est un choix de jeu explicite qui s’écarte de la lecture
du manga citée ci-dessous.

La préparation de 18 frames est interruptible. Les deux cadres fournis, leur
position, leurs dimensions, la sortie à deux unités, le coût de 20 aura, la
fermeture manuelle et l’entretien par Nen actif sont des conventions de duel.
Le manga montre des passages directionnels pour les personnes et l’absence
de transport pour les armes et les LSDF (ch. 393–394, 398–399) ; les conditions
complètes d’installation, de sélection et d’entretien restent inconnues.
Door n’hérite ni de la pièce scellée ni des lieux visités de Luini, ni d’une
restriction démontrée à l’intérieur de la planque. Voconte est classé Émetteur.

Skill Hunter conserve les seuils seulement avec une page active ; Stealth Dolphin
reste occupé jusqu’à la fermeture de son réseau puis rend la capacité. Les
prévisions de Parallel Future incluent l’état des portes. Chaque manche le
réinitialise. `voconte.test.ts` couvre le moteur, les copies et les cadres 3D.

### Kalluto — papier et écoute

`kallutoPaper.ts`, `kallutoFrames.ts` et `kallutoFlight.ts` séparent la pose physique
et la manipulation. L et U lancent des fragments dans la zone sélectionnée ; ↓ L
vise les pieds. Seul un fragment qui touche sans garde ni esquive se plante.
→ L et H lancent un flux de papier vers un fragment appartenant à l’utilisateur,
dans la zone sélectionnée. Aucun compteur de coups, bonus de détonation ou seuil
de vie : le flux passe par les collisions, la défense et les dégâts ordinaires.
Le papier planté reste physique après interruption du Nen ; le flux perd alors
sa poursuite. Chaque nouvelle manche repart sans papier ni poupée.

Écoute et attaque utilisent des papiers distincts. Seul un fragment **fixé à une
personne** peut alimenter une poupée : confectionner la poupée engage un fragment
déjà planté sur le sujet (`kallutoListeningFragment.ts`), celui de la zone
sélectionnée, sinon le plus récent, un seul par sujet. Ce fragment d’écoute
(`listening` sur `PlantedPaper`) ne guide plus le serpent ni ne bloque une
nouvelle marque dans sa zone ; les marques de guidage, elles, n’alimentent aucune
poupée. Espionner coûte donc une marque offensive : il faut replanter pour
attaquer. Les confettis dispersés restent une matière physique, ramassable et
réutilisable par le serpent, et ne deviennent jamais des capteurs. Aucun papier
n’est créé : la poupée et le fragment sortent de la réserve finie.

← L confectionne une poupée du sujet marqué. `kallutoListening.ts` relaie les
paroles émises par T/V ou Parler à proximité de ce sujet, indépendamment de la
distance entre le sujet et la poupée. Aucun accès aux pensées, aux statistiques
d’aura, aux commandes silencieuses ou au futur. Le Nen indisponible, la perte de
la page copiée, la privation d’ouïe ou les oreilles bouchées empêchent l’écoute.
Les copies utilisent les mêmes conditions et gardent leurs propres papiers.

Le panneau permet aussi de prononcer un texte libre (160 caractères dans l’interface).
La poupée relaie exactement ce texte s’il a été émis dans son rayon audible.
Les quatre zones, la phrase par défaut « Je suis ici. », les coûts, les temps,
les vitesses, les dégâts et le rayon audible sont des adaptations du duel, pas
des restrictions attribuées au manga. Le panneau expose les zones plantées,
la confection de la poupée et la dernière parole réellement reçue.

### Padaille : trois outils choisis sur la main droite

`padailleMoveset.ts` conserve les coups physiques ordinaires et les trois formes
montrées au chapitre 391 : **L : marteau**, **avant + L : foret**, **bas + L : hache**.
Chaque commande transforme la main droite et engage une frappe physique de l’outil
choisi. **Arrière + L** rétablit la main normale, sans attaque ni dépense d’aura.
Le choix est direct et ne consulte aucun tirage aléatoire. Les quatre gestes ont
une préparation et une récupération : aucun changement gratuit pendant un coup.

`padailleWeapon.ts` mémorise l’outil au démarrage réel du coup, jamais lors de sa
mise en buffer. Marteau, foret et hache ont des rythmes et portées distincts ; la
garde, la distance et l’interruption continuent à compter. Le foret ne traverse
pas automatiquement une garde et la hache ne garantit ni mutilation ni mort.
Les coûts de 20 aura par frappe, timings, dégâts et portées sont des réglages
arcade. L’outil reste en place jusqu’au changement, au retour à la main normale
ou à la perte du Nen ; aucun délai canonique de trois secondes n’est inventé.

`padailleFigure.ts` remplace visuellement la seule main droite par l’outil connecté
au poignet. `padaillePoses.ts` anime ce même bras dans les deux orientations.
Aucun bonus général ne renforce les autres coups. Faux, hache de jambe, lance,
canon corporel, bouclier, plaque blindée, foreuse souterraine, étau organique et
« Arme ultime · Mise à mort » sont retirés du moveset et de ses conditions.

Une page copiée représente la frappe au marteau et demande la main droite libre :
Chrollo doit conserver la page au signet et fermer son livre. Stealth Dolphin
exécute la technique effectivement retenue, conserve l’outil pendant cet usage
et peut rétablir la main avant de rendre la capacité. Les deux copies conservent
les frappes physiques, sans bonus général. La manche suivante efface la forme.
`padaille.test.ts` vérifie choix, collisions, garde, interruption, buffer, copies,
perte du Nen et position des modèles sur le bras droit.
