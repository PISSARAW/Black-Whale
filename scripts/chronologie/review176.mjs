import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'
import { edges43 } from './review43.mjs'

// Each key refers to the start of the existing extract, unless the action
// is explicitly named. A shared cut is not, on its own, a synchronisation.
const notes = {
  '373.0':
    'Benjamin situe la confrontation dans l’après-midi. Au chapitre 413, Benjamin indique que le massage habituel de Camilla finit à 15 h. Si elle a gardé cette routine au J2 malgré son projet, la sortie de 1002 suit 15 h. Aucune durée entre massage et sortie n’est donnée.',
  373.1:
    'Les gardes font le tour pendant la résurrection. Depuis la porte, 30 à 54 s jusqu’à la chute. Dans cette hypothèse, la transmission à Benjamin se produit pendant les 8 à 37 s suivantes, sans trajet supplémentaire.',
  373.2:
    'On date l’arrivée des gardes après le chat. Le trajet vers la 1001 et le temps de s’asseoir pour Benjamin se chevauchent. Sa mention de l’après-midi impose de réserver au moins 66 s avant 18 h.',
  404.2:
    'À 8 h la permutation a déjà eu lieu. Le dernier acte en 1009 et la découverte par les soldats encadrent la perte de contrôle seulement si elle cause l’inconscience. Avec 10 h ± 30 min, la nouvelle borne vient de 417.2. À dix heures exactement, retrancher dix heures à 13 h 45 et 14 h 16 donne 03 h 45 à 04 h 16.',
  '405.0':
    'Les 12 premiers mots du joueur et de son interlocuteur prennent 4 à 6 s. On teste une coupe courte du casino à la caméra, avec au plus une minute après la fin des 84 mots de réponse. Aucun déplacement de Hisoka ne garantit ce raccord.',
  405.1:
    'Le regard se place pendant les 42 s au plus de la réponse. Il peut donc précéder la consultation de 102 s au plus dans la variante de coupe courte. Si les deux lieux sont montés en parallèle, revenir au modèle précédent.',
  '406.0':
    'On remonte des 742 mots chez les Xi-Yu à l’émetteur, puis au départ de Nobunaga. Pour le dédale, on teste un trajet direct de 2 à 5 min jusqu’au bureau puis 1 à 5 min vers la trappe, en plus des dialogues. Sans ces plafonds, conserver la plage précédente.',
}
function chapter(n, ids, lines) {
  const values = lines.trim().split('\n')
  assert.equal(ids.length, values.length, String(n))
  ids.forEach((i, k) => {
    const id = n + '.' + i
    assert(!notes[id], id)
    notes[id] = values[k]
  })
}
chapter(
  359,
  [1, 2, 3, 4],
  `
Woody est mort avant l’examen. Les 88 à 144 s du constat incluent la discussion avec Bill et ne précisent pas la seconde du décès.
On remonte du retour de Kurapika et Oito en 1014 en laissant une à dix minutes pour la sortie et les contrôles. Les jumelles ne suivent pas cette escorte.
Kacho baisse la voix après 25 à 55 s de réception et au plus dix secondes à la porte. La réponse de Fugetsu ne retarde pas le retour vers Woble.
Le premier regard sur les corps précède les questions de Kurapika de 30 à 79 s. Les gardes n’ont pas été tués au moment de ce regard.`,
)
chapter(
  360,
  [0, 1],
  `
L’appel radio en 1014 fournit un point commun avec Theta. On recoupe les durées avant et après le message au lieu de cumuler les deux conversations.
La mort de Kurton et la riposte de Kurapika tiennent dans les 43 à 75 s avant le vol. Le temps de la recherche des survivants est déjà en amont.`,
)
chapter(
  361,
  [0],
  `
Le bilan des deux heures de voyage vient après le vol. L’attente des soldats est comprise dans les 135 à 402 s à retrancher de 14 h.`,
)
chapter(
  362,
  [0, 1, 2, 3, 4],
  `
Les Hunters de Luzurus répondent dans leur propre suite. Leur présence à 16 h ne mesure pas le délai écoulé depuis la radio.
Izunavi décrit la bête à Tyson. La réponse peut coïncider avec les questions de Luzurus, sans liaison entre les suites.
La bête est visible du lecteur pendant 9 à 17 s estimées. Salé-Salé ne réagit pas et ne fournit donc aucun signal de départ.
On cale la réception chez Theta sur l’émission de Kurapika. Le débat sur la formation se poursuit après ce point commun.
Halkenburg voit les gardes à terre. Le réveil du groupe à 16 h borne la suite, sans donner la durée de l’évanouissement.`,
)
chapter(
  363,
  [0, 1, 2, 3, 4],
  `
Le bilan transmis à Zhang Lei mentionne les interrogatoires. Il est donc postérieur au début des questions en 1014. Aucun temps de transmission mesuré.
Benjamin doit encore intervenir et sortir après les 63 à 95 s entre Camilla et Nasubi. On conserve 30 à 300 s pour cette transition.
Le commandant répond avant le rassemblement en 1001. La mobilisation peut commencer pendant ses 179 à 272 s de paroles.
Les ordres et le trajet de Vincent aboutissent à la sonnerie. Les pensées des autres princes ne prolongent pas ses 81 à 321 s.
Sandra est déjà blessée quand Kurapika la voit. La scène date le constat et réserve 29 à 47 s avant l’attaque visible.`,
)
chapter(
  364,
  [0, 1],
  `
On retranche les 72 à 135 s du combat au premier retour de son en 1001. Vincent ne traverse pas deux fois le seuil.
La liaison fait entendre la mort à Benjamin. Les 118 à 186 s incluent sa réaction et l’envoi de Babimyna, pas l’ensemble de la marche du remplaçant.`,
)
chapter(
  365,
  [0, 1, 2],
  `
La ligne avec Benjamin est occupée avant la prise de parole de Maor. Les 57 à 102 s de l’appel remontent jusqu’à la 1001.
La convocation à quinze minutes borne la discussion avec Maor si l’escorte est ponctuelle à une minute près.
Le relevé commence avant la marche devant la 1008. Si le plan de table à 16 h suit directement la présentation, il faut retrancher les 94 à 327 s de tout le relevé.`,
)
chapter(
  367,
  [0, 1],
  `
Maor interrompt la marche dans le salon. On retire 113 à 176 s et au plus 30 s de transition avant que Bill ne détourne les regards.
Le pouvoir s’active 52 à 84 s après le début du relevé. Le cafard atteint la 1013 puis la 1012. Le dépassement d’une heure porte sur la reconnaissance, pas sur les 143 à 233 s de prise de contrôle.`,
)
chapter(
  368,
  [0, 1, 2, 4],
  `
Le changement de point de vue vers la 1012 ne retarde pas la vision d’Oito. On laisse au moins les 22 s de réaction avant le malaise de 21 h.
La vision de la 1014 commence au même instant que l’agression en 1012. Ni l’appel ni le constat ultérieur ne datent le décès clinique.
Le signalement doit parvenir à Hanzo et Biscuit avant leur échange. On garde 22 s à 15 min depuis la vision, sans confondre soupçon et arrestation.
La durée de formation demandée par Tserriednich concerne l’avenir. Theta ne reçoit pas de signal direct depuis la 1012.`,
)
chapter(
  369,
  [4, 5, 6],
  `
Si les apartés des groupes se superposent, les deux marges de vingt secondes du relevé disparaissent. La ligne blanche vient après le regroupement.
On teste une ouverture à 9 h pile. Après l’appel au silence, la décision occupe les secondes 29 à 59 si les apartés ont lieu ensemble. La possession elle-même peut rester invisible.
Les deux déclarations suivent 86 à 156 s de règles. La connaissance antérieure du Nen ne date pas la réponse de Furykov.`,
)
chapter(
  370,
  [0, 1, 2],
  `
Loberry panique après les réponses. Sa réaction de 2 à 7 s précède la fixation des serpents.
Les quatre créatures attaquent simultanément. Les onze secondes concernent la victime entière et ne se multiplient pas par quatre.
Le constat suit les onze secondes de l’attaque. L’interrogatoire de 9 h 45 ne commence pas nécessairement dès la découverte.`,
)
chapter(
  371,
  [1, 2],
  `
Le débat de la Brigade sur la cible précède le plan funéraire. Personne n’effectue le trajet du réfectoire à la chambre du roi dans cette coupe.
Le cercueil de Momoze fournit une borne après sa mort au J1. Le dialogue de la Brigade peut encore se poursuivre au changement de plan.`,
)
chapter(
  372,
  [0, 1],
  `
Le cadran de 10 h 01 précède la projection du double. La marche hors champ de 1 à 60 s domine la datation de la fin des aveux.
Après les aveux, Hanzo agit en 12 à 22 s. Son retour vers son corps ne précède pas le décès de Tuffdy.`,
)
chapter(
  374,
  [3],
  `
La trappe se soulève au terme du trajet. L’heure de 1 h 27 ne montre pas les secondes et le conduit prend 3 à 120 s. Le plan de 1 h 30 est ailleurs.`,
)
chapter(
  375,
  [0, 1],
  `
Le salut de Tyson n’est pas entendu chez Marayam. La minute de silence ne peut être empruntée comme durée de son dialogue avec Izunavi.
La rupture entre salon et couloir empêche d’utiliser leur proximité physique. Le trajet de retour vers le cours reste conditionnel.`,
)
chapter(
  376,
  [1, 2, 3, 5, 6],
  `
Le premier plaidoyer occupe 27 à 42 s avant la réplique adverse. On remonte depuis la décision du juge, sans ajouter les escortes au début.
Les 15 à 24 s de contestation précèdent directement Cleapatro. La séparation des escortes n’a lieu qu’après sa réponse.
Si les gardes parlent en marchant, les 25 s maximales de séparation recouvrent les 15 s maximales du dernier échange. Le raccord de 10 h 05 reste hypothétique.
Si le cartouche donne le début de l’attaque à 10 h 05 pile, dix secondes de prédation puis une réaction de 0 à 15 s précèdent la fermeture du salon.
La contestation suit les 43 à 71 s d’instructions de Kurapika. Bill peut se poster pendant ces instructions.`,
)
chapter(
  377,
  [0, 1, 2],
  `
Les jumelles planifient le concert du dimanche. Le début du morceau au J8 ne mesure pas le délai de préparation au J4.
La sortie de Chrollo dépend des 202 à 318 s de discussion collective. Le projet musical des jumelles n’est pas un trajet vers le réfectoire.
La marche avec Shizuku et Bonolenov peut couvrir leur dernière discussion. On teste une arrivée dans le passage à 10 h après 1 à 15 min de marche. Une recherche déjà en cours à 10 h permet un départ antérieur.`,
)
chapter(
  378,
  [0, 1],
  `
Les 22 contacts de Morena appartiennent à une seule cérémonie. Le premier déplacement autonome de Luini peut survenir bien plus tard.
La découverte précède la fuite de Luini de 46 à 140 s. Les gardes du hangar ne participent pas encore à la visite du bureau.`,
)
chapter(
  379,
  [0, 1],
  `
On réserve le dialogue de fuite puis au moins 15 s pour reprendre le chemin du bureau. La téléportation de Luini ne transporte pas la Brigade.
Le récit de Cashew précède le compte rendu de Mizaistom. Le plan de sa cabine à 10 h ne garantit pas qu’elle vient juste d’y entrer.`,
)
chapter(
  380,
  [0, 1, 13, 14],
  `
Le redéploiement suit l’entretien avec Cashew et inclut les appels. Il ne faut pas attendre que chaque agent soit déjà à son poste pour dater l’ordre.
Si la visite mène directement à la réception chez Wang à 10 h, retrancher les 96 à 147 s du tour pendant lequel Ken’i parle en marchant.
On date le messager. Il interrompt Mizaistom après 92 à 146 s avec les deux frères. Le chemin jusqu’à Fugetsu suit ce message.
Le panorama à 10 h établit la présence des frères. Il ne donne pas l’heure à laquelle Mizaistom les aborde.`,
)
chapter(
  381,
  [0, 1],
  `
L’entretien de Fugetsu précède la communication à Melody. Les préparatifs de l’appel peuvent prendre jusqu’à dix minutes dans le scénario retenu.
Les 72 h de surveillance commencent à la décision de Kaiser. Le passage du commissariat à la prise en charge ne se déduit pas de ces trois jours.`,
)
chapter(
  382,
  [0, 1, 2, 3, 4, 6],
  `
Le contrôle avant l’audience et le premier tir réclament 73 à 135 s. Le choix du jour et l’analogie avec la visite matinale du J3 restent discutables.
L’interception par la bête précède la tentative sur lui-même. Le retour en 1009 prend ensuite une à quinze minutes dans le modèle.
Shikaku peut parler à la radio pendant le retour du prince. La vue du couloir borne la formation sans ajouter la durée entière de la liaison.
La flèche et le transfert ne forment qu’un impact. La réponse de Sumidori vient après la secousse perçue en 1014.
Le garde appelle après avoir trouvé Salé-Salé. Le banquet à 20 h ne fournit aucune durée entre le décès et cet appel.
La perception de Kurapika peut commencer pendant la formation, six secondes avant la flèche, ou une seconde après. Le cours exclut un signal antérieur à 9 h.`,
)
chapter(
  383,
  [2, 3, 4, 5, 6],
  `
La capsule part après la course. Le regard de Keeney se superpose à l’éjection, le souvenir de Melody n’ajoute aucune seconde.
Les mains apparaissent après 19 à 69 s de progression et de dialogue. Le mouvement des mains ne démarre pas à la première note du solo.
Kacho agit après 2 à 13 s de danger. L’ouverture du passage et l’ordre à Fugetsu se recouvrent en partie.
La mort se situe entre la séparation et l’arrivée de la réplique. La fermeture de la porte ne prouve pas une mort instantanée.
Le double rejoint Fugetsu après 7 à 23 s depuis la poussée. Les paroles rassurantes viennent après son apparition.`,
)
chapter(
  384,
  [1, 2, 3],
  `
Onior mange pendant le montage des chefs. Les 300 à 455 s de Wang ne sont utilisables que si le plan de table suit immédiatement sa réunion.
Brocco Li contemple le tableau en un autre lieu. Aucun trajet entre les deux chefs ne sépare nécessairement les plans.
La leçon avec Theta ne devient pas continue jusqu’au tir du lendemain. La mesure de maîtrise ne donne pas la durée de la nuit.`,
)
chapter(
  385,
  [1, 2, 3],
  `
Si le paysage surgit à la première note de 21 h 00 min 37 s, le tir précède ce changement de 0 à 3 s. Si Theta rejoint un morceau déjà commencé, rétablir la plage large.
Les gardes et Salkov entrent une seule fois après les trois minutes du solo. Le chapitre 387 montre la même entrée.
Le malaise suit 38 à 66 s d’échange. Le transport par Salkov ne doit pas être ajouté avant la chute.`,
)
chapter(
  386,
  [0, 1, 2, 3, 4, 5, 6, 7],
  `
Le réveil permet la reconstitution du tir. Un transport de 5 à 90 s ne mesure pas la perte de conscience. On conserve la marge de réveil.
Kaiser propose une boisson à Melody. Le salut matinal ne donne ni horaire de service ni contact avec Halkenburg.
Le corps de Sumidori est déjà présent lors de l’examen. La durée du transfert de la veille ne s’ajoute pas au test du J9.
Le corps de Shikaku apparaît à la sonnette. Le tir suit de 12 à 26 s et provoque la réaction entendue en 1007.
Le Nen est senti pendant l’approche de Shikaku. L’intervalle de 17 à 26 s avant la sonnette ne s’ajoute pas à un second trajet.
La première réaction précède la convocation de Kanjidol. On déduit du rapport de 10 h la réponse locale puis le chemin jusqu’à Benjamin.
La réaction de la 1014 partage la secousse de la 1007 à trois secondes près. Les 194 à 295 s de négociation suivent cette perception.
Le prince demande un chronométrage. La fermeture des yeux ne sert pas d’horloge commune avec la démonstration de Kurapika.`,
)
chapter(
  387,
  [1, 2],
  `
La vision précède exactement de dix secondes le tir de Theta. Si le tir tombe juste avant la première note, la vision est dans la même minute.
Les gardes entrent dans la réalité perçue par Theta et le prince. Leurs deux apparitions sont simultanées, ce qui exclut de les placer jusqu’à 21 h 18.`,
)
chapter(
  388,
  [0, 1, 2],
  `
La démonstration suit la négociation en 1014. Les essais de la 1004 n’ont pas besoin de se terminer pour que Kurapika commence.
Oito reste dans la chambre attenante. Le passage montré dans les deux premières minutes du test ne date pas son arrivée.
Rihan analyse Tubeppa en 1005. La durée des essais en 1014 ne constitue pas un temps de marche de Rihan.`,
)
chapter(
  389,
  [2, 3, 4],
  `
Les enquêteurs peuvent déjà approcher pendant la conversation de 11 h 30. Si leur intervention précède la surprise en 1006, réserver au moins 41 s à celle-ci.
La surprise est déclenchée par l’arrivée de Giuliano. L’anniversaire fictif ne donne aucun horaire de fête.
Après la discussion de Tyson, on garde au moins 30 s de paroles en 1007 avant les gardes en 1002. Il s’agit d’un ordre éditorial conditionnel.`,
)
chapter(
  390,
  [0, 1, 2, 3, 4, 5],
  `
La pièce reste en main au changement de chapitre. Le contrôle par Coventoba vient 47 à 74 s après le début du rapport de Tenftory.
On laisse finir les 9 à 19 s d’examen et au moins 30 s de mobilisation. Le prince va chez Onior, pas au bureau du niveau 4.
L’ordre de mission peut passer par téléphone après la rencontre avec Onior. L’attente des Xi-Yu ne dure pas le temps de la descente du prince.
Les consignes prennent 18 à 33 s avant une marche de 1 à 5 min jusqu’aux restaurants. La surveillance se poursuit en mouvement.
Lynch et Zakuro interrogent le client après le repérage. La séparation avec Hinrigh ouvre deux recherches parallèles.
Hinrigh rejoint le duo après l’interrogatoire. Il touche les armes des soldats avant de s’éloigner. Les canons transformés tirent ensuite.`,
)
chapter(
  391,
  [0, 1],
  `
Le combat suit les 89 à 156 s de l’action de Hinrigh. Les recherches de Lynch n’attendent pas nécessairement la fin du combat.
Zakuro poursuit avec Lynch la recherche engagée au restaurant. La même projection de sang donne une limite si elle n’est pas renouvelée.`,
)
chapter(
  392,
  [0, 1, 2],
  `
La vérification de Hanal précède l’approche du faux Hisoka. Les 32 à 65 s de ce contrôle ne couvrent pas toute la recherche.
La discussion en marchant puis la réponse de Lynch précèdent la frappe de 32 à 58 s. On date la frappe elle-même au souvenir de 405.2.
La proposition de Luini au bureau prend 81 à 139 s. Le coup de Nobunaga vient après sa réponse et non au premier mot de Luini.`,
)
chapter(
  393,
  [0, 1, 2, 3],
  `
Le réveil de Zakuro suppose le coup de Lynch déjà porté et la fin du face-à-face. On réserve au moins dix secondes après le coup pour la fin de l’échange montré en 392. La durée de son inconscience reste ouverte.
Le faux Hisoka doit avoir abandonné l’apparence de Lynch. L’appel et la recherche du cinéma peuvent se superposer au trajet de Hinrigh.
Wang sait Luini mort lorsqu’il parle à Hinrigh. Le temps de transmission est inconnu, mais les 30 à 47 s avant le coup sont à préserver.
Après la discussion au cinéma, Hinrigh rejoint Wang au même niveau. On compte 111 à 180 s sur place et 1 à 5 min pour les rejoindre.`,
)
chapter(
  394,
  [0, 1],
  `
Tassi se penche pour le couteau après l’inspection. Le temps de franchissement ne s’ajoute pas au délai de négociation avec le soldat.
La première image du repaire suit de 2 à 10 s le mouvement vers le seuil. La mort vient ensuite, après le transfert.`,
)
chapter(
  395,
  [0],
  `
On situe la consultation en direct et non l’heure de la vidéo. Deux à huit secondes de lecture puis 30 à 300 s de trajet avant la paroi. Le briefing peut être donné en marchant.`,
)
chapter(
  398,
  [0, 1, 2, 3],
  `
Les 234 à 362 s de recherche derrière la cloison précèdent le volontariat. La marche depuis la caméra est comptée une seule fois.
Les 170 mots avant la transformation de l’huître donnent environ 56 à 85 s, plus le geste. Les consignes au porteur viennent après la transformation.
Hinrigh est déjà entré quand Nobunaga part. La vérification du détecteur à l’extérieur peut couvrir son inspection des portes.
L’hypothèse des caméras dans la pièce aux sept portes appartient à leur inspection. On la place à 82 à 153 s du passage de Nobunaga.`,
)
chapter(
  399,
  [0, 1],
  `
La laverie est atteinte après la salle des portes. La marche et le dialogue se partagent les dix minutes d’absence annoncées par Phinks.
L’expulsion précède le retour visible auprès de Phinks. Hinrigh peut dissimuler l’émetteur pendant que Nobunaga est déjà dehors.`,
)
chapter(
  400,
  [0, 1, 2, 3],
  `
On date les retrouvailles. Les premières lectures du signal les précèdent. Si Phinks rappelle les dix minutes après 30 mots, retrancher au moins 10 s au plafond de douze minutes.
Le double de Kacho et Melody sont déjà avec Kaiser. Les 288 à 447 s de dialogue peuvent recouvrir une partie de l’attente de Fugetsu.
Le repos de Fugetsu et ses essais ne sont pas un trajet de Melody. On conserve l’incertitude jusqu’à l’escorte dans le couloir.
Le croisement des deux escortes relie les scènes judiciaires. Les dix minutes de visite sont un droit accordé et non un retard à ajouter avant la rencontre.`,
)
chapter(
  402,
  [0],
  `
Les refus précédant la 1001 et le retour à 8 h 50 bornent la tournée. Une porte qui reste fermée ne fournit pas un temps de réponse uniforme.`,
)
chapter(
  404,
  [0, 1],
  `
L’étude des pièces suit la demande de visite. La valeur inscrite ne date pas la consultation à la minute et le rendez-vous peut être différé.
Le retour sur l’embuscade montre la même flèche que le plan de 6 h 45. On conserve les consignes à Vict et l’approche avant le transfert.`,
)
chapter(
  405,
  [2, 3, 4],
  `
On date le coup sur Bonolenov, commun au souvenir et au chapitre 392. La mort ultérieure de Lynch et la découverte du corps au J12 sont deux autres événements.
Au retour de Nobunaga, 122 à 208 s de conversation et de descente précèdent le message. Puis 60 et 151 mots, et 2 à 5 min de marche directe dans la variante courte.
Si Morena entend le même message que la Brigade, ajouter 20 à 30 s de diffusion et au plus cinq minutes pour rassembler le groupe. Une rediffusion romprait ce raccord.`,
)
chapter(
  406,
  [1, 2, 3],
  `
Entre la découverte et le changement de signal, on réserve au moins 247 s aux 80 mots du rapport puis aux 662 mots de la déduction. Si les deux précèdent midi, la découverte doit précéder 11 h 56.
Le départ du cortège à midi permet la recherche dans la foule. Le changement de niveau prévu à 13 h ne mesure pas la marche de Chrollo.
La réflexion sur les trésors peut accompagner la recherche au téléphone. On teste la même minute de passage en foule sans dater la conception initiale du projet.`,
)
chapter(
  407,
  [1],
  `
Le signalement à 13 h ne resserre pas la plage de l’accueil. Les deux discussions avec Morena représentent ensemble 3 520 mots avant le signal commun.`,
)
chapter(
  408,
  [0],
  `
Le récit finit sur la première annonce. Les souvenirs de Morena sont racontés pendant les 1 977 mots, sans nouveau saut dans la durée de la partie.`,
)
chapter(
  409,
  [0, 1],
  `
La secousse qui révèle la cachette vient après le baiser. Elle ne peut servir de seconde horloge sans une autre scène identifiant le même choc.
On attend la fin des consignes du niveau 3. La réponse de 223 mots recouvre le niveau 2, puis le niveau 1 peut encore parler pendant les 30 derniers mots.`,
)
chapter(
  410,
  [0, 1],
  `
Les deux cartes sont retournées au même signal. La confirmation orale est distincte du choix sous manipulation. Aucun intervalle fiable jusqu’à la fouille de 3101.
Le rapport radio sur les Heil-Ly n’est pas une conséquence datée du oui de Borksen. On conserve seulement le lien conditionnel avec le rapport sur le troisième prince en 417.`,
)
chapter(
  411,
  [3, 5],
  `
Sarahell part après 194 mots et doit atteindre le cours de 9 h. Si elle reste en classe, son observation de la chambre suit son trajet sans retour à la détention.
On place le regard de Sarahell après les 145 mots d’ouverture et avant les 501 mots précédant l’annonce. La présence d’Oito peut être plus longue.`,
)
chapter(
  412,
  [0, 1, 2],
  `
La protestation reprend la dernière phrase de 411. Les 119 mots franchissent 9 h 16 si les rires et les pauses compensent un débit rapide.
Le service du repas ne rattache pas le souvenir à la tournée judiciaire du J10. Les deux groupes n’échangent aucun appel.
Le salut de Beyond ouvre une autre pièce. Les dernières pensées de Kurapika peuvent se poursuivre pendant cette rencontre sans en dater le début.`,
)
chapter(
  413,
  [1, 2, 3],
  `
La réflexion de Halkenburg constitue la dernière activité retenue avant la perte de contrôle. Elle doit précéder le constat de son inconscience dans la 1009.
Le délai de dix heures jusqu’au coma est celui de Benjamin. On ne l’utilise pas comme durée de la permutation de Halkenburg, malgré le nombre identique.
La défense de Furykov et l’inspection des fioles suivent l’ordre pour la 1009. L’appel de mobilisation doit encore précéder le message radio de 14 h.`,
)
chapter(
  415,
  [1, 6, 7, 8],
  `
Les cartes sont présentées après la discussion de 13 h 50. Il reste 58 mots avec Babimyna avant la coupe vers la sirène. La durée d’écriture reste la variable principale.
Le rassemblement est confirmé au début du rapport en 417. La marche depuis la 1006 doit être terminée avant les 460 mots restants.
Le soldat signale déjà à Benjamin l’intervention contre Kanjidol. Ce signalement date la contention en amont et ne prouve pas que le témoignage de Ridge a déjà eu lieu.
La mention de la protection de Fugetsu ne relie pas le départ de Seiko au déplacement de Benjamin au ministère. Les deux trajets restent indépendants.`,
)
chapter(
  416,
  [1, 2, 3],
  `
Le sacrifice suit les 84 mots en détention. Les trois secondes de l’ultimatum font partie de la phase précédente, avant le premier ordre en salle.
La demande du pistolet est racontée deux fois. Vantine a déjà averti le prince, mais les soldats peuvent attendre à la porte pendant les instructions.
Le tir clôt la marche du groupe et les préparatifs du prince. Le chemin le plus lent commande le tir, au lieu de cumuler les deux parcours.`,
)
chapter(
  417,
  [0, 1, 2, 3, 4, 5],
  `
Les paroles suivent le coup de feu commun. On n’ajoute pas les coups de pied avant la première réplique de Benjamin.
Le rapport doit intégrer le retour des deux princes et l’identité vérifiée de Balsamilco. Leur arrivée peut être antérieure à celle de Benjamin.
La découverte fixe désormais aussi la borne tardive du décès du corps initial, seulement si le contrôle cesse avant la découverte.
Les 54 mots de fin du rapport et les 229 en présence des princes viennent après le placement. Le moment de sortie de la salle à manger reste libre.
Le passage de Zhang Lei précède le signal alors que le compte rendu suit la pulvérisation. Le même rapport en 410 et 417 reste une hypothèse.
La décision de recourir à la procédure peut précéder la présentation de Benjamin au ministère. La préparation juridique ultérieure ne fournit pas de durée de marche.`,
)
chapter(
  418,
  [0, 1, 2, 3],
  `
Les dix secondes réelles s’écoulent après la demande d’eau. L’essai précédent de 2,92 s n’est pas la durée de la demande d’arme.
On impose exactement la même seconde pour la détonation de 416. La prédiction n’avance pas l’impact dans le temps du navire.
La lecture du testament doit attendre les ordres donnés à Salkov. La vérification des occupants peut en revanche chevaucher sa dispute avec Vantine.
Le prince part après les dernières volontés et avant de tester la portée. L’heure de remise du cercueil le lendemain ne fixe pas son départ.`,
)
chapter(
  419,
  [0, 1, 2, 3, 4],
  `
L’hypothèse de 36 m à parcourir suppose le point de départ au centre du champ. La borne dépend de cette géométrie et non du seul rayon annoncé.
Le claquement de porte accompagne la rupture du signal. Le délai jusqu’aux quatre victimes n’est pas à répéter pour chaque soldat.
Les tirs qui précèdent l’activation sont réels. Le tir anticipé pendant la prédiction ne retarde pas le début de la nouvelle lecture.
L’alerte est postérieure aux dépositions des survivants. La seconde consigne au casino est traitée comme la suite du même message, sous réserve d’une répétition.
L’entrée au casino précède la vue des patrouilles. La durée de la diffusion limite le trajet uniquement si les deux fragments sont contigus.`,
)
chapter(
  420,
  [0, 1, 2, 3],
  `
L’inspection se place après les deux fragments totalisant 100 mots. Le nombre de corps ne mesure pas le temps de leur mise à mort.
Hisoka se trouve initialement hors de portée. Les bruits du jeu ne relient pas cette partie à celle observée par Bonolenov le matin.
Le dialogue de la vision se répète en partie. L’esquive accompagne la question réelle. Aucun second duel à ajouter au trajet.
Les sorties bloquées motivent la descente. Le temps de recharge dépend des usages antérieurs et ne remplace pas un chronomètre de fuite.`,
)

export const baseline = (r) => r.review43 ?? r.replay ?? r.model ?? r
const split = (w) => Math.floor(w.lo / 60) !== Math.floor(w.hi / 60)
export function review176(rows) {
  const windows = new Map(),
    edges = [...edges43]
  const link = (a, b, min, max) => edges.push(max == null ? [a, b, min] : [a, b, min, max])
  function bound(id, lo, hi) {
    const w = windows.get(id)
    w.lo = Math.max(w.lo, lo)
    w.hi = Math.min(w.hi, hi)
    assert(w.lo <= w.hi, id)
  }
  for (const [id, r] of rows) {
    if (!r.day) continue
    const { lo, hi } = baseline(r)
    assert.equal(split({ lo, hi }), Boolean(notes[id]), id)
    windows.set(id, { day: r.model?.day ?? r.day, lo, hi, why: '' })
  }
  assert.equal(Object.keys(notes).length, 176)
  const aux = (id, lo = 0, hi = 86399) => windows.set(id, { day: 12, lo, hi, why: '' })
  const read = (a, b, extra = 0) => {
    const t = rows.get(a).reading
    link(a, b, t.min, t.max + extra)
  }
  // Seven wide cases. The massage is a cross-day assumption, never a
  // difference constraint between J2 and J12.
  bound('373.0', 15 * 3600, 64799)
  read('373.0', '373.1')
  read('373.1', '373.2')
  for (const [id, day] of [
    ['shot', 2],
    ['transfer', 2],
    ['revival', 2],
    ['reply', 2],
    ['attack', 2],
  ])
    windows.set(id, { day, lo: 0, hi: 86399, why: '' })
  link('373.0', 'shot', 29, 52)
  link('shot', '373.1', 0, 3)
  link('373.1', 'transfer', 2, 19)
  link('transfer', 'revival', 0)
  link('373.1', 'revival', 5, 26)
  link('revival', '373.2', 2, 11)
  link('373.0', 'reply', 105, 324)
  link('373.2', 'reply', 66, 233)
  bound('reply', 43200, 64799)
  link('reply', 'attack', 17, 27)
  bound('373.2', 43200, rows.get('373.2').second12.times[0][2])
  aux('control')
  link('413.1', 'control', 0)
  link('control', '417.2', 0)
  link('404.2', 'control', 34200, 37800)
  const net = rows.get('406.0').review12.network
  aux('entry')
  aux('oyster')
  aux('return', 42300, 43199)
  aux('announcement')
  link('405.0', '405.1', 4, 48)
  link('405.0', '395.0', 32, 108)
  link('405.1', '395.0', 0, 102)
  link('395.0', '398.0', 32, 308)
  link('395.0', 'oyster', ...net.before)
  link('entry', '395.0', ...net.camera)
  link('oyster', 'entry', 133, 206)
  link('oyster', 'return', 6300, 8100)
  link('406.1', 'return', 247)
  for (const id of ['398.0', '398.1', '398.2', '398.3', '399.0', '399.1', '400.0']) {
    const { lo, hi } = rows.get(id).audit.offset
    link('entry', id, lo, id === '400.0' ? hi - 10 : hi)
  }
  read('398.0', '398.1')
  link('398.1', 'oyster', 57, 89)
  read('399.0', '399.1')
  link('399.1', '400.0', 60, 228)
  link('400.0', 'announcement', 122, 208)
  link('announcement', '405.4', 20, 330)
  link('announcement', '405.3', 70 + 120, 106 + 300)
  link('405.3', '406.0', 220 + 60, 330 + 300)
  link('406.2', '406.3', 0, 59)
  // Reconcile simultaneous beats using cumulative offsets, not the
  // durations of both entire extracts.
  const beat = (id, i) => {
    const t = rows.get(id).reading.offsets
    return t[i].slice(0, 2)
  }
  link('359.2', '359.3', 25, 65)
  link('359.2', '359.4', 60, 600)
  read('359.4', '360.0')
  read('360.0', '360.1', 90)
  read('360.1', '361.0')
  const radio = rows
    .get('360.0')
    .reading.lines.findIndex((x) => x.includes('appel radio de Kurapika'))
  const [a, b] = beat('360.0', radio),
    [c, d] = beat('362.3', 4)
  link('360.0', '362.3', Math.floor(a - d), Math.ceil(b - c))
  link('360.0', '363.0', 0)
  link('363.1', '363.2', 93, 395)
  read('363.2', '363.3', 900)
  for (const [a, b] of [
    ['363.3', '363.4'],
    ['363.4', '364.0'],
    ['364.0', '364.1'],
    ['364.1', '365.0'],
    ['365.0', '365.1'],
    ['365.2', '366.10'],
  ])
    read(a, b)
  link('365.1', '365.2', 840, 960)
  read('367.0', '367.1', 30)
  link('367.1', '368.0', 52 + 3600, 84 + 4200)
  link('368.0', '368.1', 0, 0)
  link('368.1', '368.2', 22, 900)
  link('368.1', '368.3', 22)
  link('369.3', '369.5', 29, 59)
  link('369.5', '369.4', 4, 12)
  link('369.3', '369.4', 34, 71)
  read('369.4', '369.6')
  read('369.6', '370.0')
  read('370.0', '370.1')
  read('370.1', '370.2')
  link('372.0', '372.1', 12, 22)
  link('374.2', '374.3', 11, 224)
  read('376.1', '376.2')
  read('376.2', '376.3')
  link('376.3', '376.0', 28, 52)
  link('376.4', '376.5', 10, 25)
  read('376.5', '376.6')
  read('377.1', '377.2', 30)
  link('377.2', '380.7', 60, 900)
  read('378.1', '379.0')
  link('379.0', '380.1', 99, 755)
  link('379.1', '380.0', 69)
  read('380.1', '380.12')
  read('380.14', '380.13')
  link('381.0', '381.1', 61 + 120)
  read('382.0', '382.1')
  link('382.1', '382.2', 122, 1003)
  link('382.2', '382.3', 6, 34)
  link('382.3', '382.6', -6, 1)
  link('383.0', '383.1', 1, 15)
  read('383.1', '383.2')
  read('383.2', '383.3')
  read('383.3', '383.4')
  read('383.4', '383.6')
  link('383.4', '383.5', 0)
  link('383.5', '383.6', 0)
  for (const id of ['384.1', '384.2']) read('384.0', id, 59)
  link('387.1', '385.1', 10, 10)
  link('385.1', '383.0', 0, 3)
  link('383.0', '385.2', 180, 210)
  link('385.2', '387.2', 0, 0)
  read('385.2', '385.3')
  link('385.3', '386.0', 5)
  link('386.4', '386.3', 17, 26)
  link('386.3', '386.5', 12, 26)
  link('386.4', '386.6', -3, 3)
  link('386.5', '389.0', 99, 1327)
  link('386.6', '388.0', 194)
  link('388.0', '388.1', 0, 120)
  link('389.1', '389.2', 111, 1072)
  link('389.2', '389.3', 41)
  link('389.3', '389.4', 158)
  read('389.5', '390.0')
  link('390.0', '390.1', 39)
  link('390.1', '390.2', 142, 829)
  link('390.2', '390.3', 78, 333)
  read('390.3', '390.4')
  link('390.4', '391.1', 48)
  read('390.5', '391.0')
  link('391.1', '392.0', 64)
  read('392.0', '392.1', 120)
  link('392.1', '405.2', 32, 58)
  link('392.1', '393.0', 49)
  link('405.2', '393.0', 10)
  link('393.0', '393.1', 101, 976)
  link('392.2', '393.2', 81, 139)
  link('393.2', '393.3', 30)
  link('393.1', '393.3', 171, 480)
  link('393.3', '394.0', 175, 314)
  link('394.0', '394.1', 2, 10)
  link('400.1', '400.2', 288)
  link('400.1', '400.3', 400, 1487)
  link('400.2', '400.3', 0)
  link('403.0', '404.1', 41, 599)
  link('411.3', '411.5', 124)
  link('415.1', '413.5', 19)
  link('413.1', '417.2', 0)

  propagate(windows, edges)
  for (const [id, note] of Object.entries(notes)) {
    const r = rows.get(id),
      { lo, hi, day } = windows.get(id)
    const previous = baseline(r)
    r.refined = {
      note,
      lo,
      hi,
      day,
      example: Math.floor((lo + hi) / 2),
      gain: previous.hi - previous.lo - (hi - lo),
      priority: previous.hi - previous.lo > 3600,
    }
  }
  return { clocks: Array.from(windows, ([id, w]) => [id, w.day, w.lo, w.hi]), edges }
}
