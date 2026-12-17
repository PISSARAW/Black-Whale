import assert from 'node:assert/strict'

// Durations of consecutive panels. Round once, outwards, at each end of a path.
export function overlaps(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.montage && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 27)
  function note(id, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.overlap, id)
    const source = !r.reading
      ? 'Traduction'
      : id.startsWith('373.') || id.startsWith('38')
        ? 'Livres · relecture directe'
        : 'Livres · relevé antérieur'
    r.overlap = { source, text, previous: [m.lo, m.hi], parts: [], times: [] }
    return r.overlap
  }
  const span = (id, i = 0, j) =>
    [2, 3].map((k) =>
      get(id)
        .reading.offsets.slice(i, j)
        .reduce((s, z) => s + z[k], 0),
    )
  const sum = (...args) => [0, 1].map((k) => args.reduce((s, z) => s + z[k], 0))
  const back = ([a, b]) => [-b, -a]
  const line = (v, label, [a, b]) => v.parts.push([label, Math.floor(a), Math.ceil(b)])
  const time = (v, label, a, b) => v.times.push([label, a, b])
  const fire = note(
    '373.0',
    'Les gardes réagissent aux impacts alors que Camilla tombe encore. On peut caler les deux points de vue sur le premier tir de Musse sans attendre la fin de la chute.',
  )
  const cat = note(
    '373.1',
    'Musse vérifie le corps avant que le chat le saisisse. Le réveil de Camilla donne un repère commun à la résurrection et au retour des gardes, si ceux-ci arrivent sans ellipse.',
  )
  const attack = note(
    '373.2',
    'Le rapport au prince accompagne la progression au poste. Après la première salve de Camilla, la réaction du garde et le passage du seuil séparent encore les deux tirs. Ce délai ne dépend plus de la marche depuis la 1002.',
  )
  const impact = span('373.0', 14),
    rise = sum(impact, span('373.1', 0, 16))
  line(fire, 'Alerte des gardes après le tir', span('373.0', 14, 18))
  line(cat, 'Du tir de Musse au réveil, en continu', rise)
  const station = sum(impact, span('373.1'), span('373.2', 0, 15))
  line(attack, 'Du tir de Musse au tir au poste, si les trois extraits se suivent', station)
  line(attack, 'Du poste au tir dans le salon', span('373.2', 15, 27))
  line(
    attack,
    'Du tir de Musse à l’immobilisation, même hypothèse',
    sum(station, span('373.2', 15, 35)),
  )
  const tyson = note(
    '375.0',
    'Si le recueillement en 1009 suit immédiatement le salut en 1006, on peut remonter de sa fin au salut. Les encadrés ne sont pas lus à haute voix. Aucun personnage ne fait le trajet entre les deux suites à l’image.',
  )
  line(
    tyson,
    'Du salut à la fin de la minute de silence, sans coupe ni introduction',
    sum(span('375.0'), [60, 60]),
  )
  const concert = note(
    '377.0',
    'Melody peut déchiffrer le geste pendant que Kacho poursuit son annonce. La réponse de Keeney est un repère plus tardif. Le dîner évoqué est celui du projet et ne donne pas l’heure du signal.',
  )
  line(concert, 'Du signal à la réponse de Keeney en lecture successive', span('377.0', 5, 12))
  const table = note(
    '377.1',
    'Le départ collectif vient après la présentation de la pièce. Shizuku et Bonolenov peuvent attendre que les autres se dispersent. Leur demande fixe une limite au délai uniquement si la coupe est continue.',
  )
  const trio = note(
    '377.2',
    'Si le trio continue à marcher en discutant, la proposition de Bonolenov donne un temps écoulé depuis la pièce. Ajouter un second trajet pour la conversation compterait la marche deux fois.',
  )
  const coin = span('377.1', 15)
  line(table, 'De la pièce à la demande du duo sans attente', coin)
  line(
    trio,
    'De la pièce à la proposition de transformation sans attente',
    sum(coin, span('377.2', 0, 3)),
  )
  const virus = note(
    '378.0',
    'La vue large reprend le premier contact. Pour placer un bénéficiaire dans la file de la 302, compter seulement les personnes qui le précèdent, à raison de deux à huit secondes chacune. Le rang de Luini reste inconnu.',
  )
  for (const n of [1, 11, 22])
    line(
      virus,
      'Depuis les remerciements, fin du contact nº ' + n,
      sum(span('378.0', 0, 3), [2 * n, 8 * n]),
    )
  const gate = note(
    '382.0',
    'Le premier bruit de tir est celui du contrôle. Si un témoin entend aussi le coup destiné au roi, les répliques de Nasubi imposent un écart entre les deux. Les pensées du prince ne sont pas prononcées.',
  )
  line(gate, 'Du coup au contrôle au tir contre le roi', span('382.0', 4, 15))
  const king = note(
    '382.1',
    'Entre le projectile arrêté devant Nasubi et celui dirigé vers Halkenburg, le roi commente le premier tir. Le dilemme vient après les deux interceptions et ne peut pas les séparer.',
  )
  line(king, 'De la première interception à la seconde', span('382.1', 0, 5))
  const radio = note(
    '382.2',
    'Le groupe est déjà visible pendant les derniers ordres de Benjamin. On retient environ 47 mots depuis le constat de l’échec du prince. Si le tir attend la fin de ces ordres, la marche et la voix occupent le même intervalle. Le réveil et le rapport antérieurs sont exclus.',
  )
  const voice = [Math.floor(47 / 3), Math.ceil(47 / 2)],
    walk = span('382.2', 2)
  const concurrent = walk.map((x, i) => Math.max(x, voice[i]))
  line(radio, 'Fin du message radio seule à 2–3 mots/s', voice)
  line(radio, 'Du groupe en vue au tir, départ simultané et aucun temps mort', concurrent)
  const arrow = note(
    '382.3',
    'Si la mise en joue se déroule pendant le message, le salut du corps de Shikaku fournit un second point de comparaison après la flèche. On ne rajoute aucune durée pour le schéma du transfert.',
  )
  line(
    arrow,
    'Du groupe en vue à la fin de la réaction visible, même hypothèse radio',
    sum(concurrent, span('382.3')),
  )
  const classRoom = note(
    '382.6',
    'En 1014, Kurapika peut percevoir la formation avant le départ de la flèche ou l’impact juste après. On conserve les deux possibilités en remontant vers le couloir. Le salut du corps de Shikaku ne sert pas de signal.',
  )
  const delay = sum(concurrent, [-6, 1])
  line(classRoom, 'Du groupe en vue au signal en 1014, même hypothèse radio', delay)
  const signal = get('382.6').sync.times[0]
  time(
    radio,
    'Groupe en vue si la 1014 réagit à 9 h 47 min 56 s (essai du J9 transposé)',
    signal[1] - Math.ceil(delay[1]),
    signal[1] - Math.floor(delay[0]),
  )
  const bureau = note(
    '386.1',
    'Kaiser évoque les convocations après avoir demandé un récit à Melody. La question sur le sommeil ne dit rien du délai depuis son réveil. On peut dater la question sur les sœurs relativement à la salutation.',
  )
  line(bureau, 'Du salut à la question sur les sœurs', span('386.1', 0, 5))
  const birthday = note(
    '389.3',
    'Giuliano parle de plusieurs relectures antérieures. Seule la lecture interrompue par Izunavi précède immédiatement la relève. Les deux heures rondes sont des essais indépendants, sans valeur intermédiaire privilégiée.',
  )
  const guards = note(
    '389.4',
    'En supposant les scènes successives, la surprise en 1006 puis la conversation en 1007 précèdent la réunion en 1002. Il faut encore réserver les dernières consignes avant le rapport de 13 h 30. Si les suites sont montrées en parallèle, cette borne disparaît.',
  )
  for (const [i, [a, b]] of get('389.3').interval.bells.entries()) {
    time(birthday, 'Surprise si relève à ' + (12 + i) + ' h', a, b)
    const [, lo, hi] = get('389.4').montage.times[i]
    const [prefix] = span('389.4', 0, 12),
      [rest] = span('389.4', 12)
    time(
      guards,
      'Question sur l’accès si relève à ' + (12 + i) + ' h',
      lo + Math.floor(prefix),
      hi + get('389.4').reading.min - Math.floor(rest),
    )
  }
  const memory = note(
    '394.2',
    'Le militaire à terre appartient au souvenir. Les paroles échangées par les soldats devant la porte ne peuvent servir à mesurer sa chute. Même une réaction immédiate ne donne aucune heure à bord.',
  )
  line(memory, 'Du tir reconstitué à la fin de la réaction', span('394.2', 0, 2))
  const tape = note(
    '395.1',
    'La seconde cassette est montrée avant le changement de lieu. Le dialogue avec le religieux appartient à un autre segment. On peut chronométrer la poursuite indépendamment de la marche vers l’église.',
  )
  line(tape, 'De la fuite à la présentation de la seconde cassette', span('395.1', 5, 10))
  const show = note(
    '396.0',
    'Les réactions du public et les changements de voix se répondent pendant la projection. La reprise annoncée fournit un repère local, sans inclure la semaine de préparation ni une seconde diffusion.',
  )
  line(show, 'De la reprise au changement de voix', span('396.0', 0, 6))
  const bag = note(
    '397.0',
    'La durée de la battue reste libre. En repartant de l’arrêt des enfants devant le sac, on peut isoler le délai jusqu’à l’examen du message sans attribuer une durée au détour par la forêt.',
  )
  line(bag, 'De l’arrêt au début de la lecture intérieure', span('397.0', 4, 6))
  const tree = note(
    '397.1',
    'La conversation de Machi et le projet présenté à Uvo sont séparés par un changement de lieu. Seule la dernière discussion permet de remonter des réactions du groupe aux explications de Kuroro.',
  )
  line(tree, 'Du début du projet aux réactions du groupe', span('397.1', 5, 8))
  const tour = note(
    '402.0',
    'Kaiser a visé l’absence de Balsamilco. Benjamin est le premier destinataire montré, puis vient Luzurus. Melody recense trois refus (4, 13 et 9). Si Benjamin est le premier à accepter, zéro à trois refus peuvent avoir précédé la 1001. Aucun ordre complet n’est donné.',
  )
  const r = get('402.0'),
    [, first, last] = r.sync.times[0]
  for (let n = 0; n <= 3; n++)
    time(tour, 'Première demande si ' + n + ' refus avant la 1001', first - 600 * n, last - 60 * n)
  r.model = {
    lo: tour.times.at(-1)[1],
    hi: last,
    anchor: 'J11 · Benjamin premier destinataire acceptant la lettre',
    steps: [
      ...r.model.steps,
      'Hypothèse faible. Chaque refus antérieur avec trajet prend 1 à 10 min, sans attente supplémentaire ni seconde tentative. Une autre audience acceptée avant Benjamin ou une pause rétablit la plage précédente.',
    ],
  }
  const death = note(
    '404.2',
    'En calcul inverse, une mort à 4 h laisserait dix heures jusqu’à 14 h. On intersecte la durée supposée du contrôle avec les dernières observations, sans identifier l’heure de découverte à celle de la perte de conscience.',
  )
  for (const h of [3.5, 4, 4.5]) {
    const lo = Math.max(get('404.2').model.lo + 37800, h * 3600 + 34200),
      hi = Math.min(get('404.2').model.hi + 34200, h * 3600 + 37800)
    if (lo <= hi)
      time(
        death,
        'Perte de contrôle si décès à ' + (h === 4 ? '4 h' : Math.floor(h) + ' h 30'),
        lo,
        hi,
      )
  }
  const player = note(
    '405.0',
    'Si la première question du public marque la reconnaissance, le joueur a déjà demandé sa carte. On remonte du regard à la demande sans inclure la suite du commentaire sur les règles.',
  )
  const double = note(
    '405.1',
    'Si Bonolenov repère le joueur au moment de la décision, la réaction peut se prolonger après la fin des explications. Le souvenir de Lynch ne crée pas une nouvelle pause à la table.',
  )
  const cues = get('405.0').interval.cue.lines
  line(player, 'Première demande par rapport au regard situé à la question', back(cues[1].slice(1)))
  line(
    double,
    'De la première demande à la fin de la réaction si regard à la décision',
    sum(cues.at(-1).slice(1), [0, 5]),
  )
  const path = note(
    '406.0',
    'Tajao demande le sabre avant de signaler la trappe. En calant les deux interventions sur la première remarque de Phinks, on peut supprimer le trajet depuis le bureau. La marche se poursuit pendant le dialogue.',
  )
  const [, min, max] = get('406.0').interval.cue.lines[1]
  line(path, 'De la demande du sabre à la trappe, enveloppe pour 17 premiers mots en 5–9 s', [
    min - 9,
    max - 5,
  ])
  const judge = note(
    '412.2',
    'La présentation du dossier et la dernière réplique précèdent la lecture. Il reste environ 148 mots entre ces deux repères. Les reports du procès ne donnent ni l’heure du rendez-vous ni la durée de lecture.',
  )
  line(judge, 'Du dossier à la pause, à 2–3 mots/s', [Math.floor(148 / 3), Math.ceil(148 / 2)])
  assert(batch.every((r) => r.overlap))
}
