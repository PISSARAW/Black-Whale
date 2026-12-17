import assert from 'node:assert/strict'

export function routes(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.overlap && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 26)
  const note = (id, text, ...refs) => {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.routeCheck, id)
    for (const ref of refs) {
      const url = 'https://hunterxhunter.fandom.com/wiki/' + ref
      if (!r.recheck.sources.includes(url)) r.recheck.sources.push(url)
    }
    r.routeCheck = { text, previous: [m.lo, m.hi], parts: [], times: [] }
    return r
  }
  const part = (r, label, a, b) => r.routeCheck.parts.push([label, Math.floor(a), Math.ceil(b)])
  const time = (r, label, a, b) => r.routeCheck.times.push([label, a, b])
  const span = (r, i = 0, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  // Earliest start and latest finish are independent constraints. Reserve the
  // minimum duration of the remaining panels at the right boundary.
  function fit(r, start, end, example, anchor, steps) {
    const hi = end - r.reading.min
    assert(r.lo <= start && start <= example && example <= hi && end <= r.hi, r.id)
    r.model = { lo: start, hi, anchor, steps }
    Object.assign(r.audit, { kind: 'scenario', example })
    r.reading.clock = r.reading.offsets.map((_, i) => [
      start + Math.floor(span(r, 0, i)[0]),
      end - Math.floor(span(r, i + 1)[0]),
    ])
  }
  const shot = note(
    '373.0',
    'Le premier signal partagé est la salve en 1002. Un témoignage daté de la réaction des gardes permettrait de remonter à l’arrivée de Camilla. Les impacts sont compris dans ce délai.',
  )
  part(shot, 'Du début en 1002 à la réaction à distance', ...span(shot, 0, 17))
  const cat = note(
    '373.1',
    'Le chat apparaît après la vérification de Musse. Si les gardes commencent à courir au bruit des coups, la vérification et le transfert ont lieu pendant leur approche. Il ne faut pas ajouter une seconde course.',
  )
  const run = span(shot, 18)
  part(
    cat,
    'De l’alerte au retour des gardes, sans pause après la résurrection',
    run[0] + cat.reading.min,
    run[1] + cat.reading.max,
  )
  const door = note(
    '373.2',
    'Le déplacement vers la 1001 domine l’incertitude. On peut le remplacer par une durée mesurée si le plan du couloir devient disponible. Le reste comprend les ordres et les deux salves de Camilla.',
  )
  const approach = span(door, 0, 8),
    rest = span(door, 9, 35)
  part(
    door,
    'Du retour des gardes à l’immobilisation, hors marche entre suites',
    approach[0] + rest[0],
    approach[1] + rest[1],
  )
  const morning = note(
    '375.0',
    'Yuhirai est identifié parmi les gardes en 1009 puis parmi les élèves en 1014 après la mort de Myuhan à 10 h 05. On teste son arrivée dès le début du cours, comme la veille. Le lien avec Tyson dépend de la succession des plans, sans trajet de Tyson vers la 1009.',
    'Yuhirai',
    'Shedule',
    'Timeline',
  )
  const lesson = get('375.1').hi
  const silence = [lesson - 900 - 60, lesson - 60 - 60]
  time(morning, 'Début du silence en 1009 si départ direct pour le cours', ...silence)
  fit(
    morning,
    silence[0] - morning.reading.max - 60,
    silence[1],
    lesson - 600,
    'J3 · Yuhirai de la 1009 à la 1014 pour 9 h',
    [
      'Après le salut, prévoir 0 à 60 s pour la transition et la consigne en 1009, une minute de silence puis 1 à 15 min de trajet et d’entrée, comme pour Belerainte. Ces délais sont des hypothèses.',
      'Cette variante place le silence avant 9 h, contrairement à l’ordre de la liste Hunterpedia. Une arrivée tardive, une sortie du cours, une attente ou des plans parallèles invalident le raccord.',
    ],
  )
  const plan = note(
    '377.0',
    'Hunterpedia place la proposition au J4 après les essais de Fugetsu avant le lever du soleil. Le catalogue garde le J3. Le geste de Kacho et la réponse de Keeney restent utilisables sur les deux jours, indépendamment de la visite nocturne.',
    'Timeline',
  )
  part(plan, 'De la réponse de Keeney à la fin de l’extrait', ...span(plan, 12))
  const table = note(
    '377.1',
    'Au J4 à 10 h, Franklin est au réfectoire tandis que Nobunaga et Phinks sont chez les Cha-R. Pour la variante J4 de Hunterpedia, la découverte à l’entrepôt borne déjà la dispersion. Franklin peut rester sur place.',
    'Timeline',
  )
  const trio = note(
    '377.2',
    'Le trio est dans le passage central à 10 h au J4. Les trois autres membres vont à l’entrepôt. Ils peuvent marcher pendant le dialogue du trio. La suite de cette conversation ne retarde donc pas Nobunaga.',
    'Timeline',
  )
  const warehouse = get('378.1').model.hi
  time(
    table,
    'Variante J4, dernier début possible avant dispersion et entrepôt, trajet ignoré',
    warehouse - table.reading.min,
    warehouse - table.reading.min,
  )
  time(
    trio,
    'Variante J4, départ au plus tard 30 s après dispersion, trajet des autres ignoré',
    warehouse + 30,
    warehouse + 30,
  )
  const line = note(
    '378.0',
    'Cashew doit avoir reçu les instructions de Luini avant de tromper Mizaistom. Cette branche précède la découverte à l’entrepôt dans le calcul de la borne haute. Les victimes de Luini et la marche de Cashew demanderaient encore du temps.',
    'Timeline',
  )
  const limit = get('379.1').model.hi
  time(
    line,
    'Début au plus tard si tous attendent les adieux avant l’action de Cashew, autres délais ignorés',
    limit - line.reading.min,
    limit - line.reading.min,
  )
  // Compare two dates without importing the time of the J9 shock as an anchor.
  const phase = get('386.4').model
  for (const [id, text] of [
    [
      '382.0',
      'L’entrée au contrôle doit précéder les deux tirs et le retour. Le J6 de Hunterpedia et le J8 du catalogue restent concurrents. Le test transpose toute la plage du troisième grondement, sans fixer une minute commune.',
    ],
    [
      '382.1',
      'Le roi intercepte le tir après la discussion au contrôle. En remontant de la perception, on retire uniquement la discussion restante, le retour et la confrontation. Le premier trajet a déjà eu lieu.',
    ],
    [
      '382.2',
      'La vue du groupe pendant la communication est plus tardive que le réveil de Shikaku. On remonte du signal à la première vue du groupe avec le chevauchement radio, sans reprendre la totalité du compte rendu.',
    ],
    [
      '382.3',
      'La perception peut commencer six secondes avant la flèche ou une seconde après. La chute de Sumidori ne doit pas décaler la borne du tir.',
    ],
    [
      '382.6',
      'Le troisième grondement est localisé depuis la 1007 au J9. Placer le deuxième dans la même phase horaire est un test de sensibilité. La répétition du phénomène ne garantit aucune périodicité.',
    ],
  ]) {
    const r = note(id, text, 'Timeline')
    const [, low, high] = r.montage.parts[0]
    const [, totalLow, totalHigh] = get('382.6').montage.parts[0]
    const [, a, b] = get('382.6').overlap.parts[0]
    const [early, late] = id === '382.2' ? [a, b] : [totalLow - low, totalHigh - high]
    time(
      r,
      'Variante J6 ou J8 si même plage horaire que le J9' +
        (id === '382.2' ? ' · groupe en vue' : ''),
      phase.lo - late,
      phase.hi - early,
    )
  }
  const kaiser = note(
    '386.1',
    'Hunterpedia situe l’entretien le matin avant la troisième secousse. Si la dernière réponse sur les convocations précède aussi le plan de Sumidori, le premier salut doit laisser le temps à Melody de poser sa question. Le début de service reste inconnu.',
    'Kaiser',
    'Timeline',
  )
  const last = get('386.2').model.hi - kaiser.reading.min
  time(kaiser, 'Dernier début si les plans se suivent sans chevauchement, J9', last, last)
  const cake = note(
    '389.3',
    'La quatrième secousse à 11 h 30 déclenche l’appel à Vict. Après l’intervention de la Justice, Izunavi vient chercher Giuliano. La 1007 et la réunion de Sarahell doivent encore tenir avant Longhi si on suit cet ordre. Une relève à midi ou 13 h est alors exclue.',
    'Timeline',
    'Chapter_401',
  )
  const meeting = note(
    '389.4',
    'Hunterpedia classe la décision de Sarahell avant l’entrée de Longhi à 11 h 45 en 1014. Ce rapprochement entre deux suites repose uniquement sur cet ordre. La décision vise le prochain cours et ne requiert aucun déplacement immédiat de Sarahell.',
    'Timeline',
    'Chapter_401',
  )
  const arrest = get('389.2'),
    start = arrest.model.lo + arrest.reading.min,
    end = get('401.0').lo
  const bridge = 30,
    slack = end - start - cake.reading.min - bridge - meeting.reading.min
  const anchor = 'J10 · de la secousse de 11 h 30 à Longhi à 11 h 45'
  const steps = [
    'Hypothèse faible. Les scènes du chapitre 389 se suivent et la réunion se termine avant Longhi, selon le classement de Hunterpedia. Aucun signal direct ne relie les trois suites. Une coupe parallèle ou un classement thématique annule ces heures.',
    'Réserver au minimum 111 s pour l’appel et les ordres, 41 s pour l’intervention, puis le dialogue en 1006, au moins 30 s de paroles en 1007 et la réunion en 1002. Les déplacements et pauses doivent tenir dans le temps restant.',
  ]
  const example = start + Math.floor(slack / 3)
  fit(cake, start, end - bridge - meeting.reading.min, example, anchor, steps)
  fit(
    meeting,
    start + cake.reading.min + bridge,
    end,
    example + cake.reading.max + 60,
    anchor,
    steps,
  )
  for (const r of [cake, meeting])
    part(
      r,
      'Marge commune maximale pour les trajets, les coupes et les paroles supplémentaires',
      0,
      slack,
    )
  time(cake, 'Pétarades au seuil sous cette hypothèse', ...cake.reading.clock[8])
  time(
    meeting,
    'Dernières consignes de Sarahell sous cette hypothèse',
    ...meeting.reading.clock[13],
  )
  const past = [
    [
      '394.2',
      'Le retour à la conversation des soldats est une coupe au présent. Si on retire le recul supposé, seule la réaction du militaire peut encore être chronométrée. Aucun trajet jusqu’à C-31 ne relie les époques.',
      1,
      2,
      'Réaction isolée du militaire',
    ],
    [
      '395.1',
      'Le trajet vers l’église est élidé. Pour remonter depuis la discussion près du lecteur, on s’arrête à l’entrée du bâtiment. La poursuite dans les déchets est exclue.',
      12,
      16,
      'De l’entrée à la discussion près du lecteur',
    ],
    [
      '396.0',
      'La question au public et le doublage appartiennent à la même projection. Un spectateur qui repère le changement de voix permet de remonter au début de la réplique sans ajouter le délai de reprise.',
      2,
      6,
      'De la réplique doublée au changement de voix',
    ],
    [
      '397.0',
      'Le départ est distinct de la découverte du sac. Même si la distance parcourue reste inconnue, on peut isoler la concertation et le départ avant la recherche hors champ.',
      0,
      2,
      'Avant la recherche hors champ',
    ],
    [
      '397.1',
      'La préparation du corps sépare la découverte de la discussion avec Machi. On peut chronométrer cette dernière sans additionner les paroles ultérieures de Kuroro à Uvo.',
      2,
      4,
      'Échange de Machi avant la coupe',
    ],
  ]
  for (const [id, text, i, j, label] of past) {
    const r = note(id, text)
    part(r, label, ...span(r, i, j))
  }
  const death = note(
    '404.2',
    'L’administration du sédatif peut précéder le décès. Si le décompte commence à la prise, décaler le décès vers l’avant du délai entre prise et mort. Les six heures de Benjamin ne réduisent pas cet écart.',
    'Timeline',
  )
  for (const n of [5, 15])
    time(
      death,
      'Si prise ' + n + ' min avant la mort et durée de 10 h ± 30 min',
      death.model.lo + 60 * n,
      death.model.hi + 60 * n,
    )
  const player = note(
    '405.0',
    'La consultation de la caméra par Hinrigh fournit une limite si elle suit la décision de jeu. On retire alors au minimum les 32 secondes du dialogue des spectateurs. Le reportage ne donne pas une heure commune.',
    'Timeline',
  )
  const look = note(
    '405.1',
    'Si le double voit le joueur entre la question et la décision, il peut changer de forme pendant le reste de la donne. On ne soustrait donc pas à nouveau tout le commentaire du public.',
    'Timeline',
  )
  const camera = get('395.0').model.hi
  time(
    player,
    'Demande de carte si décision avant la caméra au J12',
    player.model.lo,
    camera - player.interval.cue.lines.at(-1)[1],
  )
  time(look, 'Regard pendant le commentaire et avant la caméra au J12', player.model.lo + 1, camera)
  const guide = note(
    '406.0',
    'La remise du sabre vient après les autorisations. Même si Phinks parle dès la sortie du bureau, les bornes du briefing et le débit des échanges laissent plus d’une heure. Une marche inconnue élargit encore cette plage.',
  )
  const office = get('405.3').model
  time(
    guide,
    'Limite théorique sans aucun délai pour rejoindre le dédale',
    office.lo + 220,
    office.hi + 330,
  )
  const judge = note(
    '412.2',
    'Si le créneau du juge doit inclure la consultation du dossier, la durée de lecture vient après les 506 mots avant la pause. La disponibilité entre les reports du procès ne précise ni cette durée ni le jour.',
  )
  for (const n of [1, 5])
    part(judge, 'Jusqu’à la reprise si lecture de ' + n + ' min', 168 + 60 * n, 253 + 60 * n)
  assert(batch.every((r) => r.routeCheck))
}
