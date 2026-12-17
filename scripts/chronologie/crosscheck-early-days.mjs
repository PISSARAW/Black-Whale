export function crosscheckEarlyDays({ mark, effective, get, sim, h }) {
  // J1. The end of the banquet is linked by Benjamin, not by Camilla’s dinner.
  mark(
    '363.1',
    'Benjamin intervient auprès de sa sœur et de Nasubi, sort de la fête et réclame Balsamilco. Le premier geste de 363.2 est déjà dans le couloir. Retrancher la question de Camilla et la dispute, pas le trajet complet jusqu’à la 1001.',
    363,
  )
  const ben = effective(get('363.2')),
    cam = get('363.1').reading
  sim('363.1', [ben.lo - cam.max - 300, ben.hi - cam.min - 30], {
    anchor: '363.2 · sortie de Benjamin',
    detail:
      '63 à 95 s pour Camilla et Nasubi. Ajouter 30 s à 5 min pour l’intervention de Benjamin, sa promesse et la sortie. Le scénario dépend du panorama de 16 h retenu pour le déploiement.',
    clock: true,
  })
  mark(
    '362.2',
    'Salé-Salé est encore en fête à 16 h (366.5). L’apparition de sa bête n’est ni une réponse à la radio ni un arrêt de la musique. Le plan de 9 à 17 s pourrait se trouver n’importe où dans cette fête.',
    362,
  )
  const sleep = mark(
    '362.4',
    'Halkenburg rentre de la cérémonie puis s’effondre lui aussi. Le récit de ses gardes indique plusieurs heures avant le réveil de 16 h. La borne de 14 h supposait sans preuve que son retour suivait le bilan de Kurapika.',
    'Shedule',
    366,
  )
  sleep.lo = h(12)
  sleep.hi = h(16) - 2
  sleep.why =
    'Entre le départ et le réveil de 16 h. Ni l’appel de la 1014 ni le bilan de 14 h ne datent le retour.'
  sim('362.4', [h(12), h(14)], {
    anchor: '366.4 · réveil',
    detail:
      'Si « plusieurs heures » désigne au moins deux heures de perte de connaissance. Aucune durée plus précise n’est donnée.',
  })
  mark(
    '368.4',
    'Le prince cite le message de Zhang Lei sur les deux semaines. Le repère pertinent est la proposition de cours faite en 367.1, puis le retour de Bill au téléphone avant le malaise. Les deux appels ne sont pas forcément simultanés.',
    368,
    367,
  )
  const call = effective(get('367.1'))
  sim('368.4', [call.lo + 130, h(21) + 15 * 60], {
    anchor: '367.1 → appel de Zhang Lei → 368.4',
    detail:
      'Hypothèse d’une retransmission pendant la tournée d’appels, suivie de la question dans le quart d’heure. Le temps de la démonstration précède la proposition.',
  })
  // J2 and J3.
  mark(
    '371.1',
    'Le couloir du réfectoire relie Franklin et les trois combattants à la réunion de 377.1. La réunion est située le lendemain et le combat est coupé. Ni le repas de Franklin ni la circulation dans le couloir ne donnent un horaire de service.',
    371,
    377,
  )
  mark(
    '371.2',
    'Nasubi et Nugui sont dans la chambre funéraire avec la dépouille. Le recueillement du groupe de Halkenburg en 1009 provoque une poussée d’aura distincte au J3. Il ne date pas la visite du roi.',
    'Timeline',
    371,
  )
  mark(
    '373.0',
    'Furykov, qui a assisté au cours du matin, ne rejoint la confrontation qu’en 1001. La version « après-midi » de la fiche de Musse et la soirée de la chronologie divergent. Pas de raccord au cadran de 10 h 01 de Hanzo.',
    'Musse',
    'Timeline',
  )
  mark(
    '373.1',
    'La chute de Musse et le retour de Camilla relient les deux points de vue. Le transfert de sa technique à Benjamin confirme la mort sans fournir une seconde horloge.',
    373,
  )
  mark(
    '373.2',
    'Le ch. 376 confirme que la détention suit cette confrontation. La levée de séance du lendemain ne donne pas sa durée. Les premières secondes du relevé se passent encore en 1002, avant la 1001.',
    373,
    376,
  )
  get('373.2').place = 'Tier 1 - Room 1002 → couloir → Room 1001'
  const morning = mark(
    '375.0',
    'Le salut de Tyson est présenté comme un sermon du matin. Izunavi reste en 1006. Aucun des participants ne doit aller au cours de 9 h. Le petit déjeuner de Zhang Lei n’est pas un repas commun.',
    'Tyson_Hui_Guo_Rou',
    375,
  )
  morning.hi = h(12) - 1
  morning.basis = 'Matin · limite conventionnelle à midi'
  mark(
    '375.1',
    'Belerainte vérifie le seuil en partant pour le deuxième cours. La sortie le relie à la 1014. Il faut distinguer ce test du réveil de Hanzo, dont on ignore la distance temporelle au départ.',
    'Belerainte',
    'Timeline',
  )
  const guard = get('375.1')
  guard.recheck.part =
    'Essai du seuil uniquement · départ possible entre 8 h 45 et 8 h 59 si Belerainte rejoint le cours de 9 h en 1 à 15 min, sans avance.'
  sim('375.1', [h(8, 45) - guard.reading.max, h(8, 59) - guard.reading.min], {
    anchor: 'Départ de Belerainte pour la 1014',
    detail:
      'Si le réveil, la conversation et le test forment un passage continu de 202 à 317 s, puis que le trajet et l’entrée en classe prennent 1 à 15 min. Une ellipse au réveil annule ce calcul.',
    clock: true,
  })
  for (const span of guard.reading.clock) span[1] = Math.min(span[1], h(8, 59))
  mark(
    '377.0',
    'Kacho emploie le signal convenu avec Melody et Keeney discute du tunnel. La porte de 1 h 27 a donc déjà été expérimentée. La date du concert demandé ne correspond pas à celle des préparatifs.',
    374,
    377,
  )
  get('377.0').lo = h(1, 27) + 11
  get('377.0').people.push('melody')
  mark(
    '377.1',
    'La réunion précède la récupération des armes par Phinks, Feitan et Nobunaga. Le premier horaire exploitable de leur fil est le lendemain, avec le dispositif des Cha-R à 10 h. Le temps de recherche de la nuit manque.',
    377,
    'Timeline',
  )
  mark(
    '377.2',
    'La présence des trois compagnons dans le passage central à 10 h au J4 (380.7) confirme la composition du groupe. Seule leur sortie commune après les 202 à 318 s au réfectoire est calculable.',
    377,
    380,
  )
  mark(
    '378.0',
    'Les victimes de Luini doivent précéder son pouvoir spatial et la fuite de 379.0. Les vingt crimes ne sont pas vingt trajets connus. Le décompte de la cabine est de 23 personnes avec Morena, donc 22 bénéficiaires.',
    'Timeline',
    378,
  )
  get('378.0').title = 'Morena transmet Contagion à 22 membres des Heil-Ly dans la chambre 302.'
  // The Nen lesson provides a shared clock only if the usual hours were kept.
  for (const [id, note] of [
    [
      '382.0',
      'La lettre remise après le recueillement du J3 et les jours d’attente ne fixent pas la minute de l’audience. On remonte depuis la réaction de la 1014, en conservant le désaccord J6 ou J8.',
    ],
    [
      '382.1',
      'Le premier tir est bloqué dans le salon du roi. Les 73 à 135 s du contrôle et de la confrontation sont comptées avant cet instant.',
    ],
    [
      '382.2',
      'Shikaku surveille le groupe revenu dans le secteur de la 1009. L’appel et son souvenir de l’approche ne doivent pas être chronométrés deux fois.',
    ],
    [
      '382.3',
      'Deuxième secousse perçue au niveau 1. Le transfert de Sumidori précède le troisième signal et le suicide du J9. Le rapport du J9 ne dit pas combien de temps Sumidori est resté inerte.',
    ],
    [
      '382.6',
      'Kurapika perçoit la secousse en présence des élèves. Son intention de noter la date et l’heure est une pensée. Aucune valeur n’est montrée.',
    ],
  ]) {
    mark(id, note, 'Timeline', 382)
    const observed = get('382.6').audit.offset
    const [lo, hi] =
      id === '382.6'
        ? [0, 0]
        : id === '382.3'
          ? [-14, 6]
          : id === '382.2'
            ? [-48, 0]
            : id === '382.1'
              ? [-103 - 900 - 34 - 14, -62 - 60]
              : [-observed.hi, -observed.lo]
    sim(id, [h(9) + lo, h(12, 30) + hi], {
      anchor: '382.6 · hypothèse d’un cours de 9 h à 12 h 30',
      detail:
        'Hypothèse valable pour le jour choisi par le catalogue uniquement. Les décalages du contrôle, de la sortie et du tir sont remontés depuis la 1014. Une pause chez le roi ou une leçon décalée invaliderait cette plage.',
    })
  }
  mark(
    '382.4',
    'Tubeppa relève ensuite que Salé-Salé n’aurait pas manqué sa prestation au banquet. Cela appuie son indisponibilité avant la fête, sans distinguer le décès de l’incapacité. Yushohi a pris le relais de Rihan au J5.',
    'Timeline',
    388,
  )
  // J9. The conversation, the alarm and the class are not one uninterrupted take.
  mark(
    '386.1',
    'L’arrivée des deux sœurs au Bureau judiciaire précède cet échange. La garde de 72 h imposée au J5 concernait l’incident précédent, pas la nouvelle audition après la fuite. Le rapport de 10 h est chez Benjamin.',
    386,
    'Timeline',
  )
  mark(
    '386.2',
    'Halkenburg demande le consentement avant l’essai. Si la dernière discussion de 1009 précède immédiatement la mobilisation perçue par Basho, on peut remonter depuis 386.4. Les expériences antérieures peuvent dater du J7.',
    386,
    'Timeline',
  )
  const aura = effective(get('386.4'))
  sim('386.2', [aura.lo - 161 - 600, aura.hi - 107], {
    anchor: '386.4 · troisième secousse',
    detail:
      'Scénario J9 seulement. Retrancher 107 à 161 s de discussion et 0 à 10 min de préparation. Une interruption entre le consentement et l’essai est possible.',
  })
  mark(
    '386.7',
    'Le retour en 1004 suit une discussion de Furykov et Babimyna en 1014. Aucun des deux ne passe dans la pièce du prince. Le changement de lieu coupe le minutage.',
    386,
    'Timeline',
  )
  mark(
    '388.2',
    'Ladiolus puis Maor passent chez Kurapika, avant Yuri et Satobi. Le retour de Maor en 1005 est une meilleure référence pour Rihan que la quatrième secousse du lendemain. Le temps nécessaire au deuxième test reste estimé.',
    'Kurapika',
    388,
  )
  get('388.2').audit.note =
    'Maor doit achever son test puis retourner auprès de Tubeppa. La quatrième secousse date le plan suivant au J10.'
  const test = effective(get('388.0')),
    t = get('388.0').reading
  sim('388.2', [test.lo + 2 * t.min + 30, test.hi + 2 * t.max + 600], {
    anchor: '388.0 · Ladiolus puis Maor',
    detail:
      'Si les deux tests ont la durée de la démonstration et si Maor revient directement, ajouter deux fois 162 à 256 s puis 30 s à 10 min pour la relève, la marche et le rapport.',
    clock: true,
  })
}
