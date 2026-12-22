import { contradicted, supported, undecided, type ReadingIndex } from './model'

export const bw061To075: ReadingIndex = {
  'bw-061-1-claim-control': [
    undecided(
      [410],
      'La pression sur le Bureau est compatible avec Benjamin mais ne permet pas d’identifier seule sa conscience.',
      'Pressure on the Bureau fits Benjamin but cannot identify his consciousness alone.',
    ).withObjection(
      'Un occupant informé des objectifs militaires pourrait imiter les ordres du premier prince.',
      'An occupant familiar with military objectives could imitate the first prince’s orders.',
    ),
    supported(
      [413, 417],
      'Benjamin enquête sur la substitution puis cherche à faire nommer son enfant. Cette continuité personnelle favorise Benjamin.',
      'Benjamin investigates the swap and seeks his child’s appointment. This personal continuity favors Benjamin.',
    ).withObjection(
      'Un imitateur pourrait afficher la priorité dynastique de Benjamin pour éviter les soupçons. Un souvenir privé serait plus discriminant.',
      'An impostor could display Benjamin’s dynastic priorities to avoid suspicion. A private memory would discriminate better.',
    ),
  ],
  'bw-061-1-claim-virus': [
    undecided(
      [410],
      'L’urgence devant le Bureau ne suffit pas à diagnostiquer une infection.',
      'Urgency at the Bureau cannot diagnose infection.',
    ).withObjection(
      'La contestation de son autorité pourrait à elle seule expliquer l’impatience de Benjamin.',
      'Challenges to his authority alone could explain Benjamin’s impatience.',
    ),
    supported(
      [413, 416],
      'Benjamin reconnaît les symptômes et adapte son offensive au délai d’action qui lui reste.',
      'Benjamin recognizes symptoms and times his offensive to his remaining functional hours.',
    ).withObjection(
      'L’infection explique l’urgence, mais les cibles et l’ordre des attaques peuvent suivre un plan antérieur.',
      'Infection explains urgency, but targets and attack order could follow an earlier plan.',
    ),
  ],
  'bw-062-1-claim-count': [
    undecided(
      [410],
      'Le décompte de quatre ne donne pas les noms ni le critère de localisation.',
      'The count of four supplies neither names nor a location criterion.',
    ).withObjection(
      'Quatre pourrait compter les princes encore capables de résister, même si leurs positions sont connues.',
      'Four might count princes still capable of resistance even at known locations.',
    ),
    undecided(
      [410, 417],
      'Benjamin lance des recherches pour Zhang Lei et Luzurus. Ces deux noms ne suffisent pas à reconstituer le groupe de quatre.',
      'Benjamin orders searches for Zhang Lei and Luzurus. These two names cannot reconstruct the group of four.',
    ).withObjection(
      'Une personne localisée mais non maîtrisée pourrait toujours figurer dans le décompte.',
      'A located but unsecured person could still count.',
    ),
  ],
  'bw-062-1-claim-sync': [
    undecided(
      [410],
      'La demande de loi martiale n’indique pas quand chaque cible sera frappée.',
      'The martial law request does not time each strike.',
    ).withObjection(
      'Une proclamation commune peut couvrir des interventions successives adaptées à chaque cible.',
      'A single proclamation could cover successive operations tailored to each target.',
    ),
    contradicted(
      [416, 417],
      'Benjamin frappe successivement Camilla puis Tserriednich alors que Zhang Lei s’est déjà échappé.',
      'Benjamin moves against Camilla then Tserriednich in sequence while Zhang Lei has already escaped.',
    ).withObjection(
      'Des ordres simultanés peuvent entraîner des arrivées décalées. La recherche encore en cours contredit surtout l’attente de toutes les positions.',
      'Simultaneous orders can yield staggered arrivals. The ongoing search chiefly challenges waiting for every location.',
    ),
  ],
  'bw-063-1-claim-escape': [
    supported(
      [387, 418],
      'Le prince se tient à côté du corps que Benjamin croit écraser.',
      'The prince stands beside the body Benjamin thinks he is crushing.',
    ).withObjection(
      'Changer sa propre position ne lui donne pas le pouvoir de réécrire les actes des témoins.',
      'Changing his own position need not let him rewrite witnesses’ actions.',
    ),
  ],
  'bw-063-1-claim-duration': [
    supported(
      [418],
      'La mise en scène du cercueil se poursuit bien au-delà des dix secondes initialement prédites.',
      'The coffin staging continues well beyond the first ten predicted seconds.',
    ).withObjection(
      'Des fenêtres brèves renouvelées sans interruption produiraient la même continuité apparente.',
      'Short windows renewed seamlessly would produce the same apparent continuity.',
    ),
  ],
  'bw-064-1-claim-land': [
    undecided(
      [412, 415],
      'Les cartes partent vers le continent. Oito ignore où sa sœur a emmené Woble.',
      'The postcards go to the mainland. Oito does not know where her sister took Woble.',
    ).withObjection(
      'Des amis à terre pourraient rechercher des proches restés au pays même si Woble a embarqué ailleurs.',
      'Friends ashore could investigate relatives at home even if Woble boarded elsewhere.',
    ),
  ],
  'bw-064-1-claim-extra': [
    undecided(
      [411, 412],
      'Kurapika conteste l’éligibilité de Woble sans identifier d’autre candidat admis.',
      'Kurapika contests Woble’s eligibility without identifying another admitted entrant.',
    ).withObjection(
      'Le compte peut conserver une inscription contestée jusqu’à décision officielle sans candidat supplémentaire.',
      'The count could retain a disputed entry pending an official ruling without adding a candidate.',
    ),
  ],
  'bw-065-1-claim-search': [
    undecided(
      [414, 415],
      'Les démarches visibles sont celles de Kurapika et Oito. Aucune mission distincte de Sakata n’est établie.',
      'Kurapika and Oito make the visible inquiries. No separate Sakata assignment is established.',
    ).withObjection(
      'Une enquête parallèle de façade pourrait simplement exécuter les consignes de son camp.',
      'A seemingly separate search might simply carry out faction orders.',
    ),
  ],
  'bw-065-1-claim-deal': [
    undecided(
      [365, 417],
      'La négociation antérieure et la fuite par le pont d’Onior ne montrent aucune offre de cachette.',
      'Earlier talks and escape via Onior’s bridge show no hiding offer.',
    ).withObjection(
      'Zhang Lei pourrait offrir une protection par intérêt commun sans exiger d’allégeance personnelle.',
      'Zhang Lei could offer protection out of shared interest without demanding personal allegiance.',
    ),
  ],
  'bw-066-1-claim-drug': [
    undecided(
      [375, 417],
      'La bête peut synthétiser des produits. L’exposition de Tubeppa ne donne encore aucun résultat thérapeutique.',
      'The beast can synthesize compounds. Tubeppa’s exposure yields no treatment result yet.',
    ).withObjection(
      'Un produit qui retarde les symptômes pourrait donner l’illusion d’une guérison sans neutraliser l’agent.',
      'A compound delaying symptoms could mimic recovery without neutralizing the agent.',
    ),
  ],
  'bw-066-1-claim-partner': [
    undecided(
      [375],
      'La collaboration est requise mais son rôle dans le choix du composé reste inconnu.',
      'Collaboration is required but its role in compound selection is unknown.',
    ).withObjection(
      'Le partenaire pourrait seulement fournir l’aura nécessaire, la bête déterminant elle-même le produit.',
      'The partner could merely supply aura while the beast determines the compound.',
    ),
  ],
  'bw-067-1-claim-refusal': [
    undecided(
      [375, 417],
      'Les conditions de la bête de Camilla restent inconnues après l’exposition de Tubeppa.',
      'Camilla’s beast conditions remain unknown after Tubeppa’s exposure.',
    ).withObjection(
      'Une condition de contact ou d’obéissance préalable pourrait coïncider avec le refus.',
      'A contact or prior obedience condition could coincide with refusal.',
    ),
  ],
  'bw-067-1-claim-share': [
    undecided(
      [417],
      'Benjamin transmet le virus. Aucun traitement à remettre à Camilla n’est montré.',
      'Benjamin transmits the virus. No treatment to hand to Camilla is shown.',
    ).withObjection(
      'Tubeppa aurait intérêt à contenir l’épidémie même en partageant volontairement le remède avec une rivale.',
      'Tubeppa could benefit from containing the outbreak by voluntarily treating a rival.',
    ),
  ],
  'bw-068-1-claim-drain': [
    undecided(
      [375, 415],
      'L’isolement persiste pendant la loi martiale sans mesure des réserves de Marayam.',
      'Isolation continues under martial law without a measure of Marayam’s reserves.',
    ).withObjection(
      'L’installation initiale peut coûter beaucoup plus que le maintien de la chambre.',
      'Setting up the room could cost much more than maintaining it.',
    ),
  ],
  'bw-068-1-claim-exit': [
    supported(
      [375, 415],
      'Les sortants ne retrouvent pas la pièce et la garde refuse l’évacuation par crainte de perdre la protection. Le prince reste dedans.',
      'Those leaving cannot reenter and guards refuse evacuation for fear of losing protection. The prince stays inside.',
    ).withObjection(
      'Perdre le droit de rentrer ne signifie pas que l’espace cesse d’exister pour ceux restés dedans.',
      'Losing reentry does not mean the space collapses for those inside.',
    ),
  ],
  'bw-069-1-claim-taboo': [
    undecided(
      [375, 417],
      'La sanction est annoncée sans préciser si refuser un ordre pendant la crise est le tabou.',
      'A penalty is announced without identifying refusal during crisis as the taboo.',
    ).withObjection(
      'Une sanction pourrait viser le rejet du livre lui-même et tolérer un refus tactique.',
      'Punishment could target rejection of the book itself while tolerating tactical refusal.',
    ),
  ],
  'bw-069-1-claim-reader': [
    supported(
      [375],
      'La bête associe ses créatures aux lecteurs du livre. Aucun non-lecteur sanctionné n’est montré.',
      'The beast attaches creatures to book readers. No punished nonreader is shown.',
    ).withObjection(
      'Le lien entre lecture et créatures ne fixe pas nécessairement les personnes soumises à la sanction.',
      'The link between readership and creatures need not define who is subject to punishment.',
    ),
  ],
  'bw-070-1-claim-trap': [
    undecided(
      [375, 410],
      'La restriction du choix de Borksen est attribuée à la triche. Aucun appât de Luzurus n’est identifié.',
      'Borksen’s restricted choice is traced to cheating. No lure from Luzurus is identified.',
    ).withObjection(
      'Le jeu de Morena fournit déjà un mécanisme précis qui retire des choix à Borksen.',
      'Morena’s game already supplies a specific mechanism removing Borksen’s choices.',
    ),
  ],
  'bw-070-1-claim-team': [
    undecided(
      [410, 411],
      'Borksen demande une visite du repaire pendant que Melody protège Fugetsu. Aucune alliance n’est montrée.',
      'Borksen requests a hideout tour while Melody protects Fugetsu. No alliance is shown.',
    ).withObjection(
      'Une coopération avec Melody pourrait servir à protéger les soldats plutôt qu’à lever un sort personnel.',
      'Working with Melody could protect soldiers rather than lift a personal curse.',
    ),
  ],
  'bw-070-1-claim-levels': [
    undecided(
      [378, 410],
      'Borksen reste au niveau zéro. Aucune action avec Melody ne lui rapporte de points observés.',
      'Borksen remains at level zero. No observed points result from action with Melody.',
    ).withObjection(
      'Une mission de sauvetage sans victime pourrait réussir sans rapporter le moindre niveau.',
      'A rescue with no deaths could succeed without earning a single level.',
    ),
  ],
  'bw-071-1-claim-room': [
    supported(
      [375],
      'Une personne venue de l’extérieur trouve une copie vide au lieu des occupants de la 1013.',
      'An outsider finds an empty copy instead of the occupants of 1013.',
    ).withObjection(
      'La barrière protège contre de nouvelles entrées, mais un agent déjà à l’intérieur conserverait sa liberté d’action.',
      'The barrier blocks new arrivals, but an agent already inside could still act.',
    ),
  ],
  'bw-071-1-claim-priority': [
    undecided(
      [363, 375],
      'L’isolement limite l’accès sans révéler le classement des cibles adverses.',
      'Isolation limits access without revealing enemy priorities.',
    ).withObjection(
      'Une surveillance discrète par des agents placés avant l’isolement donnerait une impression d’abandon.',
      'Quiet monitoring by agents placed before isolation could look like neglect.',
    ),
    undecided(
      [415],
      'La demande d’évacuation inclut Marayam mais ne donne pas son rang parmi les cibles.',
      'The evacuation order includes Marayam but gives no target ranking.',
    ).withObjection(
      'Une évacuation générale peut être un moyen de faire sortir une cible jugée prioritaire.',
      'A general evacuation could be a means to draw out a high-priority target.',
    ),
  ],
  'bw-071-1-claim-winner': [
    undecided(
      [375],
      'La protection actuelle ne désigne pas le vainqueur du rituel.',
      'Current protection does not determine the ritual winner.',
    ).withObjection(
      'Survivre à l’écart ne garantit ni la défaite de tous les rivaux ni la reconnaissance par le rite.',
      'Surviving in isolation guarantees neither every rival’s defeat nor ritual recognition.',
    ),
  ],
  'bw-072-1-claim-praise': [
    undecided(
      [375],
      'La manipulation est décrite sans déclencheur verbal identifié.',
      'Manipulation is described without an identified verbal trigger.',
    ).withObjection(
      'Un flatteur peut déjà être soumis lorsqu’il prononce le compliment. L’ordre causal serait inversé.',
      'A flatterer might already be controlled when praising her, reversing causality.',
    ),
  ],
  'bw-072-1-claim-command': [
    undecided(
      [373, 375],
      'Musse tue Camilla. Rien ne rattache son tir à un ordre de la gardienne.',
      'Musse kills Camilla. Nothing ties his shot to an order from her guardian.',
    ).withObjection(
      'Musse a ses propres raisons militaires de tirer. Provoquer la riposte ne nécessite aucune commande de la bête.',
      'Musse has military motives to shoot. Triggering retaliation requires no command from the beast.',
    ),
  ],
  'bw-073-1-claim-life': [
    supported(
      [373],
      'Le chat prend la vie de Musse pour reconstituer le corps de Camilla. Un cas ne prouve pas la nécessité universelle.',
      'The cat drains Musse to restore Camilla. One case cannot prove universal necessity.',
    ).withObjection(
      'Musse pouvait être la source d’énergie la plus proche sans être la seule admissible.',
      'Musse could have been the nearest usable energy source without being the only eligible one.',
    ),
  ],
  'bw-073-1-claim-dead': [
    undecided(
      [373],
      'Musse est vivant au début de la riposte. Le cas inverse demeure inédit.',
      'Musse is alive when retaliation begins. The reverse remains untested.',
    ).withObjection(
      'Une réserve déjà captée au moment du coup fatal pourrait survivre au meurtrier.',
      'Energy captured at the fatal blow could outlast the killer.',
    ),
  ],
  'bw-074-1-claim-curse': [
    undecided(
      [373, 416],
      'Camilla revient après un tir. La malédiction observée touche Benjamin, pas Camilla.',
      'Camilla returns after gunfire. The observed curse strikes Benjamin instead.',
    ).withObjection(
      'Un sort différé peut ne laisser aucun agresseur vivant à saisir au déclenchement du chat.',
      'A delayed curse may leave no living attacker for the cat to seize.',
    ),
  ],
  'bw-074-1-claim-creator': [
    undecided(
      [373, 401],
      'Musse est le tireur direct. Ce précédent ne tranche pas entre concepteur et porteur du sort.',
      'Musse is the direct shooter. This precedent cannot distinguish designer from curse carrier.',
    ).withObjection(
      'Le porteur qui déclenche le sort peut compter comme responsable immédiat même si Beyond l’a conçu.',
      'The carrier triggering the curse could count as the direct killer even if Beyond designed it.',
    ),
  ],
  'bw-075-1-claim-knowledge': [
    undecided(
      [373, 416],
      'Benjamin évite la riposte. Aucun partage de cette information avec Beyond n’est montré.',
      'Benjamin avoids retaliation. No disclosure to Beyond is shown.',
    ).withObjection(
      'Une stratégie prudente contre les capacités post mortem ne requiert aucune connaissance particulière du chat.',
      'General caution around postmortem abilities requires no specific knowledge of the cat.',
    ),
  ],
  'bw-075-1-claim-nonlethal': [
    undecided(
      [401, 413],
      'Les marques prouvent une préparation. L’effet final sur une cible survivante reste inconnu.',
      'Marks show preparation. The final effect on a surviving target remains unknown.',
    ).withObjection(
      'Un effet apparemment incapacitant peut constituer le premier stade d’un processus mortel.',
      'An apparently disabling effect could be the first stage of a fatal process.',
    ),
  ],
}
