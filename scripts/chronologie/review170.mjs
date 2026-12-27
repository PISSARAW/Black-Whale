import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'

// A marker is a check on the scene clock. Positive numbers designate a
// one-based beat in the recorded extract. Zero means no measured cut inside
// this scene. Strings designate other clocks, sometimes at another location.
const review = {}
function add(chapter, items) {
  for (const [part, marker, note] of items) {
    const id = chapter + '.' + part
    assert(!review[id], id)
    review[id] = { marker, note }
  }
}

// Start with the four wide windows. Do not equate the afternoon of day 2
// with an appointment ten days later or a drug estimate with a stopwatch.
add(373, [
  [
    0,
    'shot',
    'Avant la salve, Musse se retourne, met Camilla en joue puis décide de tirer. Sa mention de l’enregistrement ne date pas le démarrage de celui-ci. Le repère de 15 h dépend toujours de la routine supposée du J2.',
  ],
  [
    1,
    'transfer',
    'Si la transmission accompagne la compression, elle précède le réveil. On relie le geste de Benjamin avec la barre au passage de la porte du salon, 68 à 248 s plus tard. Le déplacement des gardes reste parallèle.',
  ],
  [
    2,
    'attack',
    'Après la réponse de la reine, on sépare la marche du premier tir au poste, puis le passage de la porte et la salve contre Benjamin. Le rapport au prince peut se faire pendant l’approche. La dernière salve est distincte de celle de Musse.',
  ],
])
add(404, [
  [
    2,
    'control',
    'Variante de la flèche. Si le transfert est achevé pendant la dernière action de 13 h 45 à 13 h 50, le contrôle se termine alors. On conserve dix heures à trente minutes près. Le questionnaire de 417 prouve le réveil ultérieur, sans établir la cause de la perte de contrôle.',
  ],
])
add(359, [
  [
    1,
    0,
    'Le témoignage des 43 mots à propos de la porte appartient au constat. Le retrancher de la fourchette de décès ferait passer la découverte avant la mort.',
  ],
  [
    2,
    7,
    'On isole le départ des jumelles du déplacement vers la 1014. Seul le second trajet se termine par le signalement des gardes morts.',
  ],
  [
    3,
    5,
    'La réaction de Fugetsu se produit à portée de voix de Kacho, pas de Kurapika. Elle permet de tester la durée de leur aparté après la séparation.',
  ],
  [
    4,
    4,
    'La mise en joue suit la réponse du garde à propos de la radio. Le transfert des survivants dans la pièce vient ensuite, avant les questions.',
  ],
])
add(360, [
  [
    0,
    29,
    'Les 31 mots diffusés depuis la 1014 précèdent la demande de renforts de 54 mots. La réception chez Theta se cale sur le premier message.',
  ],
  [
    1,
    6,
    'Le plaquage sépare le premier mouvement de Sayird de la projection de la chaîne. Les deux gestes bornent l’intervention de Kurapika.',
  ],
])
add(361, [
  [
    0,
    8,
    'On vérifie que les renforts arrivent après la demande de Kurapika. Leurs 5 à 180 s d’attente n’incluent pas le récit ultérieur de Sayird.',
  ],
])
add(362, [
  [
    0,
    5,
    'Basho doit avoir eu le temps d’entendre l’alerte et de répondre. On teste la limite de vingt minutes depuis le début de l’émission, commune aux réactions des suites.',
  ],
  [
    1,
    3,
    'Le rire de Tyson vient après la description d’Izunavi. On rattache la question à la même diffusion sans faire attendre le groupe de Luzurus.',
  ],
  [
    2,
    3,
    'Le cri de Salé-Salé ne répond pas à Kurapika. Le lien avec la radio est un choix de montage. Le bruit de la fête ne permet pas de serrer davantage.',
  ],
  [
    3,
    5,
    'Les quatre premiers groupes de cases précèdent la radio. Le reste de la discussion de Theta peut chevaucher les renforts en 1014.',
  ],
  [
    4,
    2,
    'Si le montage des suites commence avec la diffusion, Halkenburg peut appeler ses gardes pendant que les autres suites réagissent. Les corps déjà au sol ne révèlent pas quand les gardes ont perdu connaissance.',
  ],
])
add(363, [
  [
    0,
    4,
    'Le rapporteur décrit déjà les interrogatoires. Si son bilan suit la projection de la chaîne, ces questions sont terminées. On laisse trente minutes depuis le bilan de 14 h.',
  ],
  [
    1,
    5,
    'Le rire et la réplique du roi précèdent l’intervention de Benjamin. On garde l’intervalle de sortie jusqu’à la discussion avec Balsamilco.',
  ],
  [
    2,
    9,
    'Le bilan militaire ne requiert pas que Vincent soit déjà à la porte de Woble. Son ordre de mission vient après le rassemblement en 1001.',
  ],
  [
    3,
    8,
    'L’identification de Vincent clôt son trajet. La réponse à l’interphone peut être entendue quand il est déjà devant Sandra.',
  ],
  [
    4,
    4,
    'Les gardes se retournent après la découverte. On réserve ce délai entre la présentation de Vincent et la riposte de la 1014.',
  ],
])
add(364, [
  [
    0,
    24,
    'L’ordre de prévenir les autorités termine le combat. L’interlocuteur en 1001 n’a pas à attendre un retour physique de Vincent.',
  ],
  [
    1,
    12,
    'L’annonce des appels par Shimano permet de vérifier que la conduite de la garde se superpose à la prise de ligne.',
  ],
])
add(365, [
  [
    0,
    7,
    'La consigne de rendez-vous vient en fin d’appel. Quinze minutes plus tard, la délégation est attendue chez Zhang Lei.',
  ],
  [
    1,
    6,
    'La fin de la communication laisse un solde pour préparer l’escorte dans les quinze minutes convenues. La conversation n’occupe pas tout le délai.',
  ],
  [
    2,
    10,
    'Bill donne l’heure avant la séparation. On place l’appel de la garde à la 1003 après la marche devant la 1008 et avant le plan de table de 16 h.',
  ],
])
add(367, [
  [
    0,
    12,
    'Le retournement des gardes devant le cafard se fait pendant que Bill se prépare. Il n’y a pas de second insecte à chercher entre ces deux plans.',
  ],
  [
    1,
    8,
    'Le geste de Bill coïncide avec l’activation. Les échanges avec le dauphin et la vue de la 1013 interviennent déjà pendant la reconnaissance.',
  ],
])
add(368, [
  [
    0,
    6,
    'L’assaillant entre dans le champ du cafard alors que celui-ci se trouve en 1012. Aucune marche de la reine depuis la 1014 n’est nécessaire.',
  ],
  [
    1,
    7,
    'L’alerte de Bill suit le premier regard d’Oito. Le corps recouvert appartient à une coupe ultérieure, sans durée utilisable.',
  ],
  [
    2,
    5,
    'La réponse de Biscuit vient après le recueillement de Hanzo. Elle ne suit pas directement l’ordre de Bill, car la nouvelle doit d’abord leur parvenir.',
  ],
  [
    4,
    4,
    'Le raccourci de Theta concerne la formation. L’appel politique mentionné par le prince a pu attendre après la proposition faite en 1014.',
  ],
])
add(369, [
  [
    4,
    '369.5',
    'Si le groupe de Halkenburg discute pendant les 37 mots des deux premiers gardes, ses 35 mots tiennent dans ce même intervalle. Les 17,5 s de chevauchement ramènent la borne haute arrondie du regroupement à 54 s.',
  ],
  [
    6,
    4,
    'Le geste des deux initiés marque la réponse au groupe. On teste le chuchotement de surveillance et la chambre attenante en parallèle de la fin des règles, soit 17 s de marge en moins.',
  ],
])
add(370, [
  [
    0,
    1,
    'Loberry vient d’interpeller le groupe. Les huit mots de désignation et les regards précèdent la chute. L’ordre mental peut coïncider avec les regards.',
  ],
  [
    1,
    '370.2',
    'La fixation des quatre serpents lance un seul décompte. Même si la chute se produit à la fin d’une minute, le constat reste exactement onze secondes plus tard.',
  ],
  [
    2,
    4,
    'Le témoin fait son constat après le dégagement des serpents. La séance de 9 h 45 porte sur les suites et non sur la durée de cette attaque.',
  ],
])
add(371, [
  [
    1,
    14,
    'La dernière consigne aux hommes de Buor suit leur défaite. Si le chapitre reste chronologique, le plan du cercueil doit encore tenir avant la relève de Hanzo.',
  ],
  [
    2,
    4,
    'Le recueillement de Nasubi se termine avant la relève uniquement dans la lecture séquentielle. Le roi ne reçoit aucun message de Hanzo.',
  ],
])
add(372, [
  [
    0,
    'shift',
    'Le cadran précède la projection du double. On remonte de la fin de l’aveu à cette relève, en incluant le réveil forcé de Tuffdy une seule fois.',
  ],
  [
    1,
    '372.0',
    'Le geste fatal conclut les 12 à 22 s qui suivent l’aveu. Le temps de trajet du double est déjà écoulé.',
  ],
])
add(374, [
  [
    3,
    '374.2',
    'Du premier réveil à la trappe, seuls 3 à 120 s concernent la progression à quatre pattes. Sans longueur du conduit, le cadran du réveil ne fixe pas l’arrivée.',
  ],
])
add(375, [
  [
    0,
    4,
    'Les acclamations répondent au salut dans la suite de Tyson. Elles ne déclenchent pas le départ du garde de la 1013.',
  ],
  [
    1,
    10,
    'Le premier test de la porte précède la sortie du garde. Son échange avec Vergei se termine après le contrôle du couloir.',
  ],
])
add(376, [
  [
    2,
    3,
    'La demande de fouille clôt les 46 mots du camp de Benjamin. Une réponse de moins de 24 s peut tout de même commencer dans la minute précédant la décision.',
  ],
  [
    6,
    2,
    'Les objections visent les mesures déjà ordonnées par Kurapika. Les 123 mots précédents et ses mouvements peuvent placer la protestation de part et d’autre de 10 h 06.',
  ],
])
add(377, [
  [
    0,
    8,
    'L’annonce de répétition est un projet discuté avec les jumelles. Le temps de préparation du concert ne contraint pas la minute de leur échange.',
  ],
  [
    1,
    9,
    'La répartition des recherches suit la demande de Chrollo. La branche de Nobunaga doit avoir le temps de rejoindre le hangar pendant que l’autre groupe gagne le passage.',
  ],
  [
    2,
    5,
    'Pendant les consignes de Chrollo, les autres membres peuvent avancer. On compte une à quinze minutes vers le hangar depuis la séparation commune.',
  ],
])
add(378, [
  [
    0,
    8,
    'Les dernières instructions de Morena suivent les contacts de recrutement. Aucun ordre simultané de Luini au hangar ne rattache ces paroles au premier meurtre.',
  ],
  [
    1,
    6,
    'On croise le temps disponible depuis la séparation du groupe avec le temps de retour au bureau des Cha-R. Le détour jusqu’à l’impasse se situe entre les deux.',
  ],
])
add(379, [
  [
    0,
    9,
    'Ken’i et ses hommes interviennent après la découverte. Leur retour au bureau doit laisser le temps à la présentation des moniteurs.',
  ],
  [
    1,
    10,
    'On prend la dernière réponse de Cashew comme fin de disponibilité de Mizaistom. Sa marche à elle dans le couloir peut être simultanée à son départ à lui.',
  ],
])
add(380, [
  [
    0,
    13,
    'Le trajet de Mizaistom vers le contrôle commence après les consignes de police. On relie le début de sa réunion et sa rencontre avec les deux frères par 222 à 336 s de réunion puis 1 à 20 min.',
  ],
  [
    1,
    6,
    'La question à la porte est posée pendant la visite de Ken’i. La surveillance précède le plan fixe du bureau et non un deuxième tour complet.',
  ],
  [
    13,
    7,
    'L’arrivée du messager suit l’échange avec les frères. Le premier mot rassurant adressé à Fugetsu vient après la marche rapide.',
  ],
  [
    14,
    6,
    'Le retrait des autres personnes isole les frères devant Mizaistom. On impose que le trajet depuis la réunion soit déjà terminé.',
  ],
])
add(381, [
  [
    0,
    'phone',
    'La sonnerie en 1010 clôt les préparatifs du commissariat. La minute de 13 h 44 est partagée avec la prise en charge suivante.',
  ],
  [
    1,
    'phone',
    'On place les 72 heures à l’annonce de Kaiser. Le délai de transfert et les premières répliques précèdent cette annonce.',
  ],
])
add(382, [
  [
    0,
    16,
    'Le premier tir termine l’approche de Nasubi. Il faut encore le dialogue avec le roi puis le retour vers la garde avant la secousse du cours.',
  ],
  [
    1,
    11,
    'La dernière écoute du prince sépare l’intervention de la bête du retour en 1009. L’appel à Shikaku peut recouvrir ce retour.',
  ],
  [
    2,
    6,
    'Le bras se lève à la fin de la formation. On compare cette fin plutôt que le début du coup de téléphone au signal ressenti par Kurapika.',
  ],
  [
    3,
    4,
    'Le schéma du transfert et l’impact n’occupent pas deux périodes successives. La même onde doit être compatible avec le cours déjà commencé.',
  ],
  [
    4,
    3,
    'Le garde téléphone après le constat. La personne qui reçoit cet appel n’est pas montrée au banquet, donc la sonnerie ne fixe pas son ouverture.',
  ],
  [
    6,
    3,
    'La classe ressent l’aura avant de reprendre l’exercice. La durée du cours ne permet pas de choisir entre le mouvement du bras et la flèche.',
  ],
])
add(383, [
  [
    2,
    6,
    'On teste une fuite préparée où les deux sœurs doivent déjà être passées avant la fin des trois minutes du solo. La chute en mer vient après la course et avant les mains.',
  ],
  [
    3,
    5,
    'La porte doit être ouverte pour que Kacho pousse sa sœur. Dans la variante sans dépassement du solo, on réserve au moins sept secondes pour que le double rejoigne Fugetsu.',
  ],
  [
    4,
    6,
    'L’ouverture de la poignée après la poussée précède l’arrivée de la réplique. La fuite peut continuer après le réveil du public dans le scénario large.',
  ],
  [
    5,
    '383.6',
    'Le premier signe du double est la borne tardive du décès. On ne suppose aucune durée médicale de noyade.',
  ],
  [
    6,
    4,
    'L’apparition du double marque ici la fin de la mise à l’abri, pas la fin de la discussion. Seule l’apparition est testée avant le retour du public.',
  ],
])
add(384, [
  [
    1,
    '384.0',
    'L’assiette situe Onior pendant un service. On peut projeter la fin du discours de Wang sur ce plan, sans preuve qu’une horloge relie les deux bureaux.',
  ],
  [
    2,
    '384.0',
    'Les places vides devant Brocco Li n’attestent pas le passage de la Brigade à cet instant. Son plan peut être simultané à celui d’Onior.',
  ],
  [
    3,
    8,
    'L’évaluation des progrès concerne la séance du soir. La nuit entre cette séance et celle du lendemain n’est pas un entraînement mesuré.',
  ],
])
add(385, [
  [
    2,
    '383.0',
    'Si les gardes sont déjà à proximité quand le solo finit à 21 h 03 min 37 s, on teste le même délai de réaction de 1 à 15 s que pour le départ des jumelles. Une approche depuis une autre pièce invalide le plafond.',
  ],
  [
    3,
    '385.2',
    'Les neuf groupes de cases depuis l’irruption prennent 38 à 66 s. Le premier mouvement de Salkov date la prise en charge, le cauchemar ne retarde pas ce mouvement.',
  ],
])
add(386, [
  [
    0,
    4,
    'Le dialogue sur les traces reprend après l’échange du miroir. Après le transport, on réserve au moins les 37 s de paroles qui suivent le réveil. La durée du cauchemar reste libre.',
  ],
  [
    1,
    5,
    'La question de Kaiser sur le repos de Melody ne précise pas son heure de réveil. Aucun des deux ne perçoit ici le signal des gardes.',
  ],
  [
    2,
    9,
    'Le consentement précède l’essai. On relie les 107 à 161 s de vérification et les dix minutes éventuelles de préparation à la secousse en 1007.',
  ],
  [
    3,
    6,
    'L’arme est levée à la fin de la séquence de l’interphone. L’approche a déjà eu lieu pendant la montée de Nen.',
  ],
  [
    4,
    5,
    'La sonnerie met fin aux 17 à 26 s de réaction de Basho. Elle constitue aussi le début du plan de Shikaku.',
  ],
  [
    5,
    7,
    'Le rappel de Kanjidol doit lui laisser le temps de rejoindre Benjamin avant le rapport de 10 h. L’alerte ne l’y transporte pas instantanément.',
  ],
  [
    6,
    13,
    'On date la dernière consigne avant le choix du candidat. La démonstration a lieu une à quinze minutes après la fin des 194 à 295 s de négociation.',
  ],
  [
    7,
    5,
    'Dans la lecture où cet échange s’insère entre les consignes et le test, les 32 s minimales de Salkov tiennent pendant la préparation de la 1014.',
  ],
])
add(387, [
  [
    2,
    '385.2',
    'Le prince et Theta voient les mêmes gardes entrer après la musique. On applique une seule fois la réaction de proximité, sans compter la vision comme une attente du groupe.',
  ],
])
add(388, [
  [
    0,
    15,
    'Le verre préparé par Bill appartient à la première démonstration. On teste deux démonstrations de même durée avant le retour de Maor.',
  ],
  [
    1,
    4,
    'Les consignes données dans la pièce attenante peuvent accompagner la préparation du verre. Le plan du verre ne marque pas une troisième démonstration.',
  ],
  [
    2,
    8,
    'Le retour à l’écran en 1005 suit les deux essais seulement si Maor revient directement. On laisse 30 à 600 s pour la relève et la marche.',
  ],
])
add(389, [
  [
    2,
    3,
    'Si les enquêteurs sont déjà en marche pendant l’ordre de 11 h 30, on ne compte après les 111 à 172 s de dialogue que le changement de plan, au plus une minute.',
  ],
  [
    3,
    12,
    'Les vœux de Giuliano ont lieu dans une chambre différente. On vérifie le temps laissé après les enquêteurs et avant les paroles de la 1007.',
  ],
  [
    4,
    14,
    'L’ordre final des gardes doit pouvoir précéder la nouvelle formation. Leurs cibles ne sont pas convoquées ensemble, aucun trajet collectif à ajouter.',
  ],
])
add(390, [
  [
    0,
    4,
    'On fait partir le délai d’escorte après la question sur la pièce et la réponse. Le gros plan de la main au changement de chapitre n’ajoute aucune seconde.',
  ],
  [
    1,
    15,
    'Si l’escorte du prince est prête en 30 s à 5 min après l’examen de la pièce, le départ de chez Onior doit être compatible à la fois avec la mission de Hinrigh et avec la rencontre de Melody. On réutilise la même visite pour les deux calculs.',
  ],
  [
    2,
    5,
    'L’annonce de Hinrigh termine les consignes. Le délai de 15 à 600 s pour transmettre la mission commence après la visite, avant ces consignes.',
  ],
  [
    3,
    7,
    'À l’approche du comptoir les trois sont encore ensemble. La bifurcation de Hinrigh doit se placer à quinze secondes près de la consigne au duo.',
  ],
  [
    4,
    8,
    'Zakuro interpelle Lynch tandis que Hinrigh suit sa piste. On borne le départ du duo à partir des 48 à 88 s avec le client, avant les recherches dans le couloir.',
  ],
  [
    5,
    14,
    'Le dernier ordre précède la course de Padouille. On rattache ce combat au même passage des restaurants que la vérification par Lynch.',
  ],
])
add(391, [
  [
    0,
    23,
    'Le bilan de la bagarre ne peut précéder l’immobilisation. Si Wang parle du même incident, il l’apprend après le combat et avant la mort de Luini.',
  ],
  [
    1,
    3,
    'Le sang quitte le doigt après la première marche. On teste la limite de quarante minutes depuis cette projection jusqu’au coup de Lynch, si Zakuro ne renouvelle pas ses gouttes.',
  ],
])
add(392, [
  [
    0,
    6,
    'La question à Hanal est postérieure à la dispersion. Le délai de recherche suivant doit encore laisser les 32 à 58 s avant la frappe du faux Hisoka.',
  ],
  [
    1,
    '405.2',
    'La frappe est l’instant commun. Les mots de Zakuro après le contre sont antérieurs au réveil suivant, sans nouvelle rencontre de Hisoka.',
  ],
  [
    2,
    4,
    'Les premiers coups à la porte ne sont pas la frappe de Nobunaga. Le renseignement sur la bagarre ne borne que le moment où Luini est encore vivant.',
  ],
])
add(393, [
  [
    0,
    2,
    'On part de la réouverture des yeux de Zakuro, puis il reste les paroles de la fausse Lynch avant les consignes et le départ vers le cinéma.',
  ],
  [
    1,
    15,
    'La réponse dans la salle clôt la discussion. Il faut ensuite rejoindre Wang, qui a déjà appris la disparition de Luini.',
  ],
  [
    2,
    'luini',
    'On isole le bond de Nobunaga, 30 à 47 s après le début du relevé. Le portail disparaît plus tard et le groupe apprend le résultat avant l’inspection.',
  ],
  [
    3,
    9,
    'Le chemin sous escorte vient après le cinéma et après la mort de Luini. Ces deux conditions peuvent être remplies en parallèle.',
  ],
])
add(394, [
  [
    0,
    '394.1',
    'La disparition de Tassi se place dans le mouvement vers le couteau. L’attente du groupe resté dehors ne retarde pas son apparition chez les Heil-Ly.',
  ],
  [
    1,
    6,
    'La chute de Tassi est postérieure à son apparition. L’annonce d’une arrivée supplémentaire ne suffit pas à synchroniser cette scène avec l’entrée de Hinrigh deux jours plus tard.',
  ],
])
add(395, [
  [
    0,
    15,
    'Dans la lecture continue, le retrait du panneau et la discussion sur la cloison doivent précéder la reprise en 398. On teste que les 140 s minimales de cet extrait tiennent avant cette reprise. La marche peut absorber le briefing.',
  ],
])
add(398, [
  [
    0,
    18,
    'Hinrigh doit rejoindre la cloison avant de se porter volontaire. Les 234 à 362 s de l’inspection sont partagées entre l’arrivée du groupe et la proposition de l’huître.',
  ],
  [
    1,
    'oyster',
    'On recale la transformation sur la fin du choix de l’huître. L’ingestion et la vérification du détecteur interviennent ensuite, avant le départ de Nobunaga.',
  ],
  [
    2,
    'entry',
    'La réception de Hinrigh et son inspection sont visibles avant le second passage. Les vérifications de Phinks à l’extérieur empêchent de dater ce passage d’après le seul temps de lecture intérieur.',
  ],
  [
    3,
    'entry',
    'L’hypothèse des caméras vient après la frappe du mur et avant la dernière porte. Elle ne s’ajoute pas au temps passé dans le repaire.',
  ],
])
add(399, [
  [
    0,
    15,
    'L’inspection du dispositif au milieu du parcours partage la même absence de Nobunaga que le retour par le seuil. On impose une seule limite jusqu’aux retrouvailles.',
  ],
  [
    1,
    6,
    'Hinrigh rejoint le palier pendant que Nobunaga examine la sortie. Leur dernier échange précède la marche solitaire de Nobunaga vers Phinks.',
  ],
])
add(400, [
  [
    0,
    'signal',
    'Le contrôle de Phinks et Feitan a commencé 40 à 61 s avant le retour de Nobunaga. Il doit tenir pendant l’absence et ne doit pas être additionné au temps de retour.',
  ],
  [
    1,
    '400.3',
    'On remonte du croisement des escortes en retirant 400 à 1 487 s. On fait aussi respecter la contrainte du trajet de Zhang Lei venu de chez Onior.',
  ],
  [
    2,
    11,
    'Le compte rendu termine les essais montrés. On laisse ensuite 30 à 600 s pour la transition jusqu’au croisement demandé par Melody.',
  ],
  [
    3,
    'question',
    'Le prince parle après les consignes et l’installation de Melody. Ce même instant doit être atteint depuis la fin de la visite chez Onior et depuis les deux escortes.',
  ],
])
add(402, [
  [
    0,
    'butch',
    'La première porte de la tournée et la porte de Benjamin ne coïncident que si la 1001 passe en premier. On lie la seconde aux ordres de Butch et on autorise jusqu’à trois refus de dix minutes avant elle.',
  ],
])
add(404, [
  [
    0,
    0,
    'Les 169 mots avant la première offre prennent 56 à 85 s. La pièce de valeur dix peut être antérieure à la production de 13 h. On ne déplace donc pas cette offre à 13 h pile.',
  ],
  [
    1,
    '403.0',
    'Le premier contrôle et les signes de Vict précèdent la flèche. La fausse identité employée pendant la tournée de Fugetsu confirme un transfert antérieur, sans donner la seconde du tir.',
  ],
])
add(405, [
  [
    0,
    '395.0',
    'La borne tardive dépend de l’instant où Hinrigh peut consulter sa caméra avant le démontage de la cloison. La partie de cartes ne lui envoie aucun signal.',
  ],
  [
    1,
    '405.0',
    'On vérifie que le regard peut tomber entre la question et la décision du joueur. Les 42 s de réponse peuvent englober la reconnaissance.',
  ],
  [
    2,
    'blood',
    'Le souvenir date le même coup dans l’allée. La projection de Zakuro au début de la recherche fournit une autre limite seulement si ce sang reste utilisé sans renouvellement.',
  ],
  [
    3,
    'announcement',
    'Du début du message au bureau, on additionne le message et les 151 mots du trio. On laisse la marche et la répartition des rôles se dérouler ensemble quand elles se chevauchent.',
  ],
  [
    4,
    'announcement',
    'La diffusion sert aussi à Morena. La mobilisation peut commencer dès sa fin, avant que la Brigade ne soit arrivée au bureau.',
  ],
])
add(406, [
  [
    0,
    '405.3',
    'L’explication de la trappe vient après le trajet du bureau. Le retour des deux autres ne se rajoute pas au trajet aller de Tajao.',
  ],
  [
    1,
    'return',
    'La réversion survient après le rapport et la déduction si la séquence est continue. Les deux hommes peuvent marcher pendant les 662 mots de réflexion et de dialogue.',
  ],
  [
    2,
    '406.3',
    'Le téléphone sert à chercher dans la foule du cortège. Midi est le départ du cortège, pas nécessairement la première utilisation du téléphone.',
  ],
  [
    3,
    '406.2',
    'Le souvenir de la raison du vol n’implique aucune marche jusqu’aux trésors. Le décalage testé est celui de la réflexion dans la foule.',
  ],
])
add(407, [
  [
    1,
    '408.0',
    'On remonte à partir du début du récit de Morena. Les 1 543 mots de règles n’incluent ni le transport de Borksen ni une attente de ses collègues.',
  ],
])
add(408, [
  [
    0,
    '413.5',
    'Le premier mot de la sirène coupe le jeu. Les 1 977 mots qui le précèdent expliquent le passé sans créer une seconde période de négociation.',
  ],
])
add(409, [
  [
    0,
    '409.1',
    'La déduction du niveau ne peut précéder la secousse ni le Marché. La suite du jeu ne fournit pas une seconde mesure de cette secousse.',
  ],
  [
    1,
    '413.5',
    'Les 168 mots des premiers niveaux ouvrent le délai. Les annonces restantes peuvent couvrir une partie de la réponse à la table, y compris les hésitations précédant le baiser.',
  ],
])
add(410, [
  [
    0,
    '409.0',
    'La confirmation des 14 derniers mots suit le retournement. La question du guide vient plus tard, sans lien oral avec les soldats.',
  ],
  [
    1,
    '417.4',
    'Même rapport final sur Zhang Lei dans la variante retenue. La fouille de la paroi doit alors précéder la réponse de Benjamin et laisser les 183 mots de communication.',
  ],
])
add(411, [
  [
    3,
    '411.4',
    'Fukataki n’accompagne pas Sarahell. Le départ annoncé à la fin de leur dialogue ne donne aucune durée d’attente devant la salle de cours.',
  ],
  [
    5,
    '412.0',
    'On garde les 501 mots avant la protestation de 9 h 15 en réserve. La position observée par Sarahell ne fixe pas le moment où Oito s’est installée.',
  ],
])
add(412, [
  [
    0,
    '411.4',
    'Le rire de Slakka et la réplique de Kurapika traversent la limite de 9 h 16 dans les versions lentes. On ne retient pas 9 h 15 sur la seule foi du cartouche.',
  ],
  [
    1,
    0,
    'Les 97 mots avant la demande de repas à Shimanu occupent 32 à 49 s. La mention approximative de deux jours domine cette précision locale.',
  ],
  [
    2,
    0,
    'Cleapatro demande l’entretien privé après le salut de Beyond. Aucune personne ne quitte le cours de 10 h pour arriver à la cellule en réponse à ce salut.',
  ],
])
add(413, [
  [
    1,
    'control',
    'La flèche est déjà en vol dans la pensée de Halkenburg. Dans la variante testée, on confond la fin du contrôle et cette action, sans prolonger le contrôle jusqu’à l’ouverture de la 1009.',
  ],
  [
    2,
    '413.1',
    'On teste une réaction directe à la même secousse, avec au plus une minute entre la pensée et l’ordre de gagner la 1009. Le diagnostic vient après l’ordre.',
  ],
  [
    3,
    '413.4',
    'Les 453 mots avant la mobilisation ne suffisent pas à remplir tout le temps disponible. On conserve une attente possible entre les ordres et leur exécution.',
  ],
])
add(415, [
  [
    1,
    '415.0',
    'L’écriture n’est pas montrée en continu. L’heure de remise se mesure après la discussion codée et non en remontant depuis une livraison non confirmée.',
  ],
  [
    6,
    'gathered',
    'Tyson est déjà comptée avec Tubeppa au début du rapport. On teste la première question dès la fin des ordres en 1004, avec une minute au plus de latence. Dans le trajet direct, son départ doit précéder cette réponse d’au moins trente secondes.',
  ],
  [
    7,
    '417.1',
    'Le témoignage de Ridge porte sur une action passée. Le rapport en route vers la 1001 cite la même action sans établir que le soldat a entendu Ridge lui-même.',
  ],
  [
    8,
    '413.5',
    'Les 24 mots du soldat et la réponse peuvent être prononcés pendant le départ de Seiko. La consigne portant sur Fugetsu ne relie pas les deux escortes.',
  ],
])
add(416, [
  [
    1,
    '416.0',
    'Les tirs se placent entre l’ordre initial et la réponse de Camilla. Les 84 mots incluent sa provocation avant le sacrifice. Un ordre de trois secondes ne s’applique plus à ce stade.',
  ],
  [
    2,
    '416.3',
    'L’arme est réclamée avant les 86 mots échangés avec Salkov. Les 74 mots face à Benjamin viennent après le passage forcé et se terminent au tir.',
  ],
  [
    3,
    '417.0',
    'La provocation interrompue et le premier commentaire de Benjamin bornent le même coup de feu à cinq secondes près. Le point de vue du prince n’ajoute aucun délai.',
  ],
])
add(417, [
  [
    0,
    '418.1',
    'L’ordre final à Salkov termine le passage de Benjamin en 1004. On distingue cette fin du début du commentaire sur le tir.',
  ],
  [
    1,
    'gathered',
    'On place la première réponse du soldat après le départ de 1004. Les 231 mots restants peuvent couvrir la marche. Ensuite les 229 mots en présence des princes précèdent l’aérosol.',
  ],
  [
    2,
    '414.2',
    'Les deux hommes avaient déjà localisé une seule présence avec le En. Les cinq minutes de faction se terminent au signal. Une entrée en soixante secondes pile laisse encore 14 h 16 possible.',
  ],
  [
    3,
    'gathered',
    'La demande de détention est acquise à la fin du compte rendu, pas nécessairement dès la première réponse sur les princes. Le réveil et les questions de contrôle restent entre la chaise et la détention.',
  ],
  [
    4,
    '417.1',
    'Après l’aérosol, on distingue les réponses des princes, la sécurisation et les questions à Balsamilco. Le départ de Zhang Lei est antérieur à ces trois blocs.',
  ],
  [
    5,
    '410.2',
    'La présentation de Benjamin à Mizaistom borne le projet uniquement si la procédure est déjà envisagée à son arrivée. Le nombre de princes restants n’est pas un décompte horaire.',
  ],
])
add(418, [
  [
    0,
    '413.5',
    'Le test à 2,92 s et l’écoulement de dix secondes dans le monde réel concernent deux essais distincts. La sirène ne donne pas le début de l’entraînement.',
  ],
  [
    1,
    '416.3',
    'Le prince voit sa mort apparente depuis une position différente. La détonation physique sert de point commun à sa vision et au geste de Benjamin.',
  ],
  [
    2,
    '417.0',
    'La lecture du testament demande que Salkov soit disponible. La fin de l’ordre de Benjamin est une borne basse, sans durée connue pour apporter le cercueil.',
  ],
  [
    3,
    '418.2',
    'Les contrôles se terminent pendant la dispute. Les 429 mots comprennent les remarques du prince que les témoins ne perçoivent pas. Ne pas ajouter tout le contrôle ensuite.',
  ],
])
add(419, [
  [
    0,
    '418.3',
    'La distance de 36 m n’est utilisable que si le point d’activation est proche du point de départ. Le bruit du champ et la vue des soldats signalent une seule limite.',
  ],
  [
    1,
    '419.0',
    'Le cri au contact et la première salve précèdent le pouvoir. Le mouvement de porte vu en 1004 ne fait pas repartir le prince de la chambre.',
  ],
  [
    2,
    '419.1',
    'Le changement de main et la riposte perçue sont dans la prédiction. On distingue le moment de la première salve de la lecture effective.',
  ],
  [
    3,
    '420.0',
    'Les deux fragments de consigne totalisent cent mots. Si le message joue sans reprise, la découverte des corps borne aussi la fin de l’alerte par le trajet inverse.',
  ],
  [
    4,
    '419.3',
    'Le prince examine la passerelle dans sa tête pendant le verrouillage. On ne compte aucun aller-retour physique à cette passerelle avant le casino.',
  ],
])
add(420, [
  [
    0,
    '419.4',
    'Les patrouilles sont déjà mortes à la première inspection. La découverte peut partir du seuil avant la reconnaissance de la méthode de Hisoka.',
  ],
  [
    1,
    '420.2',
    'La machine est perçue à distance puis Hisoka disparaît. On date le contact derrière le prince, au plus cinq secondes avant la réaction de Zetsu.',
  ],
  [
    2,
    '420.1',
    'La question de Hisoka est reprise après la vision. La seconde occurrence appartient au temps réel et ne retarde pas une seconde activation.',
  ],
  [
    3,
    '420.2',
    'Après l’esquive, le prince atteint l’escalier puis envisage de remonter. L’option de retour ne constitue pas un déplacement supplémentaire.',
  ],
])

export function review170(rows, previous) {
  const clocks = new Map(previous.clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi, why: '' }]))
  const edges = [...previous.edges]
  const labels = {}
  function point(id, day, label, lo = 0, hi = 86399) {
    assert(!clocks.has(id), id)
    clocks.set(id, { day, lo, hi, why: '' })
    labels[id] = label
  }
  function link(a, b, lo, hi) {
    edges.push(hi == null ? [a, b, lo] : [a, b, lo, hi])
  }
  function offset(id, number) {
    const row = rows.get(id).reading
    const [l, h] = row.offsets[number - 1]
    return [Math.floor(l), Math.ceil(h)]
  }
  // Day 2: the on-site guards have their own clock. A relay to Benjamin
  // happens during the approach, not after another crossing of the corridor.
  point('queen', 2, 'La reine termine sa réponse aux gardes')
  point('post', 2, 'Camilla ouvre le feu au poste de garde')
  point('lounge', 2, 'Camilla franchit la porte du salon de Benjamin')
  link('373.2', 'queen', 35, 54)
  link('373.2', 'post', 53, 201)
  link('queen', 'post', 18, 147)
  link('post', 'lounge', 11, 22)
  link('lounge', 'reply', 2, 10)
  link('transfer', 'lounge', 68, 248)
  link('shot', '373.2', 9, 42)
  // Day 12: alternative in which the arrow ends control. Nothing in
  // the discovery scene establishes that the sedative lasted exactly 10 h.
  link('413.1', 'control', 0, 0)
  link('413.1', '413.2', 0, 60)

  point('radio', 1, 'Début de l’alerte de Kurapika en 1014')
  link('360.0', 'radio', ...offset('360.0', 29))
  link('362.3', 'radio', ...offset('362.3', 5))
  for (const id of ['362.0', '362.1', '362.2', '362.4']) link('radio', id, 0, 1200)
  link('361.0', '363.0', 0)
  link('368.0', '368.4', 0)
  link('368.3', '368.4', -2700, 115)
  link('369.3', '369.4', 34, 54)
  link('369.4', '369.6', 86, 139)
  link('370.0', '370.1', 2, 5)
  point('shift', 2, 'Cadran de la relève de Hanzo', 36060, 36119)
  link('371.1', '371.2', 128)
  link('371.2', 'shift', 11)
  link('shift', '372.0', 58, 160)

  link('377.2', '378.1', 60, 900)
  link('379.1', '380.0', 66 + 60, 104 + 1200)
  link('380.0', '380.14', 222 + 60, 336 + 1200)
  point('phone', 5, 'Appel à Melody en 1010', 49440, 49499)
  link('381.0', 'phone', 61, 712)
  const [early, late] = offset('381.1', 6)
  link('phone', '381.1', 120 + early, 1800 + late)
  // Conditional only: the flight is complete by the end of Melody’s solo
  // and the guards are already within earshot at its end.
  link('383.0', '383.6', 0, 180)
  link('383.0', '385.2', 181, 195)
  link('385.3', '386.0', 42)
  link('386.2', '386.4', 107, 761)
  link('386.6', '386.7', 194)
  link('386.7', '388.0', 32)
  link('386.6', '388.0', 254, 1195)
  link('388.0', '388.2', 354, 1112)
  link('389.1', '389.2', 111, 232)

  // Both paths through Onior share the same end of the audience.
  point('onior', 10, 'Zhang Lei quitte Onior sous escorte')
  point('question', 10, 'Première question de Zhang Lei à Melody')
  link('390.0', '390.1', 9 + 30, 19 + 300)
  link('390.1', 'onior', 127, 229)
  link('onior', '390.2', 15, 600)
  link('onior', 'question', 120, 1200)
  link('400.3', 'question', ...offset('400.3', 7))
  link('400.2', '400.3', 112, 740)
  link('390.4', '390.5', -15, 15)
  point('blood', 10, 'Zakuro projette les gouttes de sang')
  link('391.1', 'blood', 5, 20)
  link('blood', '405.2', 0, 2400)
  point('luini', 10, 'Nobunaga frappe Luini')
  link('393.2', 'luini', 30, 47)
  link('391.0', 'luini', 94)
  link('luini', '393.3', 0)
  point('butch', 11, 'Demande à la porte de la 1001', ...rows.get('402.0').interval.door)
  link('402.0', 'butch', 0, 1800)
  link('404.1', 'butch', 0)
  link('395.0', '398.0', 140)
  // Tome 38, pp. 164–172. The wall test and surveillance discussion
  // precede opening the last door. Do not invent a minimum walking time.
  link('398.3', '399.0', 0)
  point('signal', 12, 'Phinks et Feitan consultent le détecteur')
  link('signal', '400.0', 40, 61)
  link('entry', 'signal', 0)
  point('gathered', 12, 'Le soldat confirme la présence de Tubeppa et Tyson')
  link('417.0', 'gathered', 70 + 2, 106 + 60 + 3)
  link('415.6', 'gathered', 30)
  link('415.5', 'gathered', 92 + 30)
  link('gathered', '417.1', 153)
  // A line inside a scene has its own clock, usable in both directions.
  // The graph for the preceding pass stays immutable.
  for (const [id, { marker }] of Object.entries(review)) {
    if (typeof marker !== 'number' || marker === 0) continue
    const row = rows.get(id),
      name = 'case-' + id
    const label = row.reading.lines[marker - 1].split(' · ').slice(1, -1).join(' · ')
    point(name, clocks.get(id).day, id + ' · ' + label)
    link(id, name, ...offset(id, marker))
  }
  link('case-360.0', 'radio', 0, 0)
  link('case-362.3', 'radio', 0, 0)
  link('radio', 'case-361.0', 0)
  link('case-386.4', '386.3', 0, 0)
  link('case-386.3', '386.5', 0, 2)
  link('case-391.1', 'blood', 1, 4)
  link('case-390.1', 'onior', 3, 12)
  link('case-395.0', '398.0', 49)
  link('case-379.1', '380.0', 69)
  link('case-386.6', '386.7', 0)
  link('case-383.4', '383.6', 0, 3)
  propagate(clocks, edges)

  const keys = Array.from(rows.values())
    .filter((r) => r.refined && Math.floor(r.refined.lo / 60) !== Math.floor(r.refined.hi / 60))
    .map((r) => r.id)
  assert.equal(keys.length, 170)
  assert.deepEqual(Object.keys(review).sort(), keys.sort())
  for (const id of keys) {
    const row = rows.get(id),
      { marker, note } = review[id]
    const { day, lo, hi } = clocks.get(id)
    const old = row.refined
    const detail = {
      day,
      lo,
      hi,
      example: Math.floor((lo + hi) / 2),
      gain: old.hi - old.lo - (hi - lo),
      priority: old.hi - old.lo > 3600,
      note,
    }
    if (typeof marker === 'string') {
      const w = clocks.get(marker)
      assert.equal(w?.day, day, id + ' / ' + marker)
      detail.reference = marker
      detail.beat = [w.lo, w.hi]
    } else if (marker) {
      const [l, h] = offset(id, marker)
      detail.extract = row.reading.lines[marker - 1].split(' · ').slice(1, -1).join(' · ')
      detail.reference = 'case-' + id
      const w = clocks.get(detail.reference)
      detail.beat = [w.lo, w.hi]
      detail.delay = [l, h]
    }
    row.detail170 = detail
  }
  return { clocks: [...clocks].map(([id, w]) => [id, w.day, w.lo, w.hi]), edges, labels }
}
