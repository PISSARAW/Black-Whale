import { openingMarkers } from './opening-markers.mjs'
import { middleMarkers } from './middle-markers.mjs'
import { laterMarkers } from './later-markers.mjs'
import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'

// A marker is a check on the scene clock. Positive numbers designate a
// one-based beat in the recorded extract. Zero means no measured cut inside
// this scene. Strings designate other clocks, sometimes at another location.
const review = {}
function add(chapter, items) {
  for (const [part, marker, note] of items) {
    const id = chapter + '.' + part
    assert(!review[id], id)
    review[id] = { marker, note }
  }
}

openingMarkers(add)
middleMarkers(add)
laterMarkers(add)
export function review170(rows, previous) {
  const clocks = new Map(previous.clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi, why: '' }]))
  const edges = [...previous.edges]
  const labels = {}
  function point(id, label, [day, lo = 0, hi = 86399]) {
    assert(!clocks.has(id), id)
    clocks.set(id, { day, lo, hi, why: '' })
    labels[id] = label
  }
  function link(a, b, [lo, hi]) {
    edges.push(hi == null ? [a, b, lo] : [a, b, lo, hi])
  }
  function offset(id, number) {
    const row = rows.get(id).reading
    const [l, h] = row.offsets[number - 1]
    return [Math.floor(l), Math.ceil(h)]
  }
  // Day 2: the on-site guards have their own clock. A relay to Benjamin
  // happens during the approach, not after another crossing of the corridor.
  point('queen', 'La reine termine sa réponse aux gardes', [2])
  point('post', 'Camilla ouvre le feu au poste de garde', [2])
  point('lounge', 'Camilla franchit la porte du salon de Benjamin', [2])
  link('373.2', 'queen', [35, 54])
  link('373.2', 'post', [53, 201])
  link('queen', 'post', [18, 147])
  link('post', 'lounge', [11, 22])
  link('lounge', 'reply', [2, 10])
  link('transfer', 'lounge', [68, 248])
  link('shot', '373.2', [9, 42])
  // Day 12: alternative in which the arrow ends control. Nothing in
  // the discovery scene establishes that the sedative lasted exactly 10 h.
  link('413.1', 'control', [0, 0])
  link('413.1', '413.2', [0, 60])

  point('radio', 'Début de l’alerte de Kurapika en 1014', [1])
  link('360.0', 'radio', offset('360.0', 29))
  link('362.3', 'radio', offset('362.3', 5))
  for (const id of ['362.0', '362.1', '362.2', '362.4']) link('radio', id, [0, 1200])
  link('361.0', '363.0', [0])
  link('368.0', '368.4', [0])
  link('368.3', '368.4', [-2700, 115])
  link('369.3', '369.4', [34, 54])
  link('369.4', '369.6', [86, 139])
  link('370.0', '370.1', [2, 5])
  point('shift', 'Cadran de la relève de Hanzo', [2, 36060, 36119])
  link('371.1', '371.2', [128])
  link('371.2', 'shift', [11])
  link('shift', '372.0', [58, 160])

  link('377.2', '378.1', [60, 900])
  link('379.1', '380.0', [66 + 60, 104 + 1200])
  link('380.0', '380.14', [222 + 60, 336 + 1200])
  point('phone', 'Appel à Melody en 1010', [5, 49440, 49499])
  link('381.0', 'phone', [61, 712])
  const [early, late] = offset('381.1', 6)
  link('phone', '381.1', [120 + early, 1800 + late])
  // Conditional only: the flight is complete by the end of Melody’s solo
  // and the guards are already within earshot at its end.
  link('383.0', '383.6', [0, 180])
  link('383.0', '385.2', [181, 195])
  link('385.3', '386.0', [42])
  link('386.2', '386.4', [107, 761])
  link('386.6', '386.7', [194])
  link('386.7', '388.0', [32])
  link('386.6', '388.0', [254, 1195])
  link('388.0', '388.2', [354, 1112])
  link('389.1', '389.2', [111, 232])

  // Both paths through Onior share the same end of the audience.
  point('onior', 'Zhang Lei quitte Onior sous escorte', [10])
  point('question', 'Première question de Zhang Lei à Melody', [10])
  link('390.0', '390.1', [9 + 30, 19 + 300])
  link('390.1', 'onior', [127, 229])
  link('onior', '390.2', [15, 600])
  link('onior', 'question', [120, 1200])
  link('400.3', 'question', offset('400.3', 7))
  link('400.2', '400.3', [112, 740])
  link('390.4', '390.5', [-15, 15])
  point('blood', 'Zakuro projette les gouttes de sang', [10])
  link('391.1', 'blood', [5, 20])
  link('blood', '405.2', [0, 2400])
  point('luini', 'Nobunaga frappe Luini', [10])
  link('393.2', 'luini', [30, 47])
  link('391.0', 'luini', [94])
  link('luini', '393.3', [0])
  point('butch', 'Demande à la porte de la 1001', [11, ...rows.get('402.0').interval.door])
  link('402.0', 'butch', [0, 1800])
  link('404.1', 'butch', [0])
  link('395.0', '398.0', [140])
  // Tome 38, pp. 164–172. The wall test precedes the last door.
  link('398.3', '399.0', [0])
  point('signal', 'Phinks et Feitan consultent le détecteur', [12])
  link('signal', '400.0', [40, 61])
  link('entry', 'signal', [0])
  point('gathered', 'Le soldat confirme la présence de Tubeppa et Tyson', [12])
  link('417.0', 'gathered', [70 + 2, 106 + 60 + 3])
  link('415.6', 'gathered', [30])
  link('415.5', 'gathered', [92 + 30])
  link('gathered', '417.1', [153])
  // A line inside a scene has its own clock, usable in both directions.
  // The graph for the preceding pass stays immutable.
  for (const [id, { marker }] of Object.entries(review)) {
    if (typeof marker !== 'number' || marker === 0) continue
    const row = rows.get(id),
      name = 'case-' + id
    const label = row.reading.lines[marker - 1].split(' · ').slice(1, -1).join(' · ')
    point(name, id + ' · ' + label, [clocks.get(id).day])
    link(id, name, offset(id, marker))
  }
  link('case-360.0', 'radio', [0, 0])
  link('case-362.3', 'radio', [0, 0])
  link('radio', 'case-361.0', [0])
  link('case-386.4', '386.3', [0, 0])
  link('case-386.3', '386.5', [0, 2])
  link('case-391.1', 'blood', [1, 4])
  link('case-390.1', 'onior', [3, 12])
  link('case-395.0', '398.0', [49])
  link('case-379.1', '380.0', [69])
  link('case-386.6', '386.7', [0])
  link('case-383.4', '383.6', [0, 3])
  propagate(clocks, edges)

  const keys = Array.from(rows.values())
    .filter((r) => r.refined && Math.floor(r.refined.lo / 60) !== Math.floor(r.refined.hi / 60))
    .map((r) => r.id)
  assert.equal(keys.length, 170)
  assert.deepEqual(Object.keys(review).sort(), keys.sort())
  for (const id of keys) {
    const row = rows.get(id),
      { marker, note } = review[id]
    const { day, lo, hi } = clocks.get(id)
    const old = row.refined
    const detail = {
      day,
      lo,
      hi,
      example: Math.floor((lo + hi) / 2),
      gain: old.hi - old.lo - (hi - lo),
      priority: old.hi - old.lo > 3600,
      note,
    }
    if (typeof marker === 'string') {
      const w = clocks.get(marker)
      assert.equal(w?.day, day, id + ' / ' + marker)
      detail.reference = marker
      detail.beat = [w.lo, w.hi]
    } else if (marker) {
      const [l, h] = offset(id, marker)
      detail.extract = row.reading.lines[marker - 1].split(' · ').slice(1, -1).join(' · ')
      detail.reference = 'case-' + id
      const w = clocks.get(detail.reference)
      detail.beat = [w.lo, w.hi]
      detail.delay = [l, h]
    }
    row.detail170 = detail
  }
  return { clocks: [...clocks].map(([id, w]) => [id, w.day, w.lo, w.hi]), edges, labels }
}
