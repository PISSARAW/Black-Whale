import assert from 'node:assert/strict'

export function review12(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.review13 && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 12)
  function note(id, source, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.review12, id)
    r.review12 = { source, text, previous: [m.lo, m.hi], parts: [], times: [] }
    return r
  }
  const part = (r, label, [a, b]) => r.review12.parts.push([label, Math.floor(a), Math.ceil(b)])
  const time = (r, label, [a, b]) => r.review12.times.push([label, a, b])
  const span = (r, i = 0, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  const speech = (n) => [Math.floor(n / 3), Math.ceil(n / 2)]
  const sum = (...ranges) => [0, 1].map((i) => ranges.reduce((n, x) => n + x[i], 0))
  const shot = note(
    '373.0',
    'T. 36 · 33, 47–51',
    'L’horloge lors de la relève concerne Hanzo chez Marayam. En 1002, Musse est déjà installé quand la porte claque. Sa réaction et les mots de Camilla permettent de remonter du tir au début de la scène, sans réutiliser le dîner du J1.',
  )
  part(shot, 'Porte de la 1002 → début de la salve, visée comprise', span(shot, 0, 14))
  const cat = note(
    '373.1',
    'T. 36 · 52–55',
    'Après le réveil, seule la courte adresse au chat est dans une bulle ordinaire. Les remarques sur la protection et le Nen post mortem peuvent accompagner le redressement. Le calcul principal compte trois mots prononcés au lieu de vingt-cinq. La lecture lente reste indiquée pour comparaison.',
  )
  part(cat, 'Chute → fin de la séquence, pensées superposées aux gestes', [
    cat.reading.min,
    cat.reading.max,
  ])
  part(cat, 'Ancien calcul si les 25 mots sont prononcés', [14, 43])
  const attack = note(
    '373.2',
    'T. 36 · 56–63',
    'Après l’avertissement du garde, Camilla menace sa famille et il lui répond. Le dialogue sur la surveillance par la chouette se tient ensuite derrière la porte. L’ellipse du transfert en cellule interdit d’en déduire une durée de marche.',
  )
  const prior = [attack.audit.offset.lo, attack.audit.offset.hi]
  part(
    attack,
    'Ouverture de la 1002 → fin du franchissement de la 1001',
    sum(prior, span(attack, 0, 23)),
  )
  part(attack, 'Menace et réponse après l’avertissement, environ 40 mots', speech(40))
  part(
    attack,
    'Ouverture de la 1002 → fin de la réponse, sans pause',
    sum(prior, span(attack), speech(40)),
  )
  part(attack, 'Discussion sur la surveillance, environ 75 mots, transfert exclu', speech(75))
  const death = note(
    '404.2',
    'Traductions · ch. 404, 411 et 413',
    'À 13 h 45, le constat sur la flamme concerne la survie de Halkenburg dans un autre corps. L’ordre de Benjamin de gagner la 1009 suit une nouvelle attaque. Si un autre transfert explique l’inconscience, la découverte du corps ne date plus la fin du sédatif. Le dernier acte reste utilisable comme limite unilatérale si le contrôle se poursuivait jusque-là.',
  )
  const last = get('413.1'),
    call = get('411.0')
  time(death, 'J12 · si le contrôle dure au plus 10 h 30 et si la découverte ne date pas sa fin', [
    Math.max(0, last.lo - 37800),
    call.lo - 1,
  ])
  time(death, 'J12 · si le contrôle cesse à l’attaque même, durée 10 h ± 30 min', [
    last.lo - 37800,
    last.hi - 34200,
  ])
  const player = note(
    '405.0',
    'Traduction · ch. 405 et T. 38 · 89, 150–159',
    'On relie la première demande au dédale via la consultation de Hinrigh, le piège et le bureau des Cha-R. Le délai minimum utilise la même entrée de Nobunaga dans les deux sens. Les incertitudes sur la durée de l’huître se compensent dans cet écart relatif.',
  )
  const look = note(
    '405.1',
    'Traduction · ch. 405 et T. 38 · 89, 155–159',
    'Le regard de Bonolenov peut tomber pendant la réponse du spectateur. Ce test le place entre le début et la fin de cette réponse. La discussion avec Kuroro est un souvenir et les réflexions de Hisoka ne bloquent pas le changement d’apparence.',
  )
  const maze = note(
    '406.0',
    'Traductions · ch. 405–406 et T. 38 · 156–159, 189–191',
    'Le même passage de Nobunaga doit permettre la visite au repaire, son retour et le trajet vers le bureau. On conserve ici les 660 mots du calcul de référence pour comparer les bornes. Le décompte alternatif de 679 mots retarde les extrêmes de 6 et 10 secondes.',
  )
  const n = get('398.2').passage.nExample,
    office = get('405.3')
  const [short, long] = get('398.1').recheck.reversion
  const nLo = get('406.2').lo - 900 - long - 900,
    nHi = get('406.2').lo - 1 - short + 900
  const [wallLo, wallHi] = get('395.0').linkup.segment
  const camera = [wallLo - 308 - nLo, wallHi - 32 - nHi],
    brief = [office.model.lo - nLo, office.model.hi - nHi]
  const passage = [maze.model.lo - office.model.lo, maze.model.hi - office.model.hi]
  const start = get('411.4').lo
  const minimum = brief[0] + passage[0] - camera[1]
  part(player, 'Première demande → dédale, minimum si la décision précède la caméra de Hinrigh', [
    minimum + 32,
    minimum + 32,
  ])
  part(look, 'Regard → dédale, minimum si le regard précède la caméra', [minimum, minimum])
  part(maze, 'Entrée de Nobunaga → dédale, hors attentes non figurées', sum(brief, passage))
  // Serialize only the relative constraints. The same solver runs at build
  // time and in the local viewer for user-supplied minute windows.
  const network = {
    start,
    camera,
    brief,
    passage,
    before: get('395.0').connection.before,
    reversion: [short, long],
  }
  maze.review12.network = network
  const trial = linkedTimes(network, [nLo, nHi], {
    pin: 'office',
    minute: Math.floor(office.audit.example / 60) * 60,
  })
  for (const [r, id] of [
    [player, 'play'],
    [look, 'look'],
    [maze, 'maze'],
  ]) {
    time(
      r,
      'J12 · essai si la réunion commence dans la minute de 10 h 16, heure non attestée',
      trial[id],
    )
    time(
      r,
      'J12 · essai distinct si Nobunaga entre à la seconde de l’exemple en 3101',
      linkedTimes(network, [n, n], { fromTransmitter: false })[id],
    )
  }
  const gun = note(
    '394.2',
    'T. 38 · 82–83, 86–88',
    'La question sur la position des anciens camarades mène à l’image du soldat déjà à terre. Le texte autour du prince prolonge la pensée à bord. Le souhait de contacter les clans intervient au présent et ne constitue pas un ordre militaire donné au moment du tir.',
  )
  part(gun, 'Temps de parole attribuable au prince dans l’image du souvenir', [0, 0])
  const tape = note(
    '395.1',
    'T. 38 · 104–107',
    'Le dialogue devant le lecteur se poursuit après la découverte du générique. Kuroro propose le rôle de Pink à Paku, explique le doublage puis répartit les rôles. Le projet de convier les autres filles et les images de l’enregistrement sont séparés par une coupe.',
  )
  part(
    tape,
    'Proposition de Pink → accord sur les autres voix, environ 135 mots, pensées exclues',
    speech(135),
  )
  const show = note(
    '396.0',
    'T. 38 · 109–115',
    'Les biscuits sont distribués avant la mise en route. Pendant la projection, les enfants en coulisse commentent la réaction du public. L’échange ne s’ajoute pas au son de la bande. La panne suit ce commentaire, avant toute reprise au micro.',
  )
  part(
    show,
    'Annonce demandant au public de patienter et de rester assis, environ 15 mots',
    speech(15),
  )
  part(show, 'Discussion en coulisse pendant la projection, environ 75 mots', speech(75))
  const missing = note(
    '397.0',
    'T. 38 · 126–133',
    'La répétition de la veille explique pourquoi Sarasa est partie seule. Le lendemain, Kuroro annonce sa disparition, évoque les enlèvements et se reproche son départ. Le court relevé précédent ne comptait pas tout le discours. Les réponses collectives peuvent se recouvrir.',
  )
  part(missing, 'Discours jusqu’à la première offre d’aide, environ 130 mots', speech(130))
  part(missing, 'Discours puis consignes et offre de moto, environ 185 mots au total', speech(185))
  part(missing, 'Détour maximal si départ avant la séance prévue, hors autres délais', [
    0,
    900 - speech(185)[0],
  ])
  const grave = note(
    '397.1',
    'T. 38 · 140–141, 146–147',
    'Après la question sur l’aura, la spécialiste indique à Machi comment venir la voir. Le dernier bus est une possibilité future. Aucun départ du bus n’est montré. La scène de groupe après le changement d’âge ne prolonge pas leur échange.',
  )
  part(grave, 'Invitation et itinéraire en bus, environ 45 mots', speech(45))
  part(grave, 'Échange avec Machi, invitation incluse, environ 94 mots', speech(94))
  assert(batch.every((r) => r.review12))
}

// Bounds propagation for a single hypothesis, in seconds since midnight.
export function linkedTimes(net, [lo, hi], { pin, minute, fromTransmitter = true } = {}) {
  // When the user supplies only the entry instant, its uncertainty says
  // nothing about the transmitter lifetime. Keep the relative edge below.
  const [short, long] = net.reversion
  const [fast, slow] = net.before
  const windows = {
    play: [net.start, 86399],
    look: [net.start, 86399],
    camera: fromTransmitter
      ? [Math.max(0, lo + long - 7200 - slow), Math.min(86399, hi + short - 7200 - fast)]
      : [0, 86399],
    entry: [lo, hi],
    office: [0, 86399],
    maze: [0, 86399],
  }
  const edges = [
    ['play', 'look', 4, 48],
    ['play', 'camera', 32, Infinity],
    ['look', 'camera', 0, Infinity],
    ['entry', 'camera', ...net.camera],
    ['entry', 'office', ...net.brief],
    ['office', 'maze', ...net.passage],
  ]
  // Keep the solver self-contained when the viewer embeds linkedTimes.toString().
  function applyPin() {
    if (!pin) return true
    if (!Number.isInteger(minute) || !Object.hasOwn(windows, pin)) return false
    const [l, h] = windows[pin]
    windows[pin] = [Math.max(l, minute), Math.min(h, minute + 59)]
    return true
  }

  if (!applyPin()) return null

  function tighten([from, to, min, max]) {
    const a = windows[from],
      b = windows[to]
    const next = [
      Math.max(a[0], b[0] - max),
      Math.min(a[1], b[1] - min),
      Math.max(b[0], a[0] + min),
      Math.min(b[1], a[1] + max),
    ]
    if (next[0] > next[1] || next[2] > next[3]) return null
    const changed = next[0] !== a[0] || next[1] !== a[1] || next[2] !== b[0] || next[3] !== b[1]
    windows[from] = next.slice(0, 2)
    windows[to] = next.slice(2)
    return changed
  }

  for (let pass = 0; pass <= edges.length; pass++) {
    let changed = false
    for (const edge of edges) {
      const change = tighten(edge)
      if (change === null) return null
      if (change) changed = true
    }
    if (!changed) return windows
  }
  throw new Error('Contraintes temporelles non convergentes')
}
