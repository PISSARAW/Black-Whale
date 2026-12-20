import { edges43 } from './review43.mjs'
import { checkCutsAndClocks } from './check-cuts-and-clocks.mjs'
import { checkMontage } from './check-montage.mjs'
import { checkReviews } from './check-reviews.mjs'
import './check-concordance.mjs'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'
const html = readFileSync(new URL('../../output/chronologie/index.html', import.meta.url), 'utf8')
const script = html.split('<script>')[1].split('</script>')[0]
const elements = {}
function element() {
  return {
    value: '',
    children: [],
    append(child) {
      this.children.push(child)
    },
    replaceChildren() {
      this.children = []
    },
    add() {},
  }
}
const context = {
  document: {
    createElement: element,
    getElementById: (id) => (elements[id] ??= element()),
    querySelectorAll: () => [],
  },
  Option: class {},
}
runInNewContext(script, context)
function find(day, minute, { query = '', tier = '', precision = '' } = {}) {
  for (const [key, value] of Object.entries({ day, minute, query, tier, precision }))
    elements[key].value = value
  context.draw()
  return elements.results.children.map((a) => a.children[1].children[1].textContent)
}
assert.equal(find('', '').length, 256)
assert(find('3', '01:27', { query: 'Fugetsu', tier: '1', precision: '59' }).includes('Ch. 374.2'))
assert(!find('3', '01:27').includes('Ch. 374.0'))
assert(!find('8', '20:00').includes('Ch. 382.4'))
assert(!find('8', '20:59').includes('Ch. 383.1'))
assert(find('8', '21:01', { query: '1004', tier: '1', precision: '3600' }).includes('Ch. 385.1'))
assert(find('8', '21:01', { query: '', tier: '1', precision: '3600' }).includes('Ch. 383.2'))
assert(!find('8', '21:04').includes('Ch. 383.2'))
assert(find('12', '14:20', { query: 'Borksen' }).includes('Ch. 410.0'))
assert(!find('12', '14:36', { query: 'Borksen' }).includes('Ch. 410.0'))
assert(find('1', '', { query: '', tier: '', precision: 'conflict' }).includes('Ch. 365.2'))
const rows = new Map([
  ['a', { day: 1, lo: 0, hi: 100 }],
  ['b', { day: 1, lo: 50, hi: 60 }],
])
propagate(rows, [['a', 'b', 10, 20]])
assert.equal(rows.get('a').lo, 30)
assert.equal(rows.get('a').hi, 50)
assert.throws(() => propagate(rows, [['b', 'a', 1]]), /impossible/)
console.log('Filtres, propagation et contradictions vérifiés.')
assert.equal(find('', '', { query: '', tier: '', precision: 'wide' }).length, 156)
assert.equal(find('', '', { query: '', tier: '', precision: 'reading' }).length, 138)
assert.equal(find('', '', { query: '', tier: '', precision: 'model' }).length, 167)
elements.simulate.checked = true
assert.equal(find('', '', { query: '', tier: '', precision: 'wide' }).length, 13)
assert(find('3', '01:28', { query: 'Fugetsu' }).includes('Ch. 374.3'))
assert(!find('3', '01:34', { query: 'Fugetsu' }).includes('Ch. 374.3'))
assert(!find('2', '09:40', { query: '', tier: '', precision: 'model' }).includes('Ch. 370.1'))
elements.simulate.checked = false
assert(find('3', '01:34', { query: 'Fugetsu' }).includes('Ch. 374.3'))
console.log('Simulations vérifiées, référence préservée.')
const catalogue = runInNewContext('data', context)
const scene = (id) => catalogue.find((r) => r.id === id)
const positionFeed = JSON.parse(
  readFileSync(
    new URL('../../apps/web/src/lib/server/positionClock.json', import.meta.url),
    'utf8',
  ),
)
assert.equal(positionFeed.length, catalogue.length)
for (const row of positionFeed) {
  const source = scene(row.id)
  assert.deepEqual([row.day, row.lo, row.hi], [source.day, source.lo, source.hi], row.id)
  assert.deepEqual(
    row.model && [row.model.day ?? row.day, row.model.lo, row.model.hi],
    source.model && [source.model.day ?? source.day, source.model.lo, source.model.hi],
    row.id,
  )
}
for (const simulated of [false, true]) {
  elements.simulate.checked = simulated
  const refs = ['Ch. 377.0', 'Ch. 377.1', 'Ch. 377.2']
  const active = find(simulated ? '4' : '3', simulated ? '09:30' : '')
  const other = find(simulated ? '3' : '4', '')
  for (const ref of refs) assert(active.includes(ref) && !other.includes(ref), ref)
}
elements.simulate.checked = false
assert.equal(scene('370.2').model.lo - scene('370.1').model.lo, 11)
assert.equal(scene('370.2').model.hi - scene('370.1').model.hi, 11)
assert.equal(scene('370.2').hi, 9 * 3600 + 45 * 60)
assert(scene('376.1').model.hi < scene('376.0').lo)
assert(scene('373.0').place.includes('1002'))
for (const r of catalogue.filter((r) => r.model)) {
  assert(r.lo <= r.model.lo && r.model.lo <= r.model.hi && r.model.hi <= r.hi, r.id)
}
console.log(
  catalogue.reduce((n, r) => n + (r.reading?.lines.length ?? 0), 0),
  'entrées de relevé',
)
for (const r of catalogue.filter((r) => r.model && r.reading))
  console.log(r.id, context.label(r.model))

assert.equal(scene('361.0').reading.clock.at(-1)[1], 14 * 3600)
assert.deepEqual(
  scene('362.3').reading.clock[4],
  scene('360.0').reading.clock[
    scene('360.0').reading.lines.findIndex((x) => x.includes('appel radio de Kurapika'))
  ],
)
assert(find('1', '', { query: 'interphone' }).includes('Ch. 363.3'))
for (const { reading: t } of catalogue)
  if (t?.clock) {
    assert.equal(t.clock.length, t.lines.length)
    for (const [lo, hi] of t.clock) assert(lo >= 0 && hi >= lo && hi < 86400)
  }

assert(find('7', '22:30', { query: '', tier: '5' }).includes('Ch. 384.0'))
assert(!find('8', '22:30', { query: '', tier: '5' }).includes('Ch. 384.0'))
elements.simulate.checked = true
assert(find('8', '21:02', { query: '', tier: '1' }).includes('Ch. 383.0'))
assert(find('1', '13:50', { query: 'radio' }).includes('Ch. 360.0'))
assert(find('1', '13:50', { query: 'radio' }).includes('Ch. 362.3'))
assert(scene('383.2').model.hi <= scene('383.0').hi)
assert.equal(scene('383.5').model.hi, scene('383.6').model.hi)
assert.equal(scene('383.0').reading.max, 180)

assert.equal(scene('400.0').lo, 0)
assert.equal(scene('400.3').tier, '2')
assert(scene('400.0').reading.relative[2].includes('12 min 00 s'))
assert(scene('398.2').reading.relative[2].includes('N + 0 min 00 s'))
console.log(scene('400.0').reading.relativeNote)

assert.equal(find('', '', { query: '', tier: '', precision: 'initial' }).length, 166)
console.log(
  find('', '', { query: '', tier: '', precision: 'pending' }).length,
  'scènes initiales sans relevé',
)
assert(find('10', '', { query: 'Melody', tier: '2' }).includes('Ch. 400.3'))
assert(!find('10', '', { query: 'Kurapika' }).includes('Ch. 400.3'))
assert(!find('4', '', { query: 'Fugetsu' }).includes('Ch. 380.14'))
assert(find('12', '', { query: '', tier: '3' }).includes('Ch. 399.1'))
assert(find('12', '', { query: '', tier: '4' }).includes('Ch. 400.0'))
assert.equal(typeof elements.simulate.onchange, 'function')

const pending = catalogue.filter((r) => r.initialWide && !r.reading)
assert.equal(pending.length, 43)
assert(pending.every((r) => Number(r.id) >= 401))
assert.equal(scene('394.2').tier, '—')
assert(!find('', '11:30').includes('Ch. 394.2'))
assert(find('10', '11:30', { query: '', tier: '1' }).includes('Ch. 389.1'))
assert.equal(scene('388.3').lo, scene('389.1').lo)
assert(scene('389.2').model.lo > scene('389.1').lo)
for (const { reading: t } of catalogue) if (t) assert.equal(t.elapsed.length, t.lines.length)
console.log('Contrôle des 166 fiches terminé.')

checkReviews({ catalogue, assert, scene, elements, find })
checkMontage({ elements, assert, catalogue, scene, find })
checkCutsAndClocks({ scene, assert, elements, find, catalogue })

const next = catalogue.filter((r) => Number.parseInt(r.id) >= 407)

const review43 = next.filter((r) => r.review43)
assert.equal(review43.length, 43)
const clock43 = new Map(
  next.map(({ id, day, replay: { lo, hi } }) => [id, { day, lo, hi, why: '' }]),
)
propagate(clock43, edges43)
for (const r of review43) {
  const { lo, hi, example, note } = r.review43
  assert(note.length > 60 && r.replay.lo <= lo && hi <= r.replay.hi, r.id)
  assert.equal(example, Math.floor((lo + hi) / 2))
  assert.equal(clock43.get(r.id).lo, lo)
  assert.equal(clock43.get(r.id).hi, hi)
}
assert.equal(review43.filter(({ replay: a, review43: b }) => b.hi - b.lo < a.hi - a.lo).length, 31)
for (const [a, b, low, high = Infinity] of edges43) {
  const mid = (id) => Math.floor((clock43.get(id).lo + clock43.get(id).hi) / 2)
  assert(mid(b) - mid(a) >= low && mid(b) - mid(a) <= high, a + ' / ' + b)
}
for (const [filter, count] of [
  ['review43', 43],
  ['minute43', 3],
  ['open43', 40],
]) {
  elements[filter].onclick()
  assert.equal(elements.results.children.length, count)
}
for (const [id, time] of [
  ['414.3', '13:49'],
  ['414.1', '14:10'],
  ['415.5', '14:15'],
]) {
  assert(find('12', time, { tier: '1', precision: 'minute43' }).includes('Ch. ' + id))
}
for (const r of review43) {
  elements.anchor43.value = r.id
  elements.anchor43.onchange()
  assert(
    elements.projection43.children.some((c) => c.textContent.startsWith(r.id + ' · ')),
    r.id,
  )
}
elements.anchor43.value = '416.3'
elements.time43.value = '14:19'
elements.time43.oninput()
assert(elements.projection43.children.some((c) => c.textContent.startsWith('418.1 · 14:19 ·')))
elements.time43.value = '14:22'
elements.time43.oninput()
assert.match(elements.projection43.children[0].textContent, /incompatible/)
assert(!find('12', '14:22', { tier: '', precision: 'review43' }).includes('Ch. 416.3'))
assert(find('12', '14:22', { tier: '', precision: 'replay61' }).includes('Ch. 416.3'))
console.log(
  '43 scènes vérifiées, 31 intervalles resserrés, 3 minutes isolées et 40 scènes ouvertes.',
)

const batch176 = catalogue.filter((r) => r.refined)
assert.equal(batch176.length, 176)
const graph176 = runInNewContext('graph176', context)
const results176 = new Map(graph176.clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi }]))
for (const [a, b, min, max = Infinity] of graph176.edges) {
  const x = results176.get(a),
    y = results176.get(b)
  assert.equal(x.day, y.day)
  for (const t of [(v) => v.lo, (v) => v.hi, (v) => Math.floor((v.lo + v.hi) / 2)]) {
    const delay = t(y) - t(x)
    assert(min <= delay && delay <= max, a + ' → ' + b)
  }
}
for (const r of batch176) {
  const x = r.refined,
    w = r.review43 ?? r.replay ?? r.model ?? r
  assert(x.lo >= w.lo && x.hi <= w.hi && x.lo <= x.example && x.example <= x.hi, r.id)
  assert(x.note.length > 55, r.id)
  assert.equal(x.gain, w.hi - w.lo - x.hi + x.lo, r.id)
  elements.anchor176.value = r.id
  elements.anchor176.onchange()
  assert(
    elements.project176.children.some((c) => c.textContent.includes('(repère)')),
    r.id,
  )
}
for (const [id, n] of Object.entries({
  review176: 176,
  priority176: 7,
  gain176: 64,
  minute176: 6,
  open176: 170,
  wide176: 4,
})) {
  elements[id].onclick()
  assert.equal(elements.results.children.length, n, id)
}
assert.deepEqual(
  [...find('', '', { tier: '', precision: 'minute176' })].sort(),
  ['369.5', '376.1', '376.3', '376.5', '385.1', '387.1'].map((id) => 'Ch. ' + id),
)
assert(!find('8', '21:01', { tier: '', precision: 'review176' }).includes('Ch. 385.1'))
assert(find('8', '21:00', { tier: '', precision: 'review176' }).includes('Ch. 385.1'))
assert(!find('2', '14:59', { tier: '', precision: 'priority176' }).includes('Ch. 373.0'))
assert(find('2', '15:00', { tier: '', precision: 'priority176' }).includes('Ch. 373.0'))
elements.anchor176.value = 'shot'
elements.time176.value = '15:01'
elements.time176.oninput()
assert(
  elements.project176.children.some((c) => c.textContent.includes('Camilla tire sur Benjamin')),
)
elements.time176.value = '13:00'
elements.time176.oninput()
assert.match(elements.project176.children[0].textContent, /incompatible/)
console.log(
  '176 fiches contrôlées, 7 priorités, 64 gains, 6 minutes conditionnelles et 4 fenêtres au-delà d’une heure.',
)

const graph170 = runInNewContext('graph170', context)
const clocks170 = new Map(graph170.clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi }]))
const batch170 = catalogue.filter((r) => r.detail170)
assert.equal(batch170.length, 170)
for (const [a, b, min, max = Infinity] of graph170.edges) {
  const x = clocks170.get(a),
    y = clocks170.get(b)
  assert.equal(x.day, y.day)
  for (const t of [(v) => v.lo, (v) => v.hi, (v) => Math.floor((v.lo + v.hi) / 2)]) {
    const delay = t(y) - t(x)
    assert(min <= delay && delay <= max, a + ' → ' + b)
  }
}
for (const r of batch170) {
  const w = r.detail170
  assert(w.note.length > 55 && w.lo >= r.refined.lo && w.hi <= r.refined.hi, r.id)
  assert.equal(w.example, Math.floor((w.lo + w.hi) / 2))
  assert.equal(w.gain, r.refined.hi - r.refined.lo - w.hi + w.lo, r.id)
  for (const id of [r.id, w.reference].filter(Boolean)) {
    elements.anchor170.value = id
    elements.anchor170.onchange()
    assert(
      elements.project170.children.some((c) => c.textContent.includes('(repère)')),
      id,
    )
  }
}
for (const [id, n] of Object.entries({
  review170: 170,
  priority170: 4,
  gain170: 31,
  minute170: 4,
  open170: 166,
})) {
  elements[id].onclick()
  assert.equal(elements.results.children.length, n, id)
}
assert.deepEqual(
  [...find('', '', { tier: '', precision: 'minute170' })].sort(),
  ['369.4', '385.2', '385.3', '387.2'].map((id) => 'Ch. ' + id),
)
assert.deepEqual(
  [...find('', '', { tier: '', precision: 'priority170' })].sort(),
  ['373.0', '373.1', '373.2', '404.2'].map((id) => 'Ch. ' + id),
)
assert(find('12', '04:20', { tier: '', precision: 'priority170' }).includes('Ch. 404.2'))
assert(!find('12', '04:21', { tier: '', precision: 'priority170' }).includes('Ch. 404.2'))
assert(find('12', '04:21', { tier: '', precision: 'priority176' }).includes('Ch. 404.2'))
assert(!find('8', '21:04', { tier: '', precision: 'minute170' }).includes('Ch. 387.2'))
elements.anchor170.value = 'shot'
elements.time170.value = '15:01'
elements.time170.oninput()
assert(
  elements.project170.children.some((c) => c.textContent.includes('Camilla tire sur Benjamin')),
)
elements.time170.value = '13:00'
elements.time170.oninput()
assert.match(elements.project170.children[0].textContent, /incompatible/)
console.log(
  '170 fiches vérifiées, 31 gains sous hypothèses, 4 fiches dans une minute et 166 ouvertes.',
)
elements.time170.value = '16:00'
elements.second170.checked = true
elements.second170.onchange()
const relative170 = elements.project170.children.map((c) => c.textContent).join(' ')
assert(relative170.includes('16:00:05 – 16:00:29 · Camilla rouvre les yeux'))
assert(relative170.includes('16:00:09 – 16:00:40 · 373.2'))
assert(relative170.includes('16:01:32 – 16:05 · Camilla tire sur Benjamin'))
elements.time170.value = '16:00:15'
elements.time170.oninput()
assert(elements.project170.children.some((c) => c.textContent.includes('16:01:47 – 16:05:15')))

// Independently replay each assignment against the complete timing graph.
const cuts = JSON.parse(
  readFileSync(new URL('../../apps/web/src/lib/server/deckCuts.json', import.meta.url)),
)
assert.deepEqual(cuts.ids, ['410.0', '410.1', '415.8', '415.10', '417.1', '417.4'])
assert.equal(cuts.cases.length, 22)
for (let mask = 0; mask < 2 ** cuts.ids.length; mask++) {
  const rows = new Map(graph170.clocks.map(([id, day, lo, hi]) => [id, { day, lo, hi, why: '' }]))
  const done = cuts.ids.filter((_, i) => mask & (1 << i))
  const pending = cuts.ids.filter((id) => !done.includes(id))
  const match = cuts.cases.find((c) => c.done.join() === done.join())
  const bounds = [...done.map((id) => [id, '420.3', 0]), ...pending.map((id) => ['420.3', id, 1])]
  const simulate = () =>
    propagate(rows, [
      ...graph170.edges.map(([a, b, min, max]) => [a, b, min, max ?? Infinity]),
      ...bounds,
    ])
  if (!match) {
    assert.throws(simulate, /Intervalle impossible|Cycle temporel incompatible/)
    continue
  }
  simulate()
  assert.deepEqual(match.pending, pending)
  const { lo, hi } = rows.get('420.3')
  assert.deepEqual([match.lo, match.hi], [lo, hi], done.join())
}
console.log('64 combinaisons vérifiées, 22 compatibles avec la sortie sur le pont.')
