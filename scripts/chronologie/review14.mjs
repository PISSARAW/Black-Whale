import assert from 'node:assert/strict'

export function review14(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.cuts && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 14)
  function note(id, source, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.review14, id)
    r.review14 = { source, text, previous: [m.lo, m.hi], parts: [], times: [] }
    return r
  }
  const part = (r, label, [a, b]) => r.review14.parts.push([label, Math.floor(a), Math.ceil(b)])
  const time = (r, label, [a, b]) => r.review14.times.push([label, a, b])
  const span = (r, i = 0, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  const speech = (n) => [Math.floor(n / 3), Math.ceil(n / 2)]
  const shot = note(
    '373.0',
    'T. 36 · 49–51',
    'L’enregistrement annoncé par Musse contient sa sommation, la provocation et le dernier avertissement. Ses calculs sur le Zetsu restent intérieurs. Si une bande horodatée apparaît, la fin de la sommation sera un meilleur repère que le début du chapitre.',
  )
  part(shot, 'Fin du dernier avertissement → départ de la salve', span(shot, 10, 14))
  const cat = note(
    '373.1',
    'T. 36 · 51–55',
    'Les gardes réagissent aux impacts. Musse doit encore se pencher, puis le chat le saisit. On remonte du réveil des yeux de Camilla au bruit entendu en gardant la chute et sans additionner la course des témoins.',
  )
  const sum = (...ranges) => [0, 1].map((i) => ranges.reduce((n, x) => n + x[i], 0))
  const fall = span(shot, 17)
  part(cat, 'Réaction des gardes → yeux rouverts', sum(fall, span(cat, 0, 16)))
  const queen = note(
    '373.2',
    'T. 36 · 56–63',
    'La reine est sollicitée avant la marche vers la 1001. La voix de Camilla donne deux repères de part et d’autre du couloir. On isole le délai entre la réaction aux tirs et la réponse de la reine, puis celui de la prise du bras en neutralisant la marche inconnue.',
  )
  part(
    queen,
    'Réaction à la salve de Musse → fin de l’ordre de la reine',
    sum(fall, span(cat), span(queen, 0, 7)),
  )
  part(
    queen,
    'Même origine → bras saisi, ajouter seulement le trajet 1002–1001',
    sum(fall, span(cat), span(queen, 0, 8), span(queen, 9, 34)),
  )
  const gang = note(
    '378.0',
    'T. 36 · 154–163, 167 et Hunterpedia, J4',
    'Nobunaga propose le hangar avant le niveau 4. Si Morena commence seulement après la séparation et que Luini attend les adieux, ses vingt victimes supposées au niveau 3 doivent tenir dans le temps de marche de la Brigade, avant son intervention au hangar. Les consignes à Cashew et les trajets réduisent encore ce budget. Ce test ne prouve pas l’ordre des scènes.',
  )
  const travel = get('377.1').branch.parts[0][2]
  for (const duration of [gang.reading.min, gang.reading.max]) {
    const budget = travel - duration
    part(
      gang,
      'Temps moyen maximal par victime pour une file de ' +
        duration +
        ' s, tout autre délai ignoré',
      [0, Math.floor(budget / 20)],
    )
    part(
      gang,
      'Temps restant pour les déplacements et consignes si 30 s par victime, file de ' +
        duration +
        ' s',
      [0, budget - 20 * 30],
    )
  }
  const death = note(
    '404.2',
    'Traduction · ch. 404, 413 et 417',
    'La prise du somnifère précède la mort. La prédiction porte sur les dix heures suivantes. En supposant une perte de contrôle entre la dernière action et la découverte du corps, une heure de décès candidate impose une durée de contrôle précise. Les symptômes de Benjamin concernent une autre victime.',
  )
  const [, low, high] = death.branch.times[0]
  for (const h of [3.5, 4, 4.5])
    part(death, 'Contrôle requis pour un décès à ' + (h === 4 ? '4 h' : Math.floor(h) + ' h 30'), [
      low + (10 - h) * 3600,
      high + (10 - h) * 3600,
    ])
  const play = note(
    '405.0',
    'Traduction · ch. 405, T. 38 · 89 et 154–157',
    'Pour tester une même donne, on impose la décision de Hisoka avant la lecture de la caméra par Hinrigh. Le dernier début possible recule du minimum de parole. Le début du cours ne sert de limite que dans l’ordre proposé par Hunterpedia.',
  )
  const look = note(
    '405.1',
    'Traduction · ch. 405, T. 38 · 89',
    'Le double reconnaît le joueur pendant le commentaire dans cette variante. Les deux demandes et la question du spectateur précèdent alors le regard. La réaction de Bonolenov peut chevaucher la fin du commentaire. Aucun trajet du cinéma au casino ne sépare les deux vues.',
  )
  const maze = note(
    '406.0',
    'T. 38 · 189–191 et traduction · ch. 405–406',
    'Le premier changement de niveau sert à tester la réception. La graduation indique la distance au signal, pas le trajet jusqu’au bureau. Au départ du bureau les laissez-passer sont déjà remis. La remise du sabre intervient dans le dédale et ne doit pas retarder la première remarque de Phinks.',
  )
  part(play, 'Demandes et commentaire, environ 96 mots', speech(96))
  part(look, 'Première demande → début de la réponse, environ 12 mots', speech(12))
  part(maze, 'Du bureau au premier mot de Phinks, 660 mots et marche de 1 à 10 min', [
    220 + 60,
    330 + 600,
  ])
  function applyInspectionMargins() {
    // Keep the 11:45 inspection hypothesis. Shift the same transmitter clock
    // for all three events, never the independent 09:00 course boundary.
    const [short, long] = get('398.1').recheck.reversion
    const noon = get('406.2').lo
    const baseLo = noon - 900 - long - 900,
      baseHi = noon - 1 - short + 900
    for (const r of [play, look, maze]) {
      const lower = r === maze ? null : get('411.4').lo + (r === look ? 4 : 0)
      const deltaLo = lower === null ? r.model.lo - baseLo : null
      const deltaHi = r.model.hi - baseHi - (r === play ? 32 : 0)
      r.review14.rewind = { lower, deltaLo, deltaHi }
      for (const m of [0, 5, 15, 30]) {
        const l = lower ?? noon - 900 - long - m * 60 + deltaLo,
          h = noon - 1 - short + m * 60 + deltaHi
        time(r, 'J12 · inspection à partir de 11 h 45, transformation de 2 h ± ' + m + ' min', [
          l,
          h,
        ])
      }
    }
  }

  applyInspectionMargins()
  const judge = note(
    '412.2',
    'Traduction · ch. 412, p. 16 et suivantes',
    'Après le cartouche de 10 h en 1014, Kurapika envisage de questionner Beyond. La scène suivante commence par le salut de Beyond au juge. Aucun messager ne quitte la 1014. Le lien peut être purement thématique, notamment si Cleapatro a profité du report au J11.',
  )
  const ten = 10 * 3600
  const thought = Math.ceil(380 / 2)
  part(judge, 'Réflexion de Kurapika, simultanée ou jusqu’à environ 380 mots à 2 mots/s', [
    0,
    thought,
  ])
  for (const pause of [0, 15, 60])
    time(judge, 'J12 · premier salut si ellipse de 0 à ' + pause + ' min', [
      ten,
      ten + 59 + thought + pause * 60,
    ])
  const [, lo, hi] = judge.review14.times[0]
  judge.model = {
    lo,
    hi,
    anchor: 'J12 · coupe immédiate de la 1014 à la cellule de Beyond',
    steps: [
      'Hypothèse faible. La minute de 10 h est celle du cours. On autorise 0 à 190 s pour les pensées de Kurapika, sans déplacement entre les scènes. Exemple à 10 h si les pensées accompagnent la reprise. Une ellipse ou un retour au J11 annule ce raccord.',
    ],
  }
  Object.assign(judge.audit, { kind: 'scenario', example: ten })
  time(judge, 'J12 · présentation du dossier après environ 358 mots, sans attente', [
    lo + 119,
    hi + 179,
  ])
  time(judge, 'J12 · début de lecture après environ 506 mots au total', [lo + 168, hi + 253])
  const gun = note(
    '394.2',
    'T. 38 · 82–83 et 88',
    'Le prince tient son arme vers le sol au-dessus du soldat déjà tombé. Le dessin repris en fin de chapitre ne montre ni recul ni appel des secours. La scène visible peut être un seul instant après le tir supposé.',
  )
  part(gun, 'Temps minimal entre les deux représentations du soldat', [0, 0])
  const tape = note(
    '395.1',
    'T. 38 · 99–105',
    'La moto intervient après la bagarre. La cassette numérotée est montrée avant le plan de la ville. Le passage par le portail et la conversation du religieux suivent une coupe. On peut isoler les gestes menant à la seconde cassette sans y inclure le trajet vers le lecteur.',
  )
  part(tape, 'Début de la fuite → seconde cassette montrée', span(tape, 5, 11))
  const show = note(
    '396.0',
    'T. 38 · 113–117',
    'Après la panne, les enfants devant la scène réclament la suite avant que Kuroro prenne la parole au micro. Les cris peuvent accompagner sa mise en place. Les trois chiffres scandés marquent la reprise. Ils ne mesurent pas la panne.',
  )
  part(show, 'Après le compte à rebours, jusqu’à la fin du relevé initial', span(show, 1))
  const search = note(
    '397.0',
    'T. 38 · 129–133',
    'Le quart d’heure est annoncé avant le départ vers la nourrice. Celle-ci remonte à la veille. Le retour à la salle et le report précèdent la moto. Si les volontaires partent avant l’heure prévue, on peut plafonner le détour, sans dater la battue.',
  )
  const departure = sum(span(search, 0, 2), speech(90))
  part(
    search,
    'Concertation, départ et consignes recensées, hors trajet chez la nourrice',
    departure,
  )
  part(
    search,
    'Plafond du détour et des interventions omises si départ avant la séance et 90 mots après le repère',
    [0, 900 - speech(90)[0]],
  )
  const grave = note(
    '397.1',
    'T. 38 · 139–143',
    'La pluie dans la forêt cède la place à un ciel dégagé avant le cercueil. Machi poursuit la spécialiste après la remise des cassettes. Uvo et Kuroro sont ensuite dehors. Le projet sur trois ans précède la réponse du groupe et ne date pas la cérémonie.',
  )
  part(
    grave,
    'Cassettes puis échange de Machi, hors marche et préparation du corps',
    sum(speech(15), span(grave, 2, 4)),
  )
  assert(batch.every((r) => r.review14))
}
