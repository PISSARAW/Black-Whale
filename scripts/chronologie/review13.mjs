import assert from 'node:assert/strict'

export function review13(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.review14 && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 13)
  function note(id, source, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.review13, id)
    r.review13 = { source, text, previous: [m.lo, m.hi], parts: [], times: [] }
    return r
  }
  const part = (r, label, a, b) => r.review13.parts.push([label, Math.floor(a), Math.ceil(b)])
  const time = (r, label, a, b) => r.review13.times.push([label, a, b])
  const span = (r, i = 0, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  const speech = (n) => [Math.floor(n / 3), Math.ceil(n / 2)]
  const sum = (...ranges) => [0, 1].map((i) => ranges.reduce((n, x) => n + x[i], 0))
  const shot = note(
    '373.0',
    'T. 36 · 49–55, 64–65',
    'La mort de Musse relie le chat en 1002 à la transmission du pouvoir à Benjamin. On la situe entre la compression et la fin de l’extraction. Le regard de Benjamin sur sa main peut être décalé. Il ne faut donc pas ajouter la durée de son entraînement.',
  )
  const cat = note(
    '373.1',
    'T. 36 · 52–55 et 64',
    'Le chat saisit Musse avant de transférer sa vie. On teste une transmission à Benjamin au cours de cette action. Les encadrés explicatifs et le changement de point de vue ne coûtent aucun temps de parole.',
  )
  const attack = note(
    '373.2',
    'T. 36 · 56–65 et 110–111',
    'Le premier rapport à Benjamin précède les tirs de Camilla au poste. Si son pouvoir est hérité à la mort de Musse, il peut déjà connaître la perte du garde. Le repère de 10 h 05 au J3 appartient au cours, après une coupe depuis le tribunal.',
  )
  const before = [span(cat, 0, 8)[0], span(cat, 0, 11)[1]]
  const after = [span(cat, 11)[0], span(cat, 8)[1]]
  part(shot, 'Première salve de Musse → transmission supposée', ...sum(span(shot, 14), before))
  part(
    cat,
    'Transmission → premiers mots de Camilla après son réveil',
    span(cat, 11, 17)[0],
    span(cat, 8, 17)[1],
  )
  part(
    attack,
    'Transmission → début du rapport au poste, trajet inclus',
    ...sum(after, span(attack, 0, 12)),
  )
  part(attack, 'Transmission → fin de la prise du bras en 1001', ...sum(after, span(attack, 0, 34)))
  const gang = note(
    '378.0',
    'T. 36 · 149–157, 166–167 et 169–175, ordre du J4 de Hunterpedia',
    'Les chefs parlent au téléphone, puis donnent des ordres en parallèle. Dans les sanitaires, Luini confirme son don et précise à Cashew comment le décrire. Les soldats ont déjà recueilli sa version quand Mizaistom arrive. Les menaces rapportées par Cashew ne sont pas un deuxième dialogue à ajouter.',
  )
  const [, depart] = get('377.1').branch.times[0]
  const interview = get('379.1')
  const call = speech(240),
    orders = speech(120),
    instructions = speech(105),
    report = speech(84)
  part(gang, 'Appel des chefs, environ 240 mots', ...call)
  part(gang, 'Ordres aux adjoints, branche longue estimée à 120 mots', ...orders)
  part(gang, 'Échange réel avec Cashew, environ 105 mots', ...instructions)
  part(gang, 'Compte rendu au deuxième enquêteur, environ 84 mots', ...report)
  const lo = depart + call[0] + orders[0]
  const hi = interview.model.hi - gang.reading.min - instructions[0] - report[0]
  // Outer bounds only. Unknown delays must be nonnegative and may overlap
  // on different branches. No killing rate is required for these bounds.
  time(gang, 'J4 · début en 302 si l’appel suit la dispersion et précède la cérémonie', lo, hi)
  time(gang, 'Si les chefs et Morena agissent en parallèle après la dispersion', depart, hi)
  time(gang, 'Sans ordre entre les clans, seule la limite haute subsiste', 0, hi)
  const witness = [
    ['Dispersion de la Brigade', 33600],
    ['Morena commence en 302', 33780],
    ['Fin de la file', 33880],
    ['Luini donne ses consignes', 34280],
    ['Fin des consignes', 34322],
    ['Rapport des soldats à Mizaistom', 34467],
    ['Entretien avec Cashew', 34500],
    ['Entrée du trio au hangar', 34505],
  ]
  gang.review13.witness = witness
  gang.model = {
    lo,
    hi,
    anchor: 'J4 · ordre hypothétique de l’appel, des consignes et de la cérémonie',
    steps: [
      'Hypothèse faible. La séparation du groupe au niveau 5 précède l’appel puis les deux briefings, eux-mêmes antérieurs à la première réplique de Morena. Aucune horloge commune ne le confirme. La seule succession des pages ne suffit pas à exclure un retour en arrière.',
      'On suppose que Luini attend les adieux. La borne tardive ignore la durée des vingt meurtres, des déplacements et du premier interrogatoire. Ce sont des limites extérieures. Une cérémonie rétrospective annule la borne basse.',
      'Exemple de faisabilité distinct des exemples du restaurant et de l’entretien. Pour un départ à 9 h 20 et une arrivée au hangar 905 s plus tard, il reste 400 s entre les adieux et les consignes pour les déplacements et les vingt victimes, puis 145 s avant le rapport si les soldats ne commencent à interroger Cashew qu’après les consignes. Aucune de ces durées n’est attestée.',
    ],
  }
  gang.audit.example = witness[1][1]
  gang.reading.clock = gang.reading.offsets.map(([start], i) => [
    lo + Math.floor(start),
    interview.model.hi - instructions[0] - report[0] - Math.floor(span(gang, i + 1)[0]),
  ])
  const death = note(
    '404.2',
    'Traduction · ch. 404, 411, 413 et 417',
    'On remonte du dernier acte de Halkenburg et de la découverte de son corps emprunté vers les premiers vomissements, en passant par le décès. Le calcul porte sur deux durées approximatives successives. La tentative de Balsamilco à 6 h 45 ne peut servir directement de début des symptômes.',
  )
  const [, a, b] = death.branch.times[0]
  time(death, 'J11 · vomissements si 12 h puis 10 h exactement', a + 43200, b + 43200)
  time(
    death,
    'J11 · vomissements si chaque durée varie de ± 30 min',
    a + 43200 - 3600,
    b + 43200 + 3600,
  )
  const player = note(
    '405.0',
    'Traduction · ch. 405 et T. 38 · 89',
    'Le commentaire concerne la main après deux demandes. On distingue la décision de jeu de la fin de son énoncé. Si Hinrigh ne consulte la caméra qu’après le dernier mot, ce mot doit aussi tenir avant sa consultation. Les heures évoquées sur l’écran séparent deux apparitions filmées.',
  )
  const double = note(
    '405.1',
    'Traduction · ch. 405 et T. 38 · 89',
    'Si le double reconnaît Hisoka pendant la réponse du spectateur et termine sa réaction avant la consultation de Hinrigh, les dernières secondes du commentaire peuvent couvrir cette réaction. On ne soustrait cinq secondes entières que si la réaction commence à la décision.',
  )
  const limit = player.model.hi
  part(player, 'Deux demandes, question, explication et décision, environ 98 mots', ...speech(98))
  time(
    player,
    'J12 · première demande si la décision est prononcée avant la caméra',
    player.model.lo,
    limit - speech(98)[0],
  )
  time(
    double,
    'J12 · regard à la décision, suivi de cinq secondes avant la caméra',
    player.model.lo + speech(97)[0],
    limit - 5,
  )
  part(
    double,
    'Décalage maximal entre les deux hypothèses de regard pour 84 mots',
    0,
    speech(84)[1],
  )
  const maze = note(
    '406.0',
    'Traduction · ch. 405–406 et T. 38 · 155–159',
    'Hinrigh avale l’huître avant l’explication de la portée. À l’autre extrémité du trajet, la décision de Nobunaga ne met pas fin à la discussion. Il explique encore le piège et les deux autres lui répondent. La coupe vers Hinrigh et Zakuro ne constitue pas un signal commun.',
  )
  const office = get('405.3').model
  const talk = speech(679),
    walk = speech(475)
  part(maze, 'Bureau, nouveau décompte anglais hors pensées, environ 679 mots', ...talk)
  part(maze, 'De Phinks à la dernière réponse de Feitan, environ 475 mots', ...walk)
  part(
    maze,
    'Dont la prise de congé et les précisions sur le piège, environ 125 mots',
    ...speech(125),
  )
  time(
    maze,
    'J12 · fin des échanges si la marche vers le dédale dure 1 à 10 min et si le groupe parle ensuite sans pause',
    office.lo + talk[0] + 60 + walk[0],
    office.hi + talk[1] + 600 + walk[1],
  )
  const gun = note(
    '394.2',
    'T. 38 · 82–84 et 88',
    'Le souvenir apparaît pendant une réflexion sur la réaction du prince. Le plan du trou puis les échanges sur Theta appartiennent à bord. Le passage à la page de fin ne mesure pas un temps de maintien de l’arme.',
  )
  part(gun, 'Temps du récit à bord à additionner au geste passé', 0, 0)
  const tape = note(
    '395.1',
    'T. 38 · 102–105',
    'Le religieux parle ensuite de Kuroro à un autre adulte. Kuroro a déjà rejoint Paku. Le passage sur la ville et cet échange entre adultes peuvent recouvrir la traversée. On isole le chemin des enfants à partir du couloir.',
  )
  part(
    tape,
    'Couloir → fin du relevé devant le lecteur, hors commentaire des adultes',
    ...span(tape, 14),
  )
  const show = note(
    '396.0',
    'T. 38 · 120–124',
    'Après les applaudissements, Sarasa imite Uvo. Uvo questionne Kuroro sur la cassette et propose de jouer les monstres. Les huit épisodes déjà repérés ne sont pas huit projections à additionner avant cette demande.',
  )
  part(
    show,
    'Question sur les épisodes, réponse et candidature d’Uvo, environ 35 mots',
    ...speech(35),
  )
  const bag = note(
    '397.0',
    'T. 38 · 134–137',
    'Après la découverte du message, Kuroro et Uvo échangent avant que la corde soit coupée. La réception du sac précède son ouverture. La descente et la lecture du message restent distinctes de la durée de la battue.',
  )
  part(
    bag,
    'Échange autour de la feuille avant la coupure de la corde, environ 50 mots, hors silences',
    ...speech(50),
  )
  const group = note(
    '397.1',
    'T. 38 · 144–145',
    'Le groupe rejoint Uvo et Kuroro. Kuroro précise son âge futur puis répète son échéance de trois ans. Les deux mentions désignent la même période. On peut isoler les mots qui relient la promesse au projet sans dater la réunion.',
  )
  part(
    group,
    'De la promesse de sacrifier leur vie à l’annonce des meurtres, environ 20 mots',
    ...speech(20),
  )
  assert(batch.every((r) => r.review13))
}
