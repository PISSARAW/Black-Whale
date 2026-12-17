import assert from 'node:assert/strict'

export function montage(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.sync && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 30)
  function note(id, source, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.montage, id)
    r.montage = { source, text, previous: [m.lo, m.hi], times: [], parts: [] }
    return r
  }
  const part = (r, label, a, b) => r.montage.parts.push([label, a, b])
  const time = (r, label, a, b) => r.montage.times.push([label, a, b])
  const span = (r, i, j) =>
    [2, 3].map((k) =>
      Math[k === 2 ? 'floor' : 'ceil'](r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0)),
    )
  function simulate(r, lo, hi, example, anchor, steps) {
    const [a, b] = r.montage.previous
    assert(a <= lo && lo <= example && example <= hi && hi <= b, r.id)
    r.model = { lo, hi, anchor, steps }
    Object.assign(r.audit, { kind: 'scenario', example })
  }
  const toll = note(
    '371.1',
    'T. 36 · folios 16–22',
    'Kurapika fait reproduire la position des mains. À la reprise en 1014, Furykov observe le résultat sur les gardes de Halkenburg. Dans cet intervalle narratif, la Brigade affronte les hommes de Buor puis les interroge sur le niveau 1. Le calcul ajoute environ 154 mots après la présentation des indépendants. La durée du combat reste libre.',
  )
  const tomb = note(
    '371.2',
    'T. 36 · folios 22–31',
    'La discussion de Machi et Kuroro sur la cible précède les condoléances. Le corps est déjà déposé. Au retour en 1014, Kurapika interpelle les gardes, puis la scène passe en 1010 avant le cadran de la 1013. Seul le début du plan funéraire est simulé. Le transport et le décès restent sans heure.',
  )
  const lesson = get('371.0'),
    clock = get('372.0').lo
  // Conservative audible subsets. Exclude captions, thoughts and the entire
  // unmeasured fight. Any time left can be distributed across the cuts.
  const seconds = (words) => [Math.floor(words / 3), Math.ceil(words / 2)]
  const before = seconds(60),
    crowd = seconds(40),
    after = seconds(90)
  part(
    toll,
    'Extrait de la fin des consignes en 1014 après le relevé initial, environ 60 mots',
    ...before,
  )
  part(toll, 'Suite du dialogue avec Buor, hors combat', ...span(toll, 12))
  part(tomb, 'Discussion dans la foule, environ 40 mots', ...crowd)
  part(tomb, 'Répliques en 1014 puis 1010 avant la relève, environ 90 mots', ...after)
  const start = lesson.lo + lesson.reading.min + before[0]
  const last = clock + 59 - after[0] - tomb.reading.min
  const gap = toll.reading.min + crowd[0]
  const slack = last - start - gap
  const anchor = 'J2 · ordre de lecture entre 9 h 45 en 1014 et le cadran vers 10 h 01 en 1013'
  const steps = [
    'Hypothèse faible. Les scènes intercalées se suivent sans chevauchement. Aucun signal commun entre les niveaux. Une coupe rétrospective ou simultanée annule ces bornes.',
    'Les exemples répartissent la marge en trois entre les scènes, sans préférer une minute. Les ellipses peuvent utiliser toute la marge restante.',
  ]
  simulate(toll, start, last - gap, start + Math.floor(slack / 3), anchor, steps)
  simulate(tomb, start + gap, last, last - Math.floor(slack / 3), anchor, steps)
  part(toll, 'Marge totale pour le combat, les silences et toutes les coupes, au maximum', 0, slack)
  for (const r of [toll, tomb]) {
    const end = r.model.hi + r.reading.min
    r.reading.clock = r.reading.offsets.map((_, i) => [
      r.model.lo + span(r, 0, i)[0],
      end - span(r, i + 1)[0],
    ])
    if (36000 + gap > last)
      r.montage.text +=
        ' Si les élèves attendent 10 h pour décider, même le minimum de la séquence complète ne tient plus avant le cadran.'
    part(
      r,
      'Temps minimal à réserver après la décision, même en ignorant la fin des consignes',
      gap + tomb.reading.min + after[0],
      gap + tomb.reading.min + after[0],
    )
  }
  const cam = note(
    '373.0',
    'T. 36 · 47–51',
    'Camilla entre alors que Musse est encore assis. Elle annonce son intention avant sa mise en joue. Le délai ci-dessous part de son premier échange et finit avant la salve. Les pensées sur le Zetsu ne constituent pas une discussion supplémentaire.',
  )
  const cat = note(
    '373.1',
    'T. 36 · 52–55 et 63–65',
    'La restitution de la vie à Camilla suit la disparition de Musse. La confirmation de l’héritage est montrée plus tard, pendant la musculation de Benjamin. La prise de conscience et le transfert ne sont pas nécessairement simultanés.',
  )
  const gate = note(
    '373.2',
    'T. 36 · 56–63',
    'La consigne de surveiller Camilla sans Nen vient après sa capture. La présence du hibou indique que la technique de Musse était déjà active. Aucun aller-retour du garde à la 1002 n’est nécessaire entre la salve du salon et cette consigne.',
  )
  part(cam, 'Du premier échange à la fin de la chute', ...span(cam, 0))
  part(cat, 'De la saisie au réveil, hors attente ultérieure', ...span(cat, 7))
  part(gate, 'Du premier tir du salon à la fin du relevé de capture', ...span(gate, 27))
  const tyson = note(
    '375.0',
    'T. 36 · 89–95',
    'Le commentaire sur Kana Nishina se termine avant les encadrés sur les bêtes. Dans la 1009, Halkenburg demande ensuite une minute de silence. Cette minute concerne les participants au recueillement. Elle ne s’ajoute pas au salut des gardes de Tyson.',
  )
  part(tyson, 'Échange entre gardes après les acclamations', ...span(tyson, 4, 6))
  const concert = note(
    '377.0',
    'T. 36 · 129–133',
    'La répétition sert de prétexte pour envoyer un message à Melody. Entre la demande adressée à la reine et le geste, Kacho a déjà quitté sa position près des verres. Le changement de lieu vers le réfectoire intervient après la réponse de Keeney.',
  )
  part(concert, 'Avant le début du signal de la main', ...span(concert, 0, 5))
  const group = note(
    '377.1',
    'T. 36 · 133–143',
    'La table est déjà occupée avant la présentation individuelle. La présence d’Illumi est expliquée pendant la rencontre. Une photographie du réfectoire au J4 à 10 h localise Franklin seulement et ne fixe pas le début de la réunion du J3.',
  )
  const trio = note(
    '377.2',
    'T. 36 · 146–149',
    'Bonolenov et Shizuku marchent derrière Kuroro. La proposition concernant le livre arrive après la réponse sur la transformation. La coupe au navire puis au repas ne montre pas le trio arrivé au bureau suivant.',
  )
  part(group, 'Avant la présentation d’Illumi dans le découpage initial', ...span(group, 0, 5))
  part(trio, 'De la suggestion sur le livre à la fin du dialogue bref', ...span(trio, 5))
  const morena = note(
    '378.0',
    'T. 36 · 155–157',
    'Morena énonce la valeur des cibles avant ses adieux. Les encadrés sur les niveaux interrompent le découpage visuel. Si Luini reste pour la dernière consigne, son temps de sortie est indépendant de sa place dans la file. Un départ anticipé change ce résultat.',
  )
  part(morena, 'Temps sur place si tous attendent les adieux, file simulée', ...span(morena, 0))
  const chain = [
    [
      '382.0',
      '27–29',
      'Les quatre jours d’attente expliquent pourquoi les soldats relâchent leur vigilance. Le canon est déjà braqué avant la traversée. Une cadence quotidienne ne fixe pas la durée de cette traversée.',
    ],
    [
      '382.1',
      '32–35',
      'La première interception laisse à Nasubi le temps de commenter le projectile. La seconde vise la tempe du prince. Leurs deux cibles empêchent de confondre ces détonations avec le coup du contrôle.',
    ],
    [
      '382.2',
      '38–39',
      'Le réveil et le compte rendu de Shikaku précèdent le bruit de marche. Ce compte rendu peut commencer avant que le groupe soit visible. Le temps de confrontation est compté depuis le début du relevé local.',
    ],
    [
      '382.3',
      '40–43',
      'Le geste de Shikaku pour matérialiser sa défense et la formation de la flèche sont deux actions concurrentes. Le salut identifie le transfert après l’impact. Il ne date pas la perception de Kurapika.',
    ],
    [
      '382.6',
      '42–43',
      'Le grondement est perçu dans la salle où les élèves sont encore groupés. L’image du salut puis celle de Kurapika peuvent décrire un même instant sous deux angles. La réaction de la 1014 ne nécessite aucun messager.',
    ],
  ]
  let low = 0,
    high = 0
  for (const [i, [id, pages, text]] of chain.entries()) {
    const r = note(id, 'T. 37 · ' + pages, text)
    const [a, b] = [
      [0, 0],
      [73, 135],
      [122, 1003],
      [6, 34],
      [-6, 1],
    ][i]
    low += a
    high += b
    part(r, 'Depuis le contrôle, retour direct en 1 à 15 min si nécessaire', low, high)
  }
  const bed = note(
    '382.4',
    'T. 37 · 44–47',
    'À l’ouverture du banquet, le présentateur annonce un désistement « à la dernière minute » pour raison de santé. Le téléphone de la 1008 pourrait avoir transmis cette nouvelle. L’expression ne vaut pas soixante secondes. Un désistement de façade reste possible, y compris si le décès remonte au J6.',
  )
  const banquet = get('382.5').lo
  for (const n of [15, 30, 60, 120])
    time(
      bed,
      'Si le malaise survient dans les ' + n + ' dernières minutes avant 20 h',
      banquet - 60 * n,
      banquet - bed.reading.min,
    )
  simulate(
    bed,
    banquet - 1800,
    banquet - bed.reading.min,
    banquet - 900,
    'J8 · annonce du désistement au début du banquet',
    [
      'Scénario de dernière demi-heure, par convention. Le signe visible en 1008 doit avoir déclenché l’appel, transmis avant 20 h. Le milieu sert uniquement d’exemple. La minute médicale du décès demeure inconnue.',
    ],
  )
  const bureau = note(
    '386.1',
    'T. 37 · 106–109',
    'Kaiser demande à Melody si elle a pu dormir. Il évoque ensuite plusieurs interrogatoires encore à venir. Le premier échange est donc distinct de leur durée cumulée. Le passage au groupe de Halkenburg ne montre pas de sortie du Bureau.',
  )
  part(bureau, 'Avant la demande de récit par Kaiser', ...span(bureau, 0, 4))
  const cake = note(
    '389.3',
    'T. 37 · 173–175',
    'Le premier mot d’Izunavi et le passage de Giuliano au seuil sont distincts. En partant des pétarades, le souhait de Tyson et la réponse du garde donnent un délai jusqu’au changement de suite. On ignore le temps pendant lequel la fête continue hors champ.',
  )
  part(cake, 'Des pétarades à la fin des vœux montrés', ...span(cake, 8))
  const curse = note(
    '389.4',
    'T. 37 · 175–183',
    'Entre la fête et les gardes, la discussion de la 1007 porte sur le jour du suicide de Shikaku. En lecture strictement successive, réserver au moins 30 s pour un sous-ensemble de 90 mots audibles, hors pensées de Basho. Le rapport de 13 h 30 est daté rétrospectivement, pas par le numéro de suite.',
  )
  for (const [i, [label, a, b]] of get('389.4').sync.times.entries())
    time(curse, 'Si relève à ' + (12 + i) + ' h et scènes successives', a + 30, b)
  const school = note(
    '394.2',
    'T. 38 · 76–79, 83 et 88',
    'Le fracas de la porte C-31 appartient à la patrouille à bord. Le plan du prince armé et du militaire à terre ne montre pas de deuxième coup. L’ancienne estimation ajoutait huit mots sans locuteur vérifiable dans le souvenir. Ils sont retirés. Les gestes restent une reconstitution.',
  )
  part(school, 'Hypothèse physique minimale, sans paroles', ...span(school, 0, 2))
  const tape = note(
    '395.1',
    'T. 38 · 106–107',
    'Kuroro annonce l’enregistrement dans l’auditorium de l’église pour le dimanche de la semaine suivante. C’est une échéance de production, distincte de la découverte de la cassette et de la séance publique. Aucune heure de convocation n’est donnée.',
  )
  part(
    tape,
    'Du début de l’extrait à la seconde cassette, hors trajet vers l’église',
    ...span(tape, 0, 11),
  )
  const voices = note(
    '396.0',
    'T. 38 · 109 et 126–127',
    'Les enfants distinguent l’épisode où Clean Orange parle peu du suivant. L’absence de Sarasa à la répétition est donc expliquée avant la découverte de sa disparition. Le dimanche annoncé pour l’enregistrement ne date pas la séance annulée.',
  )
  part(
    voices,
    'Répliques relevées après le délai annoncé, sans nouvelle séance',
    ...span(voices, 1),
  )
  const bag = note(
    '397.0',
    'T. 38 · 127–135',
    'Les autres la croient partie trier près de chez elle. Sarasa se dirige en réalité vers des cassettes près de la forêt. Le détour inconnu empêche de dater le sac à partir du trajet habituel. Les enfants le voient à distance avant que Kuroro lise le message.',
  )
  part(bag, 'Depuis l’approche du sac jusqu’à l’examen du message', ...span(bag, 3, 6))
  const cemetery = note(
    '397.1',
    'T. 38 · 140–143',
    'Au pied de l’arbre, Uvo dit vouloir partir le jour même. Kuroro lui demande trois ans avant ses quatorze ans. Le premier délai concerne un départ projeté, le second leur projet commun. Aucun des deux ne mesure le temps depuis la découverte de Sarasa.',
  )
  part(
    cemetery,
    'Échange entre Kuroro et Uvo après la coupe, hors préparation du corps',
    ...span(cemetery, 5, 7),
  )
  const tour = note(
    '402.0',
    'Traduction · ch. 402–403',
    'Après l’autorisation, Butch exprime une réserve, Benjamin répond, Fugetsu demande à approcher et Benjamin accepte. Ces paroles peuvent couvrir la marche. Dans la variante où elles se suivent sans pause, leur durée minimale et celle du trajet se combinent en prenant la plus longue.',
  )
  const permit = tour.recheck.stops[1]
  time(
    tour,
    'Présentation après accord, scénario central sans attente ni addition de la marche',
    permit[1] + Math.max(10, seconds(23)[0]),
    permit[2] + Math.max(60, seconds(23)[1]),
  )
  part(tour, 'Environ 23 mots entre accord et approche', ...seconds(23))
  const death = note(
    '404.2',
    'Traduction · ch. 404 et 413',
    'Halkenburg prévoit de faire prendre le somnifère à Balsamilco avant la mort. Les six heures d’incubation concernent Benjamin. Pour mesurer la dépendance au somnifère, on fait varier le contrôle en conservant la même fenêtre de perte de conscience.',
  )
  for (const n of [10, 15, 30])
    time(
      death,
      'Contrôle de dix heures à ± ' + n + ' min',
      death.model.lo + 1800 - 60 * n,
      death.model.hi - 1800 + 60 * n,
    )
  const game = note(
    '405.0',
    'Traduction · ch. 405 et 420',
    'La décision au SQ3 vient après la question et la réponse des spectateurs. Le Swamp Ball est montré sous la loi martiale et ne prolonge pas nécessairement cette donne. La dernière action de jeu peut être calculée depuis la première sans imposer une présence continue au casino.',
  )
  const look = note(
    '405.1',
    'Traduction · ch. 405',
    'La première pensée du double suit les réflexions du joueur dans le montage. Si le regard a lieu après la décision, plutôt que pendant le commentaire, son instant le plus précoce se décale du temps des deux demandes et de l’explication des règles.',
  )
  const [, delay, max] = game.interval.cue.lines.at(-1)
  time(
    game,
    'Décision en lecture continue à partir de la plage de première demande',
    game.model.lo + delay,
    game.model.hi + max,
  )
  time(
    look,
    'Si le regard coïncide avec la décision, intersection au J12',
    game.model.lo + delay,
    Math.min(look.model.hi, game.model.hi + max),
  )
  const sword = note(
    '406.0',
    'Traduction · ch. 406',
    'Phinks ouvre le dialogue. Tajao répond au sujet du passage entre les bâtiments, puis réclame le sabre. Le temps de contrôle des autorisations est antérieur à cet échange. Les remarques des trois hommes ne sont pas trois étapes de déplacement.',
  )
  const [a, b] = seconds(17)
  time(
    sword,
    'Début de la demande du sabre après environ 17 mots, même exemple de départ au bureau',
    sword.interval.walk[0] + a,
    sword.interval.walk[1] + b,
  )
  const judge = note(
    '412.2',
    'Traduction · ch. 403 et 412',
    'Au J11, le juge rejette le motif technique mais accepte le report pour maladie. Les deux demandes ne créent donc pas deux pauses successives. Cleapatro évoque les reports au passé. Si elle a profité de cette interruption, le J11 est possible. Le cartouche de 10 h en 1014 ne date pas sa visite.',
  )
  for (const url of tour.recheck.sources.filter((s) => s.includes('403-results')))
    if (!judge.recheck.sources.includes(url)) judge.recheck.sources.push(url)
  part(
    judge,
    'Du premier point judiciaire à la présentation du dossier, environ 358 moins 80 mots',
    ...seconds(358 - 80),
  )
  for (const r of batch) assert(r.montage, r.id)
}
