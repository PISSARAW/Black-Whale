import assert from 'node:assert/strict'
import { attachReadings } from './timing-readings.mjs'
function mmss(seconds) {
  return Math.floor(seconds / 60) + ' min ' + String(seconds % 60).padStart(2, '0') + ' s'
}
function setReturnClock(rows) {
  // Relative clock. Each boundary must leave enough time to finish the return.
  const path = []
  for (const id of ['398.2', '399.0', '399.1']) {
    const t = rows.get(id).reading
    t.relative = []
    t.nBounds = []
    for (let i = id === '398.2' ? 2 : 0; i < t.lines.length; i++) {
      const [, , min, max] = t.offsets[i]
      path.push({ t, i, min, max })
    }
  }
  const fast = path.reduce((sum, p) => sum + p.min, 0),
    slow = path.reduce((sum, p) => sum + p.max, 0)
  const lower = Math.max(fast, 480),
    upper = Math.min(slow, 720)
  assert(lower <= upper)
  let prefixMin = 0,
    prefixMax = 0
  const note =
    'Tome 38, p. 190 · N = départ de Nobunaga au seuil de la 3101. Son absence dure « une dizaine de minutes ». Je teste une marge de deux minutes dans les deux sens. Sans cette indication, les gestes et dialogues donnent ' +
    mmss(Math.floor(fast)) +
    ' à ' +
    mmss(Math.ceil(slow)) +
    '. Le scénario compatible dure ' +
    mmss(Math.floor(lower)) +
    ' à ' +
    mmss(Math.ceil(upper)) +
    '. Chaque étape laisse assez de temps pour les suivantes. N reste indépendant de l’heure de bord et du T local de chaque extrait.'
  for (const { t, i, min, max } of path) {
    const lo = Math.max(prefixMin, lower - (slow - prefixMax))
    prefixMin += min
    prefixMax += max
    const hi = Math.min(prefixMax, upper - (fast - prefixMin))
    assert(lo <= hi + 1e-6)
    t.nBounds[i] = [Math.floor(lo + 1e-6), Math.ceil(hi - 1e-6)]
    t.relative[i] =
      'N + ' + mmss(Math.max(0, Math.floor(lo + 1e-6))) + ' à ' + mmss(Math.ceil(hi - 1e-6))
    t.relativeNote = note
  }
  const reunion = rows.get('400.0').reading
  reunion.relativeNote = note
  reunion.relative = []
  reunion.relative[2] =
    'Retrouvailles · N + ' + mmss(Math.floor(lower)) + ' à ' + mmss(Math.ceil(upper))
}

function setElapsedTimes(rows) {
  // A relative clock survives a missing time of day. It covers the excerpt only.
  for (const { reading: t } of rows.values())
    if (t) {
      t.elapsed = t.offsets.map(([lo, hi, , b]) =>
        b === 0 ? 'Hors cumul' : 'T + ' + mmss(Math.floor(lo)) + ' à ' + mmss(Math.ceil(hi + b)),
      )
    }
}

export function attachTiming(rows) {
  attachReadings(rows)
  for (const id of ['373.0', '373.1']) {
    const r = rows.get(id)
    r.alternative =
      'Le catalogue place le tir devant la 1001. La continuité du mobilier de la 1002 et la sortie ultérieure de Camilla favorisent la 1002.'
    r.place = 'Tier 1 - Room 1002 · près du bureau (probable)'
  }
  // No inferred interval is allowed to narrow the reference clock.
  function chain(anchor, steps, reverse = false) {
    const base = rows.get(anchor)
    let lo = base.lo,
      hi = base.hi
    const trace = []
    for (const [id, min, max, detail] of steps) {
      const row = rows.get(id)
      assert(row.day === base.day && min >= 0 && max >= min)
      lo += reverse ? -max : min
      hi += reverse ? -min : max
      lo = Math.max(lo, row.lo)
      hi = Math.min(hi, row.hi)
      assert(lo <= hi, id)
      trace.push(detail + ' · ' + min + '–' + max + ' s')
      row.model = { anchor, reverse, steps: [...trace], lo, hi }
    }
  }
  // The two-hour caption follows the theft. Link both views of the radio call.
  const balance = rows.get('361.0')
  balance.why =
    'Tome 35, ch. 361. Deux heures depuis le départ au moment du bilan, après le vol du pouvoir. 14 h est le repère du bilan. La simulation remonte au vol.'
  balance.basis = 'Avant le bilan de 14 h'
  const theft = balance.reading
  balance.model = {
    anchor: 'bilan du ch. 361 à 14 h',
    lo: balance.hi - theft.max,
    hi: balance.hi - theft.min,
    steps: [
      'Bilan supposé à 14 h pile, attente des soldats estimée entre 5 s et 3 min. Toute ellipse supplémentaire avance le vol.',
    ],
  }
  function previous(id, end, extra = 0) {
    const row = rows.get(id),
      t = row.reading
    row.model = {
      anchor: end,
      reverse: true,
      lo: rows.get(end).model.lo - t.max - extra,
      hi: rows.get(end).model.hi - t.min,
      steps: [
        'Relevé de ' +
          id +
          ' · ' +
          t.total +
          (extra ? ' et jusqu’à ' + extra + ' s de transition hors champ.' : ''),
      ],
    }
  }
  previous('360.1', '361.0')
  previous('360.0', '360.1', 90)
  previous('359.4', '360.0')
  const salon = rows.get('360.0'),
    corridor = rows.get('362.3')
  const i = salon.reading.lines.findIndex((x) => x.includes('appel radio de Kurapika'))
  assert(i >= 0)
  function backfill(id, lo, hi) {
    const t = rows.get(id).reading
    t.clock = []
    for (let k = t.offsets.length - 1; k >= 0; k--) {
      const [, , a, b] = t.offsets[k]
      t.clock[k] = [Math.floor(lo - b), Math.ceil(hi)]
      lo -= b
      hi -= a
    }
  }
  backfill('361.0', balance.hi, balance.hi)
  for (const [id, end, gap] of [
    ['359.4', '360.0', 0],
    ['360.0', '360.1', 90],
    ['360.1', '361.0', 0],
  ]) {
    if (!rows.get(end).model) continue
    const m = rows.get(end).model
    backfill(id, m.lo - gap, m.hi)
  }
  const [introLo, introHi] = corridor.reading.offsets[4]
  const [radioLo, radioHi] = salon.reading.clock[i]
  corridor.why =
    'Tome 35, ch. 362. Début de la conversation avant la réception de l’alerte diffusée au ch. 360 depuis la 1014. Seule la partie avant l’alerte est placée avant 14 h.'
  corridor.model = {
    lo: Math.floor(radioLo - introHi),
    hi: Math.ceil(radioHi - introLo),
    anchor: '360.0 · émission radio en 1014',
    steps: [
      'Retransmission immédiate supposée. Retrait de ' +
        Math.floor(introLo) +
        '–' +
        Math.ceil(introHi) +
        ' s de discussion avant réception. La suite peut se dérouler en parallèle du salon.',
    ],
  }
  rows.get('363.3').title = 'Benjamin donne ses ordres en 1001. Vincent se présente à la 1014.'
  rows.get('363.3').place = 'Tier 1 - Room 1001 → interphone de la 1014'
  rows.get('363.4').title =
    'Kurapika découvre Sandra blessée au seuil de la 1014. Le coup de Vincent est hors champ.'
  rows.get('365.1').title = 'Maor propose une trêve à Kurapika au nom de Tubeppa.'
  rows.get('368.1').title =
    'Oito voit l’agression de Momoze en 1012 depuis la 1014. L’heure de la mort reste inconnue.'
  // The actual possession is not timed. Allow the entire opening sequence.
  const opening = rows.get('369.5').reading
  chain('369.3', [
    [
      '369.4',
      opening.min,
      opening.max + 59,
      'Conversations, activation et regroupement, marge de 59 s pour 9 h',
    ],
    elapsed('369.4', '369.6'),
    elapsed('369.6', '370.0'),
    elapsed('370.0', '370.1'),
    elapsed('370.1', '370.2'),
  ])
  rows.get('369.5').model = {
    lo: 9 * 3600,
    hi: rows.get('369.4').model.hi,
    anchor: '369.3',
    steps: ['Fenêtre de l’activation initiale. La possession exacte reste incertaine.'],
  }
  function elapsed(id, target, extra = 0) {
    const t = rows.get(id).reading
    return [
      target,
      t.min,
      t.max + extra,
      'Durée estimée du relevé ' + id + (extra ? ' et marge de 59 s pour le cadran' : ''),
    ]
  }
  // The cutaway dates the panorama, not the beginning of the audience.
  chain(
    '366.10',
    [
      [
        '365.2',
        45,
        600,
        'Si la rencontre est en cours à 16 h. Accueil et présentation du Nen avant le plan de la 1003. Marge pour les coupes.',
      ],
      [
        '365.1',
        840,
        960,
        'Convocation à quinze minutes (p. 94), ponctualité supposée à une minute près. Début de la conversation avec Maor juste après cette consigne.',
      ],
      elapsed('365.0', '365.0'),
      elapsed('364.1', '364.1'),
      elapsed('364.0', '364.0'),
      elapsed('363.4', '363.4'),
      elapsed('363.3', '363.3'),
      [
        '363.2',
        rows.get('363.2').reading.min,
        rows.get('363.2').reading.max + 900,
        'Deux attentes non mesurées, arrivée du commandant puis rassemblement des soldats, jusqu’à quinze minutes cumulées par hypothèse',
      ],
    ],
    true,
  )
  for (const [id, end] of [
    ['363.3', '363.4'],
    ['363.4', '364.0'],
    ['364.0', '364.1'],
    ['364.1', '365.0'],
    ['365.0', '365.1'],
  ]) {
    const m = rows.get(end).model
    if (m) backfill(id, m.lo, m.hi)
  }
  for (const id of ['368.0', '368.1']) {
    rows.get(id).model = {
      lo: 20 * 3600 + 15 * 60,
      hi: 21 * 3600,
      anchor: 't. 35, p. 149 et 172–173',
      steps: [
        'Vers 6 h moins douze heures d’Emperor Time donne une activation vers 18 h la veille.',
        'Presque trois heures au moment du repérage. Hypothèse de 2 h 30 à 3 h, avec 15 min de marge sur le début et plafond au malaise estimé à 21 h.',
        'Même instant d’observation en 1014 et d’agression en 1012. Heure clinique du décès inconnue.',
      ],
    }
  }
  const shift = rows.get('372.0'),
    death = rows.get('372.1')
  const start = 10 * 3600 + 60
  shift.model = {
    lo: start + shift.reading.min,
    hi: start + 59 + shift.reading.max,
    anchor: 't. 36, p. 31',
    steps: [
      'Cadran vers 10 h 01, marge de 59 s. Fin des aveux après projection et déplacement du double.',
    ],
  }
  death.model = {
    lo: shift.model.lo + death.reading.min,
    hi: shift.model.hi + death.reading.max,
    anchor: '372.0',
    steps: ['Fin de l’aveu puis prise de Hanzo, sans interruption.'],
  }
  chain('374.2', [elapsed('374.3', '374.3', 59)])
  chain(
    '376.0',
    [elapsed('376.3', '376.3'), elapsed('376.2', '376.2'), elapsed('376.1', '376.1')],
    true,
  )
  chain('376.4', [
    [
      '376.5',
      0,
      69,
      'Début des consignes si la découverte suit immédiatement l’attaque de dix secondes dans la minute affichée',
    ],
    elapsed('376.5', '376.6'),
  ])
  setReturnClock(rows)
  chain(
    '380.12',
    [
      [
        '380.1',
        0,
        600,
        'Si la visite du bureau montrée juste avant la coupe a commencé dans les dix minutes précédentes. Marge de montage supposée.',
      ],
      [
        '379.0',
        rows.get('379.0').reading.min + 15,
        rows.get('379.0').reading.max + 600,
        'Relevé de la fuite, puis 15 s à 10 min supposées pour les échanges et le trajet jusqu’au bureau',
      ],
      elapsed('378.1', '378.1'),
    ],
    true,
  )
  chain('380.2', [
    [
      '380.14',
      0,
      900,
      'Si le contrôle a lieu dans le quart d’heure suivant le panorama où les deux frères occupent déjà le pont. Aucun délai indiqué.',
    ],
    elapsed('380.14', '380.13'),
  ])
  for (const id of ['380.14', '380.13']) {
    const row = rows.get(id),
      m = row.model
    row.reading.clock = row.reading.offsets.map(([lo, hi, , b]) => [
      m.lo + Math.floor(lo),
      m.hi + Math.ceil(hi + b),
    ])
  }
  const call = 13 * 3600 + 44 * 60
  const police = rows.get('381.0'),
    watch = rows.get('381.1')
  police.model = {
    anchor: 'appel en 1010 à 13 h 44',
    lo: call - police.reading.max - 600,
    hi: call + 59 - police.reading.min,
    steps: [
      'Jusqu’à dix minutes supposées pour préparer la communication après les questions au commissariat, plus la minute affichée.',
    ],
  }
  const [toWatchMin, toWatchMax] = watch.reading.offsets[5]
  watch.model = {
    anchor: 'appel en 1010 à 13 h 44',
    lo: call + Math.floor(toWatchMin) + 120,
    hi: call + 59 + Math.ceil(toWatchMax) + 1800,
    steps: [
      'Échanges avant la consigne de Kaiser et délai hypothétique de 2 à 30 min pour transfert et prise en charge. La durée de 72 h commence à l’annonce, pas à l’appel.',
      'Si le scénario est continu, même créneau le dimanche J8 pour la fin de la surveillance.',
    ],
  }
  rows.get('386.2').title =
    'Halkenburg examine le corps de Sumidori et propose de tester le transfert vers Shikaku.'
  rows.get('386.3').title =
    'Le corps de Shikaku apparaît à l’interphone puis se suicide devant la 1007.'
  rows.get('386.5').place = 'Tier 1 - salon de la 1007 → rapport en 1001'
  rows.get('386.4').links = [
    'La dernière ligne du relevé 386.4 correspond à la première de 386.3. Le délai de marche depuis la 1009 est inconnu.',
  ]
  const shot = rows.get('382.0')
  shot.place = 'Tier 1 - contrôle d’accès → salon du roi'
  shot.title = 'Halkenburg franchit le contrôle puis tire sur Nasubi.'
  rows.get('382.2').title = 'Shikaku fait face à la garde de Halkenburg après l’audience.'
  rows.get('382.3').place = 'Tier 1 - secteur de la 1009 · seuil ou couloir, salon non confirmé'
  const training = rows.get('386.7')
  training.title = 'Tserriednich demande à Salkov de chronométrer son Zetsu.'
  training.people = ['salkov', 'prince-tserriednich']
  training.place = 'Tier 1 · suite 1004, salle d’entraînement'
  rows.get('382.6').people = ['kurapika']
  rows.get('382.6').title = 'En 1014, Kurapika reconnaît une deuxième manifestation d’aura.'
  const solo = rows.get('383.0'),
    run = rows.get('383.1')
  solo.model = {
    lo: solo.lo,
    hi: solo.lo,
    anchor: 'fin proposée moins 180 s',
    steps: ['Début supposé du solo si la fin est bien à 21 h 03 min 37 s.'],
  }
  run.model = {
    lo: solo.lo + 1,
    hi: solo.lo + 15,
    anchor: '383.0',
    steps: ['Départ de Keeney et des sœurs après la première note, réaction supposée de 1 à 15 s.'],
  }
  function follow(id, prior) {
    const row = rows.get(id),
      previous = rows.get(prior)
    row.model = {
      anchor: prior,
      lo: previous.model.lo + previous.reading.min,
      hi: Math.min(row.hi, previous.model.hi + previous.reading.max),
      steps: ['Enchaînement direct après ' + prior + ' · ' + previous.reading.total],
    }
  }
  follow('383.2', '383.1')
  follow('383.3', '383.2')
  follow('383.4', '383.3')
  follow('383.6', '383.4')
  rows.get('383.5').model = {
    lo: rows.get('383.4').model.lo,
    hi: rows.get('383.6').model.hi,
    anchor: '383.4 → 383.6',
    steps: [
      'Après la poussée et au plus tard lors de l’apparition du double si la transition est continue. Aucun temps de noyade présumé.',
    ],
  }
  const entry = rows.get('385.2')
  entry.model = {
    anchor: 'fin du solo + réaction des gardes',
    lo: solo.hi,
    hi: solo.hi + 30,
    steps: [
      'Le paysage s’efface puis les gardes interviennent. Hypothèse de 0 à 30 s après le retour à la réalité.',
    ],
  }
  follow('385.3', '385.2')
  rows
    .get('385.3')
    .model.steps.push('Heure de la prise en charge seulement. Le délai jusqu’au réveil manque.')
  for (const id of ['384.0', '385.0', '388.3', '389.1']) {
    const row = rows.get(id)
    row.reading.clock = row.reading.offsets.map(([lo, hi, , b]) => [
      row.lo + Math.floor(lo),
      row.hi + 59 + Math.ceil(hi + b),
    ])
  }
  chain('389.1', [elapsed('389.1', '389.2', 59)])
  rows
    .get('389.2')
    .model.steps.push(
      'Si la coupe vers les enquêteurs est immédiate. Leur trajet antérieur reste inconnu.',
    )
  const snakes = rows.get('370.1')
  const afterShot = rows.get('385.3').model
  rows.get('386.0').model = {
    lo: afterShot.lo + 5,
    hi: 21 * 3600 + 18 * 60 + 180,
    anchor: '385.3 et réveil avant 21 h 18 selon Hunterpedia',
    steps: [
      'Transport de cinq secondes au minimum. Si le dialogue reprend dans les trois minutes suivant le réveil.',
    ],
  }
  chain('411.4', [
    [
      '412.0',
      15,
      600,
      'Ouverture du cours, échanges et annonce du report si la séquence est continue',
    ],
  ])

  function setExcerptClocks() {
    for (const id of ['376.1', '376.2', '376.3']) {
      const end = rows.get('376.' + (Number(id.at(-1)) + 1))
      const m = id === '376.3' ? rows.get('376.0') : end.model
      backfill(id, m.lo, m.hi)
    }
    for (const id of [
      '365.1',
      '369.4',
      '369.6',
      '370.0',
      '370.1',
      '370.2',
      '376.5',
      '376.6',
      '383.0',
      '383.1',
      '383.2',
      '383.3',
      '383.4',
      '383.6',
      '385.2',
      '389.2',
    ]) {
      const { reading: t, model: m } = rows.get(id)
      t.clock = t.offsets.map(([lo, hi, , b]) => [Math.floor(m.lo + lo), Math.ceil(m.hi + hi + b)])
    }
    for (const row of [snakes, solo])
      row.reading.clock = row.reading.lines.map(() => [
        row.model.lo,
        row.model.hi + row.reading.max,
      ])
    const theta = corridor.reading
    theta.clock = theta.offsets.map(([lo, hi, , b], k) =>
      k < 4
        ? [Math.floor(radioLo - introHi + lo), Math.ceil(radioHi - introLo + hi + b)]
        : [Math.floor(radioLo + lo - introLo), Math.ceil(radioHi + hi - introHi + b)],
    )
    theta.clock[4] = salon.reading.clock[i]
  }

  setExcerptClocks()
  setElapsedTimes(rows)
}
