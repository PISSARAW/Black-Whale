import { openingNotes } from './opening-notes.mjs'
import { laterNotes } from './later-notes.mjs'
import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'
import { edges43 } from './review43.mjs'

// Each key refers to the start of the existing extract, unless the action
// is explicitly named. A shared cut is not, on its own, a synchronisation.
const notes = {
  '373.0':
    'Benjamin situe la confrontation dans l’après-midi. Au chapitre 413, Benjamin indique que le massage habituel de Camilla finit à 15 h. Si elle a gardé cette routine au J2 malgré son projet, la sortie de 1002 suit 15 h. Aucune durée entre massage et sortie n’est donnée.',
  373.1:
    'Les gardes font le tour pendant la résurrection. Depuis la porte, 30 à 54 s jusqu’à la chute. Dans cette hypothèse, la transmission à Benjamin se produit pendant les 8 à 37 s suivantes, sans trajet supplémentaire.',
  373.2:
    'On date l’arrivée des gardes après le chat. Le trajet vers la 1001 et le temps de s’asseoir pour Benjamin se chevauchent. Sa mention de l’après-midi impose de réserver au moins 66 s avant 18 h.',
  404.2:
    'À 8 h la permutation a déjà eu lieu. Le dernier acte en 1009 et la découverte par les soldats encadrent la perte de contrôle seulement si elle cause l’inconscience. Avec 10 h ± 30 min, la nouvelle borne vient de 417.2. À dix heures exactement, retrancher dix heures à 13 h 45 et 14 h 16 donne 03 h 45 à 04 h 16.',
  '405.0':
    'Les 12 premiers mots du joueur et de son interlocuteur prennent 4 à 6 s. On teste une coupe courte du casino à la caméra, avec au plus une minute après la fin des 84 mots de réponse. Aucun déplacement de Hisoka ne garantit ce raccord.',
  405.1:
    'Le regard se place pendant les 42 s au plus de la réponse. Il peut donc précéder la consultation de 102 s au plus dans la variante de coupe courte. Si les deux lieux sont montés en parallèle, revenir au modèle précédent.',
  '406.0':
    'On remonte des 742 mots chez les Xi-Yu à l’émetteur, puis au départ de Nobunaga. Pour le dédale, on teste un trajet direct de 2 à 5 min jusqu’au bureau puis 1 à 5 min vers la trappe, en plus des dialogues. Sans ces plafonds, conserver la plage précédente.',
}
function chapter(n, ids, lines) {
  const values = lines.trim().split('\n')
  assert.equal(ids.length, values.length, String(n))
  ids.forEach((i, k) => {
    const id = n + '.' + i
    assert(!notes[id], id)
    notes[id] = values[k]
  })
}
openingNotes(chapter)
laterNotes(chapter)
export const baseline = (r) => r.review43 ?? r.replay ?? r.model ?? r
const split = (w) => Math.floor(w.lo / 60) !== Math.floor(w.hi / 60)
function initialWindows(rows) {
  const windows = new Map()
  for (const [id, r] of rows) {
    if (!r.day) continue
    const { lo, hi } = baseline(r)
    assert.equal(split({ lo, hi }), Boolean(notes[id]), id)
    windows.set(id, { day: r.model?.day ?? r.day, lo, hi, why: '' })
  }
  assert.equal(Object.keys(notes).length, 176)
  return windows
}

export function review176(rows) {
  const windows = initialWindows(rows),
    edges = [...edges43]
  const link = (a, b, [min, max]) => edges.push(max == null ? [a, b, min] : [a, b, min, max])
  function bound(id, lo, hi) {
    const w = windows.get(id)
    w.lo = Math.max(w.lo, lo)
    w.hi = Math.min(w.hi, hi)
    assert(w.lo <= w.hi, id)
  }
  const aux = (id, lo = 0, hi = 86399) => windows.set(id, { day: 12, lo, hi, why: '' })
  const read = (a, b, extra = 0) => {
    const t = rows.get(a).reading
    link(a, b, [t.min, t.max + extra])
  }
  // Seven wide cases. The massage is a cross-day assumption, never a
  // difference constraint between J2 and J12.
  bound('373.0', 15 * 3600, 64799)
  read('373.0', '373.1')
  read('373.1', '373.2')
  for (const [id, day] of [
    ['shot', 2],
    ['transfer', 2],
    ['revival', 2],
    ['reply', 2],
    ['attack', 2],
  ])
    windows.set(id, { day, lo: 0, hi: 86399, why: '' })
  link('373.0', 'shot', [29, 52])
  link('shot', '373.1', [0, 3])
  link('373.1', 'transfer', [2, 19])
  link('transfer', 'revival', [0])
  link('373.1', 'revival', [5, 26])
  link('revival', '373.2', [2, 11])
  link('373.0', 'reply', [105, 324])
  link('373.2', 'reply', [66, 233])
  bound('reply', 43200, 64799)
  link('reply', 'attack', [17, 27])
  bound('373.2', 43200, rows.get('373.2').second12.times[0][2])
  aux('control')
  link('413.1', 'control', [0])
  link('control', '417.2', [0])
  link('404.2', 'control', [34200, 37800])
  const net = rows.get('406.0').review12.network
  aux('entry')
  aux('oyster')
  aux('return', 42300, 43199)
  aux('announcement')
  link('405.0', '405.1', [4, 48])
  link('405.0', '395.0', [32, 108])
  link('405.1', '395.0', [0, 102])
  link('395.0', '398.0', [32, 308])
  link('395.0', 'oyster', net.before)
  link('entry', '395.0', net.camera)
  link('oyster', 'entry', [133, 206])
  link('oyster', 'return', [6300, 8100])
  link('406.1', 'return', [247])
  for (const id of ['398.0', '398.1', '398.2', '398.3', '399.0', '399.1', '400.0']) {
    const { lo, hi } = rows.get(id).audit.offset
    link('entry', id, [lo, id === '400.0' ? hi - 10 : hi])
  }
  read('398.0', '398.1')
  link('398.1', 'oyster', [57, 89])
  read('399.0', '399.1')
  link('399.1', '400.0', [60, 228])
  link('400.0', 'announcement', [122, 208])
  link('announcement', '405.4', [20, 330])
  link('announcement', '405.3', [70 + 120, 106 + 300])
  link('405.3', '406.0', [220 + 60, 330 + 300])
  link('406.2', '406.3', [0, 59])
  // Reconcile simultaneous beats using cumulative offsets, not the
  // durations of both entire extracts.
  const beat = (id, i) => {
    const t = rows.get(id).reading.offsets
    return t[i].slice(0, 2)
  }
  link('359.2', '359.3', [25, 65])
  link('359.2', '359.4', [60, 600])
  read('359.4', '360.0')
  read('360.0', '360.1', 90)
  read('360.1', '361.0')
  const radio = rows
    .get('360.0')
    .reading.lines.findIndex((x) => x.includes('appel radio de Kurapika'))
  const [a, b] = beat('360.0', radio),
    [c, d] = beat('362.3', 4)
  link('360.0', '362.3', [Math.floor(a - d), Math.ceil(b - c)])
  link('360.0', '363.0', [0])
  link('363.1', '363.2', [93, 395])
  read('363.2', '363.3', 900)
  for (const [a, b] of [
    ['363.3', '363.4'],
    ['363.4', '364.0'],
    ['364.0', '364.1'],
    ['364.1', '365.0'],
    ['365.0', '365.1'],
    ['365.2', '366.10'],
  ])
    read(a, b)
  link('365.1', '365.2', [840, 960])
  read('367.0', '367.1', 30)
  link('367.1', '368.0', [52 + 3600, 84 + 4200])
  link('368.0', '368.1', [0, 0])
  link('368.1', '368.2', [22, 900])
  link('368.1', '368.3', [22])
  link('369.3', '369.5', [29, 59])
  link('369.5', '369.4', [4, 12])
  link('369.3', '369.4', [34, 71])
  read('369.4', '369.6')
  read('369.6', '370.0')
  read('370.0', '370.1')
  read('370.1', '370.2')
  link('372.0', '372.1', [12, 22])
  link('374.2', '374.3', [11, 224])
  read('376.1', '376.2')
  read('376.2', '376.3')
  link('376.3', '376.0', [28, 52])
  link('376.4', '376.5', [10, 25])
  read('376.5', '376.6')
  read('377.1', '377.2', 30)
  link('377.2', '380.7', [60, 900])
  read('378.1', '379.0')
  link('379.0', '380.1', [99, 755])
  link('379.1', '380.0', [69])
  read('380.1', '380.12')
  read('380.14', '380.13')
  link('381.0', '381.1', [61 + 120])
  read('382.0', '382.1')
  link('382.1', '382.2', [122, 1003])
  link('382.2', '382.3', [6, 34])
  link('382.3', '382.6', [-6, 1])
  link('383.0', '383.1', [1, 15])
  read('383.1', '383.2')
  read('383.2', '383.3')
  read('383.3', '383.4')
  read('383.4', '383.6')
  link('383.4', '383.5', [0])
  link('383.5', '383.6', [0])
  for (const id of ['384.1', '384.2']) read('384.0', id, 59)
  link('387.1', '385.1', [10, 10])
  link('385.1', '383.0', [0, 3])
  link('383.0', '385.2', [180, 210])
  link('385.2', '387.2', [0, 0])
  read('385.2', '385.3')
  link('385.3', '386.0', [5])
  link('386.4', '386.3', [17, 26])
  link('386.3', '386.5', [12, 26])
  link('386.4', '386.6', [-3, 3])
  link('386.5', '389.0', [99, 1327])
  link('386.6', '388.0', [194])
  link('388.0', '388.1', [0, 120])
  link('389.1', '389.2', [111, 1072])
  link('389.2', '389.3', [41])
  link('389.3', '389.4', [158])
  read('389.5', '390.0')
  link('390.0', '390.1', [39])
  link('390.1', '390.2', [142, 829])
  link('390.2', '390.3', [78, 333])
  read('390.3', '390.4')
  link('390.4', '391.1', [48])
  read('390.5', '391.0')
  link('391.1', '392.0', [64])
  read('392.0', '392.1', 120)
  link('392.1', '405.2', [32, 58])
  link('392.1', '393.0', [49])
  link('405.2', '393.0', [10])
  link('393.0', '393.1', [101, 976])
  link('392.2', '393.2', [81, 139])
  link('393.2', '393.3', [30])
  link('393.1', '393.3', [171, 480])
  link('393.3', '394.0', [175, 314])
  link('394.0', '394.1', [2, 10])
  link('400.1', '400.2', [288])
  link('400.1', '400.3', [400, 1487])
  link('400.2', '400.3', [0])
  link('403.0', '404.1', [41, 599])
  link('411.3', '411.5', [124])
  link('415.1', '413.5', [19])
  link('413.1', '417.2', [0])

  propagate(windows, edges)
  for (const [id, note] of Object.entries(notes)) {
    const r = rows.get(id),
      { lo, hi, day } = windows.get(id)
    const previous = baseline(r)
    r.refined = {
      note,
      lo,
      hi,
      day,
      example: Math.floor((lo + hi) / 2),
      gain: previous.hi - previous.lo - (hi - lo),
      priority: previous.hi - previous.lo > 3600,
    }
  }
  return { clocks: Array.from(windows, ([id, w]) => [id, w.day, w.lo, w.hi]), edges }
}
