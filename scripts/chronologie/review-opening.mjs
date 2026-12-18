export function reviewOpening({ get, model, next, ref, h, entry, step, relative, local }) {
  // Day 1. Count back from the discovery, not from the time of the radio message.
  const found = get('359.4').model
  model('359.2', [found.lo - 600, found.hi - 60], {
    anchor: '359.4',
    note: 'Kurapika et Oito quittent la fête avant la découverte dans le secteur de la 1014. Scénario de retour direct en 1 à 10 min, sortie et contrôles compris. Les quinze minutes sans nouvelles des gardes ne mesurent pas ce trajet.',
    source: 'Chapter_359',
  })
  next('359.3', '359.2', {
    min: 0,
    max: 10,
    note: 'Les jumelles s’éloignent ensemble puis Kacho baisse la voix. Le relevé du banquet couvre 25 à 55 s. Jusqu’à 10 s de pause à la porte, en parallèle du retour de Kurapika.',
    source: 'Chapter_359',
  })
  ref('363.1', [h(12), h(16) - 63], {
    note: 'Camilla parle à Nasubi à la réception avant le dîner avec Duazul en 1002 à 16 h. Le dialogue prend au moins 63 s. La distance et le temps passé avec le roi après la question manquent.',
    source: 'Chapter_363',
  })
  const radio = get('362.3').reading.clock[4]
  model('362.0', [radio[0], radio[1] + 1200], {
    anchor: '360.0 / 362.3',
    note: 'Si Luzurus consulte Basho dans les vingt minutes de l’alerte radio. Le plan de 16 h confirme le lieu, sans prouver que la discussion est la même. La borne de 14 h du catalogue reste appliquée.',
    source: 'Chapter_362',
  })
  model('362.1', [radio[0], radio[1] + 1200], {
    anchor: '360.0 / 362.3',
    note: 'Si la question de Tyson à Izunavi fait suite à la même alerte dans les vingt minutes. Aucun trajet depuis la 1007, les deux réactions sont indépendantes.',
    source: 'Chapter_362',
  })
  entry(
    '362.2',
    'La fête de Salé-Salé continue à 16 h en 1008. Le plan de 2 à 6 s ne montre ni réception de l’appel ni arrivée d’un témoin commun aux autres suites.',
    'Chapter_362',
  )
  entry(
    '362.4',
    'Halkenburg retrouve ses gardes à terre avant son propre réveil à 16 h. Soustraire les 2 à 6 s du plan oublierait toute la perte de conscience.',
    'Chapter_362',
  )
  model('363.0', [h(14), h(14, 30)], {
    anchor: '361.0 · bilan à 14 h',
    note: 'Si Slakka rapporte le bilan à Zhang Lei sous une demi-heure. Le rapport mentionne les interrogatoires. Il précède les démarches auprès de la 1014, mais la transmission peut avoir attendu.',
    source: 'Chapter_363',
  })
  const insect = get('367.1').reading
  const [a, b] = insect.offsets[7]
  model(
    '367.1',
    [get('368.0').model.lo - 4200 - Math.ceil(b + 3), get('368.0').model.hi - 3600 - Math.floor(a)],
    {
      anchor: '368.0 et ch. 368',
      note: 'Oito active Little Eye pendant le geste de Bill, 52 à 84 s après le début du relevé. On remonte de 60 à 70 min depuis la 1012 pour la reconnaissance de la 1013. Seul le dépassement d’une heure est indiqué.',
      source: 'Chapter_368',
    },
  )
  step('367.0', '367.1', {
    min: -206,
    max: -113,
    note: 'Retour en 1014 et explications de Kurapika jusqu’au bruit. On retranche 113 à 176 s et au plus 30 s si le cafard est le même sans interruption.',
    source: 'Chapter_367',
  })
  model('368.2', [get('368.1').model.lo + 22, get('368.1').model.hi + 900], {
    anchor: '368.1',
    note: 'Si l’alerte d’Oito, la vérification en 1012 et la nouvelle à Hanzo et Biscuit prennent ensemble entre 22 s et 15 min. Une attente des résultats de l’enquête invaliderait cette borne.',
    source: 'Chapter_368',
  })
  ref('368.4', [h(16), 86399], {
    note: 'Theta forme déjà le prince à 16 h. Sa demande sur la durée de formation est située dans la soirée. La coupe depuis la 1014 ne prouve aucun synchronisme avec la chute de Kurapika.',
    source: 'Chapter_368',
  })
  // Day 2. Split the lesson at the cut instead of running the speech clock through it.
  const lesson = ref('371.0', [h(9, 45), h(9, 45) + 59], {
    note: 'Le cartouche du tome 36 p. 8 date l’objection sur les armes. Pendant le délai, Kurapika vérifie Loberry. La décision et les mains fermées relèvent de la reprise à 10 h. La fin à 12 h 30 est un autre repère.',
  })
  lesson.title =
    'À 9 h 45, Kurapika répond sur les armes. Il examine ensuite Loberry et reprend le cours à 10 h.'
  lesson.reading.clock = lesson.reading.offsets.map(([l, u, , y], i, all) =>
    i < 4
      ? [lesson.lo + Math.floor(l), lesson.hi + Math.ceil(u + y)]
      : i < 28
        ? [lesson.lo + Math.floor(l), h(10) - 1]
        : [h(10) + Math.floor(l - all[28][0]), h(10) + 59 + Math.ceil(u + y - all[28][1])],
  )
  entry(
    '371.1',
    'Le défi devant le réfectoire et les recherches du lendemain impliquent la même Brigade. Les coups sont élidés et aucune communication ne lie Buor au cours de 9 h 45.',
    'Chapter_371',
  ).place = 'Tier 5 - couloir du grand réfectoire'
  entry(
    '371.2',
    'Le recueillement de Nasubi suit la mort de Momoze, mais sa durée et le transfert du corps manquent. La minute de silence de Halkenburg en 1009 est une cérémonie différente.',
    'Chapter_371',
  )
  relative('373.0', '373.0', {
    lo: 0,
    hi: 0,
    note: 'Origine locale au début de la confrontation en 1002. Les aveux de Tuffdy à 10 h 01 et l’audience du lendemain ne datent pas la visite de Camilla.',
  })
  local('373.1', '373.0', {
    min: 0,
    max: 0,
    note: 'La chute de Camilla et la réaction de sa bête se suivent dans le même bureau. La durée du tir est déjà incluse.',
  })
  local('373.2', '373.1', {
    min: 0,
    max: 0,
    note: 'Départ de la 1002 après la résurrection. La marche et le contrôle de la 1001 sont déjà dans le relevé de 97 à 287 s. Aucun second trajet ajouté.',
  })
  entry(
    '375.0',
    'Le salut de Tyson et la lecture d’Izunavi se passent en 1006. Ni le petit déjeuner de Zhang Lei ni le cours de 9 h ne sont visibles depuis cette pièce.',
    'Chapter_375',
  )
  ref('375.1', [h(1, 30), h(9)], {
    note: 'Hanzo apprend la situation en 1014 vers 1 h 30 puis retrouve le groupe en 1013. Belerainte doit regagner le cours de 9 h si cette vérification le précède. Le réveil du double ne mesure pas la nuit.',
  })
  entry(
    '377.0',
    'Le projet de concert suit la remise du dispositif à Melody. Les jumelles répètent bien avant le récital du J8. Sa durée de trois minutes ne date pas la préparation.',
    'Chapter_377',
  )
  relative('377.1', '377.1', {
    lo: 0,
    hi: 0,
    note: 'Origine au réfectoire du niveau 5. Les affectations connues à 10 h au J4 sont trop tardives pour retrouver le début de la réunion.',
  })
  local('377.2', '377.1', {
    min: 0,
    max: 30,
    note: 'Chrollo, Shizuku et Bonolenov partent ensemble au terme de la réunion. Marge de sortie de 0 à 30 s. La conversation suivante a lieu en marchant.',
  })
  ref('378.0', [0, get('378.1').hi], {
    note: 'Contagion doit précéder les victimes nécessaires au pouvoir de Luini, puis la scène de l’entrepôt. Le nombre de victimes ne donne aucun débit de meurtres. J4 reste hypothétique.',
  })
  const briefing = get('380.0').reading,
    cashew = get('379.1').reading
  model('380.0', [h(10) - briefing.max - 1200, h(10) - briefing.min - 60], {
    anchor: '380.2 · balayage à 10 h',
    note: 'Hypothèse de 1 à 20 min entre les dernières consignes et le début du contrôle. Retrancher en plus les 222 à 336 s de réunion. Mizaistom n’a pas à rejoindre chaque patrouille.',
  })
  step('379.1', '380.0', {
    min: -cashew.max - 1200,
    max: -cashew.min - 60,
    note: 'Cashew et Mizaistom aux sanitaires puis réunion du niveau 3. Retrancher l’entretien et 1 à 20 min pour le chemin et la convocation. Une réunion différée reste possible.',
  })
  for (const id of ['384.1', '384.2'])
    step(id, '384.0', {
      min: 300,
      max: 514,
      note:
        id === '384.1'
          ? 'Si le service d’Onior est contemporain de la fin de la réunion de Wang. 300 à 455 s de discussion et 59 s pour le cadran. Aucun déplacement de Wang.'
          : 'Si le plan de Brocco Li est parallèle au service chez Onior. La durée de 1 à 5 s du premier plan ne s’ajoute pas. Les intérieurs sont distincts.',
      source: 'Chapter_384',
    })
  step('384.3', '384.0', {
    min: 300,
    max: 1414,
    note: 'Hypothèse de montage dans le quart d’heure suivant la réunion. Theta et le prince ne se déplacent pas depuis le niveau 5. Le mot « demain » établit seulement la veille de l’exercice.',
    source: 'Chapter_384',
  })
  relative('382.0', '382.0', {
    lo: 0,
    hi: 0,
    note: 'Entrée au contrôle du roi. Hunterpedia propose le matin du J6 et le catalogue le J8. Les quatre jours d’attente ne fournissent pas l’heure de convocation.',
  })
  local('382.1', '382.0', {
    min: 0,
    max: 0,
    note: 'La balle est interceptée à la fin de la première séquence, sans délai de réaction humain ajouté.',
  })
  local('382.2', '382.1', {
    min: 60,
    max: 900,
    note: 'De chez Nasubi à la zone de la 1009, compter 1 à 15 min uniquement dans le scénario de retour direct. La durée du contrôle et l’attente dans la suite sont inconnues.',
  })
  local('382.3', '382.2', {
    min: 0,
    max: 0,
    note: 'La formation se constitue puis la flèche part vers Shikaku. Pas de temps de vol mesurable séparément.',
  })
  const shot = get('382.3').audit.offset
  relative('382.6', '382.0', {
    lo: shot.lo - 6,
    hi: shot.hi + 14,
    note: 'Kurapika reconnaît la deuxième poussée en 1014. On teste une perception entre les six dernières secondes de préparation et la fin des quatorze secondes de tir, sans déplacement physique.',
  })
  entry(
    '382.4',
    'Yushohi annonce le résultat au chevet. L’absence de Salé-Salé au banquet de 20 h ne fixe pas le décès. Hunterpedia propose la nuit du J6 et le catalogue le J8.',
  ).alternative = 'Jour du décès incertain. Le changement de garde du J5 précède les deux lectures.'
}
