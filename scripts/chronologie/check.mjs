import { edges43 } from './review43.mjs'
import { replayEdges } from './replay61.mjs'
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
function find(day, minute, query = '', tier = '', precision = '') {
  for (const [key, value] of Object.entries({ day, minute, query, tier, precision }))
    elements[key].value = value
  context.draw()
  return elements.results.children.map((a) => a.children[1].children[1].textContent)
}
assert.equal(find('', '').length, 256)
assert(find('3', '01:27', 'Fugetsu', '1', '59').includes('Ch. 374.2'))
assert(!find('3', '01:27').includes('Ch. 374.0'))
assert(!find('8', '20:00').includes('Ch. 382.4'))
assert(!find('8', '20:59').includes('Ch. 383.1'))
assert(find('8', '21:01', '1004', '1', '3600').includes('Ch. 385.1'))
assert(find('8', '21:01', '', '1', '3600').includes('Ch. 383.2'))
assert(!find('8', '21:04').includes('Ch. 383.2'))
assert(find('12', '14:20', 'Borksen').includes('Ch. 410.0'))
assert(!find('12', '14:36', 'Borksen').includes('Ch. 410.0'))
assert(find('1', '', '', '', 'conflict').includes('Ch. 365.2'))
const rows = new Map([
  ['a', { day: 1, lo: 0, hi: 100 }],
  ['b', { day: 1, lo: 50, hi: 60 }],
])
propagate(rows, [['a', 'b', 10, 20]])
assert.equal(rows.get('a').lo, 30)
assert.equal(rows.get('a').hi, 50)
assert.throws(() => propagate(rows, [['b', 'a', 1]]), /impossible/)
console.log('Filtres, propagation et contradictions vérifiés.')
assert.equal(find('', '', '', '', 'wide').length, 156)
assert.equal(find('', '', '', '', 'reading').length, 138)
assert.equal(find('', '', '', '', 'model').length, 167)
elements.simulate.checked = true
assert.equal(find('', '', '', '', 'wide').length, 13)
assert(find('3', '01:28', 'Fugetsu').includes('Ch. 374.3'))
assert(!find('3', '01:34', 'Fugetsu').includes('Ch. 374.3'))
assert(!find('2', '09:40', '', '', 'model').includes('Ch. 370.1'))
elements.simulate.checked = false
assert(find('3', '01:34', 'Fugetsu').includes('Ch. 374.3'))
console.log('Simulations vérifiées, référence préservée.')
const catalogue = runInNewContext('data', context)
const scene = (id) => catalogue.find((r) => r.id === id)
const positionFeed = JSON.parse(readFileSync(new URL('../../apps/web/src/lib/server/positionClock.json', import.meta.url), 'utf8'))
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
assert(find('1', '', 'interphone').includes('Ch. 363.3'))
for (const { reading: t } of catalogue)
  if (t?.clock) {
    assert.equal(t.clock.length, t.lines.length)
    for (const [lo, hi] of t.clock) assert(lo >= 0 && hi >= lo && hi < 86400)
  }

assert(find('7', '22:30', '', '5').includes('Ch. 384.0'))
assert(!find('8', '22:30', '', '5').includes('Ch. 384.0'))
elements.simulate.checked = true
assert(find('8', '21:02', '', '1').includes('Ch. 383.0'))
assert(find('1', '13:50', 'radio').includes('Ch. 360.0'))
assert(find('1', '13:50', 'radio').includes('Ch. 362.3'))
assert(scene('383.2').model.hi <= scene('383.0').hi)
assert.equal(scene('383.5').model.hi, scene('383.6').model.hi)
assert.equal(scene('383.0').reading.max, 180)

assert.equal(scene('400.0').lo, 0)
assert.equal(scene('400.3').tier, '2')
assert(scene('400.0').reading.relative[2].includes('12 min 00 s'))
assert(scene('398.2').reading.relative[2].includes('N + 0 min 00 s'))
console.log(scene('400.0').reading.relativeNote)

assert.equal(find('', '', '', '', 'initial').length, 166)
console.log(find('', '', '', '', 'pending').length, 'scènes initiales sans relevé')
assert(find('10', '', 'Melody', '2').includes('Ch. 400.3'))
assert(!find('10', '', 'Kurapika').includes('Ch. 400.3'))
assert(!find('4', '', 'Fugetsu').includes('Ch. 380.14'))
assert(find('12', '', '', '3').includes('Ch. 399.1'))
assert(find('12', '', '', '4').includes('Ch. 400.0'))
assert.equal(typeof elements.simulate.onchange, 'function')

const pending = catalogue.filter((r) => r.initialWide && !r.reading)
assert.equal(pending.length, 43)
assert(pending.every((r) => Number(r.id) >= 401))
assert.equal(scene('394.2').tier, '—')
assert(!find('', '11:30').includes('Ch. 394.2'))
assert(find('10', '11:30', '', '1').includes('Ch. 389.1'))
assert.equal(scene('388.3').lo, scene('389.1').lo)
assert(scene('389.2').model.lo > scene('389.1').lo)
for (const { reading: t } of catalogue) if (t) assert.equal(t.elapsed.length, t.lines.length)
console.log('Contrôle des 166 fiches terminé.')

// Regression checks for the 123-scene review and its independent relative clocks.
const reviewed = catalogue.filter((r) => r.audit)
assert.equal(reviewed.length, 123)
for (const r of reviewed) {
  const { previous, offset, example, note } = r.audit
  assert(previous[1] - previous[0] > 3600 && note.length > 40, r.id)
  if (offset) {
    assert(offset.lo <= offset.hi && scene(offset.origin).day === r.day, r.id)
    if (r.model) assert(r.recheck && r.audit.kind === 'scenario', r.id)
  }
  if (example != null) {
    const m = r.model ?? r
    assert(m.lo <= example && example <= m.hi, r.id)
  }
  for (const p of r.audit.peers)
    for (const id of p.ids) {
      assert(scene(id).people.includes(p.person) && scene(id).day === r.day, r.id)
    }
}
for (const [filter, n] of Object.entries({
  audit: 123,
  bound: 3,
  second: 70,
  newgain: 11,
  third: 59,
  thirdgain: 11,
  fourth: 48,
  fourthgain: 6,
  fifth: 42,
  fifthgain: 3,
  sixth: 39,
  sixthgain: 5,
  seventh: 34,
  seventhgain: 2,
  gained: 108,
  relative: 3,
  eighth: 32,
  open: 0,
  past: 5,
  sync: 31,
  montage: 30,
  montagegain: 3,
  overlap: 27,
  routes26: 26,
  routesgain: 3,
  batch23: 23,
  split23: 2,
  batch21: 21,
  royal21: 5,
  batch16: 16,
  gain16: 2,
  batch14: 14,
  gain14: 1,
  batch13: 13,
  gain13: 1,
  remaining: 12,
})) {
  for (const simulation of [true, false]) {
    elements.simulate.checked = simulation
    assert.equal(find('', '', '', '', filter).length, n, filter)
  }
}
assert(find('2', '09:45', 'Mushaho', '1').includes('Ch. 371.0'))
assert(!find('2', '09:46', '', '1').includes('Ch. 371.0'))
assert(find('10', '13:30', 'Tenftory', '1').includes('Ch. 389.5'))
assert(!find('10', '13:31', 'Tenftory', '1').includes('Ch. 389.5'))
assert(find('12', '12:59', 'Chrollo', '3').includes('Ch. 406.2'))
assert(!find('12', '13:00', 'Chrollo', '3').includes('Ch. 406.2'))
assert(!find('10', '11:30', '1007').includes('Ch. 389.1'))
assert(find('10', '11:30', 'Benjamin').includes('Ch. 389.1'))
elements.reviewAll.onclick()
assert.equal(elements.results.children.length, 123)
assert(find('2', '10:00', 'fermer les mains').includes('Ch. 371.0'))
assert(!find('2', '09:45', 'fermer les mains').includes('Ch. 371.0'))
assert(!find('10', '13:30', 'Lynch').includes('Ch. 390.5'))
assert(scene('386.4').audit.example < scene('386.3').audit.example)
assert(scene('386.3').audit.example < scene('386.5').audit.example)
assert(scene('420.3').audit.example > scene('419.4').audit.example)
assert(scene('394.1').audit.offset.lo > scene('394.0').audit.offset.lo)
elements.reviewLeft.onclick()
assert.equal(elements.results.children.length, 12)
elements.origin.value = '398.2'
elements.originTime.value = '11:30'
elements.originTime.oninput()
assert(elements.projection.children.at(-1).textContent.includes('11:39:48 – 11:42'))
assert.equal(elements.results.children.length, 12)
assert.equal(scene('398.2').lo, 0)
const secondPass = reviewed.filter((r) => r.recheck)
assert.equal(secondPass.length, 70)
for (const r of secondPass) {
  const { previous, note, sources } = r.recheck
  assert(previous[1] - previous[0] > 3600 && note.length > 60 && sources.length > 0, r.id)
  assert(
    sources.every((url) => new URL(url).protocol === 'https:'),
    r.id,
  )
}
assert.equal(scene('412.0').lo, scene('413.5').lo - 5 * 3600)
assert.equal(scene('412.0').model.lo, 9 * 3600 + 15 * 60 + 39)
assert.deepEqual([...scene('398.1').recheck.reversion], [6994, 7067])
assert.equal(scene('398.2').audit.offset.lo, -48)
assert.equal(scene('398.3').audit.offset.hi, 153)
assert.equal(scene('419.3').model.lo - scene('419.2').model.lo, 102)
assert.equal(scene('419.3').model.hi - scene('419.2').model.hi, 202)
assert.equal(scene('420.3').model.hi, 55072)
elements.second.onclick()
assert.equal(elements.results.children.length, 70)
elements.newgain.onclick()
assert.equal(elements.results.children.length, 11)
console.log('Passe précédente des 70 scènes vérifiée.')

for (const r of secondPass) {
  const offset = r.audit.offset
  if (!r.model || !offset || r.audit.example == null) continue
  const difference = r.audit.example - (r.passage?.nExample ?? scene(offset.origin).audit.example)
  assert(offset.lo <= difference && difference <= offset.hi, r.id)
}
assert.equal(scene('400.3').linkup.previous[0], 13 * 3600 + 30 * 60 - 110)
assert.equal(scene('400.3').model.lo - scene('400.2').model.lo, scene('400.2').reading.max + 600)

const third = secondPass.filter((r) => r.passage)
assert.equal(third.length, 59)
assert.equal(third.filter((r) => r.reading).length, 48)
for (const r of third) {
  const { previous, pages, text } = r.passage
  assert(previous[1] - previous[0] > 3600 && text.length > 60, r.id)
  assert.equal(!!pages, !!r.reading, r.id)
  const m = r.model ?? r
  assert(m.lo >= previous[0] && m.hi <= previous[1], r.id)
  if (r.passage.nExample) assert(r.passage.other[2] - r.passage.other[1] > 3600, r.id)
}
assert.equal(scene('378.0').reading.max, 223)
assert.equal(scene('382.6').reading.max, 5)
assert.equal(scene('386.7').reading.max, 49)
assert(!scene('386.7').people.includes('danjin'))
assert.equal(scene('392.1').model.hi, scene('391.1').reading.clock[2][1] + 2400 - 1610)
assert.deepEqual(scene('405.2').recheck.shared, scene('392.1').reading.clock[6])
assert.equal(scene('398.2').reading.clock[2][0], scene('398.2').model.lo + 48)
assert.equal(scene('400.0').reading.clock[2][0], scene('400.0').model.lo)
elements.third.onclick()
assert.equal(elements.results.children.length, 59)
elements.thirdgain.onclick()
assert.equal(elements.results.children.length, 11)
assert(find('12', '11:45', 'Lynch', '4').includes('Ch. 406.1'))
assert(!find('12', '11:44', 'Lynch', '4').includes('Ch. 406.1'))
elements.simulate.checked = false
assert(!find('12', '11:45', 'Lynch', '4').includes('Ch. 406.1'))
console.log(
  '59 fiches contrôlées, 11 simulations supplémentaires, 48 fenêtres avant la passe suivante.',
)

elements.margin.value = '15'
elements.sweep.value = '11:45'
elements.sweep.oninput()
assert.equal(elements.backward.children.length, 12)
assert(elements.backward.children.at(-1).textContent.includes('09:42:01 – 10:30:25'))
elements.sweep.value = '11:00'
elements.sweep.oninput()
assert(elements.backward.children.at(-1).textContent.includes('08:57:01 – 10:30:25'))
assert.equal(scene('400.0').reading.clock[1][1], scene('400.0').model.hi)
elements.sweep.value = '12:05'
elements.sweep.oninput()
assert.equal(elements.backward.children.length, 0)

const fourth = third.filter((r) => r.linkup)
assert.equal(fourth.length, 48)
assert.equal(fourth.filter((r) => r.reading).length, 38)
for (const r of fourth) {
  const [lo, hi] = r.linkup.previous,
    m = r.model ?? r
  assert(hi - lo > 3600 && lo <= m.lo && m.hi <= hi && r.linkup.text.length > 60, r.id)
  if (!r.connection && m.hi - m.lo <= 3600) assert(r.day === 10 && r.audit.example != null, r.id)
}
assert.deepEqual(Array.from(scene('395.0').linkup.segment), [33514, 36592])
assert.equal(scene('394.0').audit.offset.hi, 314)
assert.equal(scene('394.1').audit.offset.lo, 177)
assert.equal(scene('400.3').model.hi, 50461)
elements.fourth.onclick()
assert.equal(elements.results.children.length, 48)
elements.fourthgain.onclick()
assert.equal(elements.results.children.length, 6)
console.log('48 fiches vérifiées, 6 simulations supplémentaires et 42 fenêtres encore larges.')

const fifth = fourth.filter((r) => r.connection)
assert.equal(fifth.length, 42)
assert.equal(fifth.filter((r) => r.reading).length, 33)
for (const r of fifth) {
  const [lo, hi] = r.connection.previous,
    m = r.model ?? r
  assert(hi - lo > 3600 && lo <= m.lo && m.hi <= hi && r.connection.text.length > 60, r.id)
  if (!r.follow && m.hi - m.lo <= 3600) assert(r.day === 12 && r.audit.example != null, r.id)
}
elements.fifth.onclick()
assert.equal(elements.results.children.length, 42)
elements.fifthgain.onclick()
assert.equal(elements.results.children.length, 3)
assert(find('11', '07:51', 'Benjamin', '1').includes('Ch. 402.0'))
assert(!find('11', '07:48', 'Benjamin', '1').includes('Ch. 402.0'))
assert.equal(scene('402.0').model.hi, 7 * 3600 + 51 * 60 + 23)
assert.equal(scene('393.0').model.lo, scene('392.1').model.lo + scene('392.1').reading.min + 19)
for (const [id, n] of [
  ['382.3', 6],
  ['393.3', 4],
  ['373.0', 3],
  ['402.0', 2],
]) {
  elements.origin.value = 'event-' + id
  elements.originTime.value = '00:00'
  elements.originTime.oninput()
  assert.equal(elements.projection.children.length, n)
  if (id !== '402.0') assert(elements.projection.children[0].textContent.startsWith('J−1'))
}
assert.equal(scene('395.0').reading.clock.at(-1)[1], scene('398.0').model.hi)
console.log('42 scènes, 3 simulations du J12, 39 plages ouvertes. Quatre repères locaux vérifiés.')

const sixth = fifth.filter((r) => r.follow)
assert.equal(sixth.length, 39)
assert.equal(sixth.filter((r) => r.reading).length, 32)
for (const r of sixth) {
  const [lo, hi] = r.follow.previous,
    m = r.model ?? r
  assert(hi - lo > 3600 && lo <= m.lo && m.hi <= hi && r.follow.text.length > 60, r.id)
  assert.equal(!!r.follow.extra, !r.witness && m.hi - m.lo <= 3600, r.id)
}
elements.sixth.onclick()
assert.equal(elements.results.children.length, 39)
elements.sixthgain.onclick()
assert.equal(elements.results.children.length, 5)
assert.equal(scene('393.0').model.hi + scene('393.0').reading.min, scene('393.1').follow.cash[1])
assert.equal(scene('393.1').model.lo + 111 + 60, scene('393.3').follow.join[0])
assert.equal(scene('394.1').model.hi + 10, scene('393.2').witness.previous[1])
assert.equal(scene('393.2').model.hi - scene('392.2').model.hi, 81)
for (const delay of ['0', '10', '30', 'open']) {
  elements.delay.value = delay
  elements.delay.onchange()
  assert.equal(elements.delayed.children.length, 5)
  assert.equal(
    elements.delayed.children.filter((e) => e.textContent.includes('plus d’une heure')).length,
    ['0', '10'].includes(delay) ? 0 : 5,
  )
}
console.log('39 fiches contrôlées, 5 simulations liées au J10 et 34 plages encore larges.')

const seventh = sixth.filter((r) => r.witness)
assert.equal(seventh.length, 34)
assert.equal(seventh.filter((r) => r.witness.cue).length, 27)
for (const r of seventh) {
  const [lo, hi] = r.witness.previous,
    m = r.model ?? r
  assert(hi - lo > 3600 && lo <= m.lo && m.hi <= hi && r.witness.text.length > 60, r.id)
  assert.equal(!!r.witness.strike, !r.interval && m.hi - m.lo <= 3600, r.id)
  const cue = r.witness.cue
  if (!cue) continue
  assert(
    cue.lines.some(([name, l, u]) => name === cue.title && l === 0 && u === 0),
    r.id,
  )
  elements.origin.value = 'cue-' + r.id
  elements.originTime.value = '23:50'
  elements.originTime.oninput()
  assert.equal(elements.projection.children.length, 2 + cue.lines.length)
  for (const [name, l, u] of cue.lines) assert(name && l <= u, r.id)
  if (r.id === '397.0')
    assert(elements.projection.children.at(-1).textContent.includes('J+1 00:05'))
}
elements.seventh.onclick()
assert.equal(elements.results.children.length, 34)
elements.seventhgain.onclick()
assert.equal(elements.results.children.length, 2)
assert.equal(scene('393.2').reading.clock[3][1], scene('393.3').model.hi)
assert.equal(scene('393.2').audit.example - scene('392.2').audit.example, 110)
assert(scene('393.2').audit.example + 38 < scene('393.3').audit.example)
console.log('34 fiches, 27 repères relatifs, 2 simulations avant la reprise des 32 plages larges.')

const eighth = seventh.filter((r) => r.interval)
elements.eighth.onclick()
assert.equal(elements.results.children.length, 32)
assert.equal(eighth.filter((r) => r.reading).length, 25)
for (const r of eighth) {
  const { previous, text, cue } = r.interval
  const m = r.model ?? r
  assert(previous[0] <= m.lo && m.hi <= previous[1] && text.length > 80, r.id)
  const v = r.anchorCheck
  assert(
    v.previous[1] - v.previous[0] > 3600 &&
      v.previous[0] <= m.lo &&
      v.previous[1] >= m.hi &&
      v.text.length > 80,
    r.id,
  )
  for (const [name, l, h] of [...(v.parts ?? []), ...(v.times ?? [])])
    assert(name && Number.isInteger(l) && l <= h && h < 86400, r.id)
  if (!cue) continue
  elements.origin.value = 'cue-' + r.id
  elements.originTime.value = '00:00'
  elements.originTime.oninput()
  assert.equal(elements.projection.children.length, 2 + cue.lines.length)
  for (const [name, l, h] of cue.lines) assert(name && l <= h, r.id)
}
elements.simulate.checked = true
assert(find('11', '07:48', 'Butch', '1').includes('Ch. 402.0'))
assert(!find('11', '07:47', 'Butch', '1').includes('Ch. 402.0'))
assert(find('11', '07:53', 'Benjamin', '1').includes('Ch. 402.0'))
assert(!find('11', '07:54', 'Benjamin', '1').includes('Ch. 402.0'))
assert.equal(scene('402.0').hi, 31800)
assert.equal(scene('402.0').overlap.previous[0], 22026)
assert.equal(scene('389.3').interval.bells[0][0], 43291)
assert.equal(scene('389.3').interval.bells[0][1], 43337)
assert.equal(scene('386.1').reading.total, '54–85 s')
assert.equal(scene('377.2').interval.variant.join(','), '134,202')
assert(find('12', '', 'Phinks', '5').includes('Ch. 406.0'))
console.log(
  '32 fiches contrôlées, 25 passages de Livres et 7 nouveaux calculs relatifs. 31 plages avant la passe suivante.',
)
const inventory = scene('404.0')
assert.equal(inventory.lo, 13 * 3600)
assert.equal(inventory.hi, 86399)
assert.equal(inventory.model.lo, 47028)
assert.equal(inventory.model.hi, 50277)
assert(inventory.anchorCheck.times[2][2] - inventory.model.lo > 3600)
assert(!find('11', '13:02', 'Zhang Lei', '1').includes('Ch. 404.0'))
assert(find('11', '13:04', 'Zhang Lei', '1').includes('Ch. 404.0'))
assert(!find('11', '13:58', 'Zhang Lei', '1').includes('Ch. 404.0'))
elements.simulate.checked = false
assert(find('11', '13:58', 'Zhang Lei', '1').includes('Ch. 404.0'))
assert.equal(scene('382.0').morning.previous[1], 43199)
assert.equal(scene('382.6').model.hi, scene('382.3').model.hi + 1)
assert.equal(scene('405.1').day, 12)
assert.equal(
  eighth.filter((r) => (r.sync?.previous[1] ?? r.model?.hi) < r.anchorCheck.previous[1]).length,
  6,
)
elements.sync.onclick()
assert.equal(elements.results.children.length, 31)
const batch31 = catalogue.filter((r) => r.sync)
assert.equal(batch31.filter((r) => r.reading).length, 25)
for (const r of batch31) {
  const { previous, parts, times, text } = r.sync
  assert(previous[1] - previous[0] > 3600 && text.length > 90, r.id)
  for (const [name, l, h] of [...parts, ...times])
    assert(
      name && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
      r.id,
    )
}
const salkov = scene('386.7')
assert.equal(salkov.lo, 0)
assert.equal(salkov.hi, 86399)
assert.equal(salkov.model.lo, 34871)
assert.equal(salkov.model.hi, 37038)
assert(salkov.audit.example >= scene('386.6').audit.example + scene('386.6').reading.max)
assert(salkov.audit.example + salkov.reading.max <= scene('388.0').audit.example)
elements.simulate.checked = true
for (const [time, yes] of [
  ['09:40', false],
  ['09:41', true],
  ['10:17', true],
  ['10:18', false],
])
  assert.equal(find('9', time, 'Salkov', '1').includes('Ch. 386.7'), yes, time)
elements.simulate.checked = false
// An undated scene is searchable without a time, never at every minute.
assert(find('9', '', 'Salkov', '1', 'unknown').includes('Ch. 386.7'))
assert(!find('9', '09:56', 'Salkov', '1').includes('Ch. 386.7'))
console.log('31 scènes vérifiées, 30 plages avant la passe suivante.')
elements.montage.onclick()
assert.equal(elements.results.children.length, 30)
const batch30 = catalogue.filter((r) => r.montage)
assert.equal(batch30.filter((r) => r.reading).length, 24)
for (const r of batch30) {
  const { previous, parts, times, text, source } = r.montage,
    m = r.model ?? r
  assert(source && text.length > 90 && previous[1] - previous[0] > 3600, r.id)
  assert(previous[0] <= m.lo && m.hi <= previous[1], r.id)
  assert(parts.length + times.length, r.id)
  for (const [name, l, h] of [...parts, ...times])
    assert(
      name && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
      r.id,
    )
}
elements.montagegain.onclick()
assert.equal(elements.results.children.length, 3)
const toll = scene('371.1'),
  tomb = scene('371.2'),
  bed = scene('382.4')
assert(toll.model.lo >= scene('371.0').lo + scene('371.0').reading.min)
assert.equal(toll.model.hi + toll.reading.min + 13, tomb.model.hi)
assert(toll.audit.example + toll.reading.max + 20 <= tomb.audit.example)
assert.equal(tomb.model.hi + tomb.reading.min + 30, scene('372.0').lo + 59)
assert(toll.model.hi < 36000)
assert.equal(bed.model.hi + bed.reading.min, scene('382.5').lo)
assert.equal(bed.lo, 0)
assert.equal(tomb.hi, 86399)
assert.equal(toll.hi, 86399)
elements.simulate.checked = true
for (const [id, when, yes] of [
  ['371.1', '09:47', true],
  ['371.1', '09:46', false],
  ['371.2', '09:49', true],
  ['371.2', '09:48', false],
  ['382.4', '19:29', false],
  ['382.4', '19:30', true],
  ['382.4', '19:59', true],
  ['382.4', '20:00', false],
]) {
  const r = scene(id)
  assert.equal(
    find(String(r.day), when, '', r.tier, 'montagegain').includes('Ch. ' + id),
    yes,
    id + ' ' + when,
  )
}
elements.simulate.checked = false
assert(!find('2', '09:51').includes('Ch. 371.1'))
assert(!find('2', '09:57').includes('Ch. 371.2'))
console.log('30 fiches contrôlées, 3 scénarios conditionnels et 27 plages encore larges.')
elements.overlap.onclick()
assert.equal(elements.results.children.length, 27)
const batch27 = catalogue.filter((r) => r.overlap)
assert.equal(batch27.filter((r) => r.overlap.source.includes('directe')).length, 11)
assert.equal(batch27.filter((r) => r.reading).length, 21)
for (const { id, overlap: v } of batch27) {
  assert(
    v.previous[1] - v.previous[0] > 3600 && v.text.length > 90 && v.parts.length + v.times.length,
    id,
  )
  for (const [label, l, h] of [...v.parts, ...v.times])
    assert(label && Number.isInteger(l) && Number.isInteger(h) && l <= h, id)
  for (const [, l, h] of v.times) assert(l >= 0 && h < 86400, id)
}
assert.deepEqual([...scene('402.0').overlap.times.at(-1).slice(1)], [26324, 28103])
assert.equal(scene('402.0').model.lo, 26324)
assert.deepEqual([...scene('382.2').overlap.parts[0].slice(1)], [15, 24])
for (const [minute, ok] of [
  ['07:17', false],
  ['07:18', true],
  ['07:51', true],
])
  assert.equal(find('11', minute, '', '1', 'overlap').includes('Ch. 402.0'), ok)
elements.simulate.checked = false
assert(find('11', '07:17', '', '1', 'overlap').includes('Ch. 402.0'))
console.log('27 recoupements, 26 plages encore larges sous hypothèses.')
elements.routes26.onclick()
assert.equal(elements.results.children.length, 26)
const batch26 = catalogue.filter((r) => r.routeCheck)
assert.equal(batch26.filter((r) => r.reading).length, 21)
for (const r of batch26) {
  const v = r.routeCheck
  assert(
    v.previous[1] - v.previous[0] > 3600 && v.text.length > 90 && v.parts.length + v.times.length,
    r.id,
  )
  for (const [label, l, h] of [...v.parts, ...v.times])
    assert(
      label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
      r.id,
    )
}
elements.routesgain.onclick()
assert.equal(elements.results.children.length, 3)
const cake26 = scene('389.3'),
  meeting26 = scene('389.4'),
  tyson26 = scene('375.0')
assert.equal(cake26.model.lo, scene('389.2').model.lo + scene('389.2').reading.min)
assert.equal(cake26.model.hi + cake26.reading.min + 30, meeting26.model.hi)
assert.equal(meeting26.model.hi + meeting26.reading.min, scene('401.0').lo)
assert(cake26.audit.example + cake26.reading.max + 30 <= meeting26.audit.example)
assert(meeting26.audit.example + meeting26.reading.max <= scene('401.0').lo)
assert.equal(tyson26.model.hi + tyson26.reading.min + 60 + 60, 9 * 3600)
for (const r of [cake26, meeting26, tyson26]) {
  assert.equal(r.reading.clock.length, r.reading.lines.length)
  for (const [l, h] of r.reading.clock)
    assert(r.model.lo <= l && l <= h && h <= r.model.hi + r.reading.min, r.id)
}
for (const [id, t, word, ok] of [
  ['375.0', '08:41', 'Tyson', true],
  ['375.0', '08:40', 'Tyson', false],
  ['389.3', '11:33', 'pétarades', false],
  ['389.3', '11:34', 'pétarades', true],
  ['389.4', '11:42', 'dernières consignes', true],
  ['389.4', '11:46', 'dernières consignes', false],
]) {
  assert.equal(
    find(String(scene(id).day), t, word, '1', 'routesgain').includes('Ch. ' + id),
    ok,
    id + ' ' + t,
  )
}
elements.simulate.checked = false
assert(!find('10', '11:34', 'pétarades', '1').includes('Ch. 389.3'))
console.log('26 scènes contrôlées, 3 simulations supplémentaires, 23 plages encore larges.')
elements.batch23.onclick()
assert.equal(elements.results.children.length, 23)
const batch23 = catalogue.filter((r) => r.branch)
assert.equal(batch23.filter((r) => r.reading).length, 18)
for (const r of batch23) {
  const v = r.branch
  assert(
    v.previous[1] - v.previous[0] > 3600 &&
      v.source &&
      v.text.length > 90 &&
      v.parts.length + v.times.length,
    r.id,
  )
  for (const [label, l, h] of [...v.parts, ...v.times])
    assert(
      label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
      r.id,
    )
}
elements.split23.onclick()
assert.equal(elements.results.children.length, 2)
const table23 = scene('377.1'),
  trio23 = scene('377.2'),
  warehouse23 = scene('378.1')
assert.equal(table23.model.lo + table23.reading.max + 945, warehouse23.model.lo)
assert.equal(table23.model.hi + table23.reading.min + 60, warehouse23.model.hi)
assert.equal(trio23.model.lo, table23.model.lo + table23.reading.max)
assert.equal(trio23.model.hi + 30, warehouse23.model.hi)
assert(trio23.reading.clock.at(-1)[1] < scene('380.7').lo)
for (const r of [table23, trio23]) {
  assert.equal(r.day, 3)
  assert.equal(r.model.day, 4)
  assert.equal(r.reading.clock.length, r.reading.lines.length)
  for (const [l, h] of r.reading.clock)
    assert(l <= h && l >= r.model.lo && h <= r.model.hi + r.reading.max, r.id)
  assert(find('4', '09:38', '', '5', 'split23').includes('Ch. ' + r.id))
  assert(!find('3', '', '', '5', 'split23').includes('Ch. ' + r.id))
}
assert(!find('4', '09:13', '', '5', 'split23').length)
assert(!find('4', '10:00', '', '5', 'split23').length)
elements.simulate.checked = false
assert.equal(find('3', '', '', '5', 'split23').length, 2)
assert.equal(find('4', '', '', '5', 'split23').length, 0)
console.log('23 scènes vérifiées, 2 variantes au J4 et 21 fenêtres restantes.')
elements.batch21.onclick()
assert.equal(elements.results.children.length, 21)
const batch21 = catalogue.filter((r) => r.morning)
assert.equal(batch21.filter((r) => r.reading).length, 16)
for (const r of batch21) {
  const v = r.morning
  assert(
    v.previous[1] - v.previous[0] > 3600 &&
      v.source &&
      v.text.length > 90 &&
      v.parts.length + v.times.length,
    r.id,
  )
  for (const [label, l, h] of [...v.parts, ...v.times])
    assert(
      label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
      r.id,
    )
}
elements.royal21.onclick()
assert.equal(elements.results.children.length, 5)
const royal21 = ['382.0', '382.1', '382.2', '382.3', '382.6'].map(scene)
for (const [i, r] of royal21.entries()) {
  const [fixed, selected, drift] = r.morning.times
  assert.equal(r.model.lo, selected[1])
  assert.equal(r.model.hi, selected[2])
  assert(
    drift[1] <= selected[1] &&
      selected[1] <= fixed[1] &&
      fixed[2] <= selected[2] &&
      selected[2] <= drift[2],
  )
  assert(drift[2] - drift[1] > 3600 && selected[2] - selected[1] <= 3600)
  assert(r.morning.previous[0] <= drift[1] && drift[2] <= r.morning.previous[1])
  if (i) assert.equal(r.audit.example - royal21[i - 1].audit.example, [0, 105, 562, 22, 0][i])
  for (const [lo, hi] of r.reading.clock ?? [])
    assert(r.model.lo <= lo && lo <= hi && hi <= r.model.hi + r.reading.max, r.id)
}
assert.equal(royal21[4].model.lo, 9 * 3600)
assert.equal(royal21[3].model.hi, royal21[2].model.hi + 32)
assert(!find('8', '08:59', 'Kurapika', '1', 'royal21').length)
assert(find('8', '09:00', 'Kurapika', '1', 'royal21').includes('Ch. 382.6'))
assert(!find('8', '09:55', '', '1', 'royal21').length)
elements.simulate.checked = false
assert(!find('8', '09:00', 'Kurapika', '1', 'royal21').length)
elements.batch16.onclick()
assert.equal(elements.results.children.length, 16)
elements.gain16.onclick()
assert.equal(elements.results.children.length, 2)
const batch16 = catalogue.filter((r) => r.cuts)
assert.equal(batch16.filter((r) => r.reading).length, 11)
for (const r of batch16) {
  assert(r.cuts.previous[1] - r.cuts.previous[0] > 3600)
  assert(r.cuts.parts.length + r.cuts.times.length)
  for (const [label, l, h] of [...r.cuts.parts, ...r.cuts.times])
    assert(
      label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
      r.id,
    )
}
for (const [id, next] of [
  ['377.0', '377.1'],
  ['386.1', '386.2'],
]) {
  const r = scene(id),
    n = scene(next)
  const [, a, b] = r.cuts.parts.at(-1)
  assert.equal(r.model.lo + b, n.model.lo)
  assert.equal(r.model.hi + a, n.model.hi)
  assert(r.audit.example + a <= n.audit.example && n.audit.example <= r.audit.example + b)
  const [, short, long] = r.cuts.times
  assert(short[2] - short[1] <= 3600 && long[2] - long[1] > 3600)
}
assert.equal(scene('377.0').day, 3)
assert.equal(scene('377.0').model.day, 4)
console.log('16 scènes vérifiées, 2 raccords conditionnels avant la passe suivante.')
const beats = scene('386.1').cuts.beats
assert.equal(beats[0][1], scene('386.1').model.lo)
assert.equal(beats.at(-1)[2], scene('386.2').model.hi)
assert.equal(scene('377.0').reading.clock.at(-1)[0], scene('377.1').model.lo)
elements.simulate.checked = true
assert(find('9', '09:56', 'remerciement', '2', 'gain16').includes('Ch. 386.1'))
assert(!find('9', '09:56', 'Salut', '2', 'gain16').length)
elements.simulate.checked = false
assert(!find('9', '09:56', 'remerciement', '2', 'gain16').length)
elements.batch14.onclick()
assert.equal(elements.results.children.length, 14)
elements.gain14.onclick()
assert.equal(elements.results.children.length, 1)
const batch14 = catalogue.filter((r) => r.review14)
assert.equal(batch14.filter((r) => r.reading).length, 9)
for (const r of batch14) {
  const v = r.review14
  assert(
    v.previous[1] - v.previous[0] > 3600 &&
      v.source &&
      v.text.length > 90 &&
      v.parts.length + v.times.length,
    r.id,
  )
  for (const [label, l, h] of [...v.parts, ...v.times])
    assert(
      label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
      r.id,
    )
}
elements.sweep.value = '11:45'
for (const margin of [0, 5, 15, 30]) {
  elements.margin.value = String(margin)
  elements.margin.onchange()
  for (const id of ['405.0', '405.1', '406.0']) {
    const row = scene(id).review14.times[[0, 5, 15, 30].indexOf(margin)]
    const output = elements.backward.children.find((p) =>
      p.textContent.includes(id + ' · '),
    ).textContent
    for (const t of row.slice(1))
      assert(output.includes(new Date(t * 1000).toISOString().slice(11, t % 60 ? 19 : 16)), output)
    assert.equal(row[2] - row[1] <= 3600, margin <= 5)
  }
}
elements.simulate.checked = true
assert(find('12', '10:04', 'Beyond', '1', 'gain14').includes('Ch. 412.2'))
assert(!find('12', '10:05', 'Beyond', '1', 'gain14').length)
elements.simulate.checked = false
assert(!find('12', '10:04', 'Beyond', '1', 'gain14').length)
console.log('14 fiches vérifiées, un raccord avant la passe suivante.')
elements.batch13.onclick()
assert.equal(elements.results.children.length, 13)
elements.gain13.onclick()
assert.equal(elements.results.children.length, 1)
const batch13 = catalogue.filter((r) => r.review13)
assert.equal(batch13.filter((r) => r.reading).length, 9)
for (const r of batch13) {
  const v = r.review13
  assert(
    v.previous[1] - v.previous[0] > 3600 &&
      v.source &&
      v.text.length > 90 &&
      v.parts.length + v.times.length,
    r.id,
  )
  for (const [label, l, h] of [...v.parts, ...v.times])
    assert(
      label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
      r.id,
    )
}
const room302 = scene('378.0'),
  test302 = room302.review13
const [departure, begin, end, order, finish, report, interview, arrival] = test302.witness.map(
  (x) => x[1],
)
const within13 = (x, l, h) => assert(l <= x && x <= h, [l, x, h].join(' '))
within13(departure, ...scene('377.1').branch.times[0].slice(1))
within13(arrival - departure, ...scene('377.1').branch.parts[0].slice(1))
within13(begin - departure, 120, 180)
within13(end - begin, room302.reading.min, room302.reading.max)
within13(finish - order, ...test302.parts[2].slice(1))
within13(interview - report, ...test302.parts[3].slice(1))
within13(scene('380.0').audit.example - interview, 129, 1319)
assert(end < order && finish < report && finish < arrival)
for (const [id, t] of [
  ['378.0', begin],
  ['379.1', interview],
  ['378.1', arrival],
])
  within13(t, scene(id).model.lo, scene(id).model.hi)
assert.equal(room302.model.lo, 33680)
assert.equal(room302.model.hi, 35451)
assert.equal(test302.times.at(-1)[1], 0)
assert.equal(room302.reading.clock.at(-1)[1], scene('379.1').model.hi - 63)
elements.simulate.checked = true
assert(!find('4', '09:20', 'Morena', '3', 'gain13').length)
assert(find('4', '09:23', 'Morena', '3', 'gain13').includes('Ch. 378.0'))
assert(!find('4', '09:53', 'Morena', '3', 'gain13').length)
elements.simulate.checked = false
assert(find('4', '07:00', 'Morena', '3', 'gain13').includes('Ch. 378.0'))
console.log('13 scènes contrôlées, une hypothèse au J4 et 12 fenêtres encore larges.')

elements.batch12.onclick()
assert.equal(elements.results.children.length, 12)
const batch12 = catalogue.filter((r) => r.review12)
assert.equal(batch12.filter((r) => r.reading).length, 8)
for (const r of batch12) {
  const v = r.review12
  assert(v.previous[1] - v.previous[0] > 3600 && v.source && v.text.length > 90, r.id)
  assert(v.parts.length + v.times.length)
  for (const [label, l, h] of [...v.parts, ...v.times])
    assert(label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400, r.id)
}
assert.equal(scene('373.1').reading.total, '8–37 s')
assert.equal(scene('373.2').audit.offset.lo, 38)
assert.equal(scene('373.2').audit.offset.hi, 91)
assert.equal(scene('373.0').connection.projection.lines[1][1], 8)
assert.equal(scene('373.0').connection.projection.lines[1][2], 37)
elements.sweep.value = '11:45'
elements.margin.value = '15'
function testLinked(pin, time) {
  elements.pin12.value = pin
  elements.time12.value = time
  elements.time12.oninput()
  return elements.linked12.children.map((p) => p.textContent)
}
const all12 = testLinked('', '')
assert.equal(all12.length, 6)
assert(all12[0].startsWith('09:00 – 10:07:36'))
assert(all12[5].startsWith('09:51:53 – 11:01:08'))
const office12 = testLinked('office', '10:16')
assert(office12[0].startsWith('09:00 – 09:52:22'))
assert(office12[1].startsWith('09:00:04 – 09:52:54'))
assert(office12[5].startsWith('10:20:40 – 10:32:29'))
assert(testLinked('play', '10:00')[5].startsWith('10:29:17'))
assert(testLinked('look', '10:00')[5].startsWith('10:28:45'))
assert(testLinked('maze', '10:00')[0].includes('09:31:42'))
assert(testLinked('office', '08:59')[0].includes('incompatible'))
assert(testLinked('maze', '')[0].includes('Indiquez'))
assert.deepEqual(testLinked('', ''), all12)
console.log('12 scènes vérifiées, contraintes croisées du J12 et séquence de la 1002 contrôlées.')

assert.equal(catalogue.filter((r) => r.second12).length, 12)
for (const r of batch12) {
  const { parts, times } = r.second12
  assert(parts.length + times.length > 0)
  for (const [label, l, h] of [...parts, ...times])
    assert(label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400, r.id)
}
assert.equal(find('2', '14:00', 'Camilla', '1', 'batch12').length, 3)
assert.equal(find('2', '19:00', 'Camilla', '1', 'batch12').length, 0)
assert.deepEqual(Array.from(scene('373.0').second12.parts[0].slice(1)), [105, 324])
assert.deepEqual(Array.from(scene('404.2').second12.times[0].slice(1)), [13500, 15659])
assert.deepEqual(Array.from(scene('404.2').second12.times[1].slice(1)), [12780, 16379])
assert.equal(scene('406.0').second12.parts[2][1], 2340)
assert.equal(scene('406.0').second12.times[2][2], 42952)
assert(all12[0].endsWith('09:33:48') && all12[1].endsWith('09:34:06'))
assert(all12[5].endsWith('10:26:30'))
console.log('Deuxième lecture des 12 scènes et horaires de la 1001 vérifiés.')

assert.equal(catalogue.filter((r) => r.third12).length, 12)
for (const r of batch12) {
  const { source, text, parts, times } = r.third12
  assert(source && text && parts.length + times.length, r.id)
  for (const [label, l, h] of [...parts, ...times])
    assert(label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400, r.id)
}
elements.origin.value = 'post-373'
elements.originTime.value = '15:00'
elements.origin.onchange()
const postLines = elements.projection.children.map((p) => p.textContent)
assert.equal(postLines.length, 11)
assert(postLines[1].startsWith('14:55:10 – 14:58:28'))
assert(postLines[9].startsWith('15:00:30 – 15:01:01'))
elements.lynch12.checked = true
const afterLynch = testLinked('', '')
assert.equal(afterLynch[0], all12[0])
assert.equal(afterLynch[1], all12[1])
assert(afterLynch[5].startsWith('09:56 – 11:01:08'))
assert(testLinked('maze', '09:55')[0].includes('incompatible'))
elements.sweep.value = '11:56'
elements.lynch12.onchange()
assert.equal(elements.linked12.children.length, 0)
assert(elements.backward.textContent.includes('insuffisant'))
elements.sweep.value = '11:45'
elements.lynch12.checked = false
assert.deepEqual(testLinked('', ''), all12)
console.log('Troisième lecture des 12 scènes, tir au poste et dialogue sur Lynch vérifiés.')

assert.equal(catalogue.filter((r) => r.fourth12).length, 12)
for (const r of batch12) {
  const { source, text, parts, times } = r.fourth12
  assert(source && text && parts.length + times.length, r.id)
  for (const [label, l, h] of [...parts, ...times])
    assert(label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400, r.id)
}
assert.deepEqual(Array.from(scene('395.0').connection.before), [411, 920])
assert(all12[2].startsWith('09:14:40 – 10:08:08'))
assert(testLinked('camera', '09:14')[2].startsWith('09:14:40 – 09:14:59'))
assert(testLinked('camera', '09:13')[0].includes('incompatible'))
assert(testLinked('camera', '10:09')[0].includes('incompatible'))
assert(testLinked('play', '10:08')[0].includes('incompatible'))
assert(testLinked('look', '10:08')[1].startsWith('10:08 – 10:08:08'))
elements.simulate.checked = true
assert(find('12', '10:07', '', '1', 'batch12').includes('Ch. 405.0'))
assert(!find('12', '10:08', '', '1', 'batch12').includes('Ch. 405.0'))
assert(find('12', '10:08', '', '1', 'batch12').includes('Ch. 405.1'))
assert(!find('12', '10:09', '', '1', 'batch12').includes('Ch. 405.1'))
elements.simulate.checked = false
assert(!find('12', '10:08', '', '1', 'batch12').includes('Ch. 405.1'))
assert(find('12', '', '', '1', 'batch12').includes('Ch. 405.1'))
console.log('Quatrième lecture vérifiée, caméra et casino contrôlés aux minutes limites.')

elements.next420.onclick()
assert.equal(elements.results.children.length, 61)
const next = catalogue.filter((r) => Number.parseInt(r.id) >= 407)
assert.equal(next.length, 61)
for (const r of next) {
  assert(r.sequence.text.length > 50, r.id)
  assert(r.sequence.url.includes('/hxh-' + r.id.split('.')[0] + '-'), r.id)
}
elements.game410.onclick()
assert.equal(elements.results.children.length, 5)
const turns = ['407.1', '408.0', '409.1', '409.0', '410.0'].map(scene)
for (const key of ['lo', 'hi']) {
  for (let i = 1; i < turns.length; i++) assert(turns[i-1].model[key] < turns[i].model[key])
  assert.equal(scene('416.3').model[key], scene('418.1').model[key])
}
const signal = scene('413.5').lo
assert(scene('408.0').model.hi < signal && scene('409.1').model.lo > signal)
assert(scene('415.9').hi < signal)
assert(scene('415.1').sequence.action.lo > scene('415.0').hi)
assert(!find('12','13:50','Babimyna','1','next420').includes('Ch. 415.1'))
assert(find('12','13:52','Babimyna','1','next420').includes('Ch. 415.1'))
assert(find('12','14:00','1013','1','next420').includes('Ch. 415.9'))
assert(!find('12','14:15','1013','1','next420').includes('Ch. 415.9'))
assert(!find('12','14:18','','2','game410').includes('Ch. 409.0'))
assert(find('12','14:19','','3','game410').includes('Ch. 409.0'))
assert(find('12','14:17','','1','next420').includes('Ch. 416.3'))
elements.simulate.checked = false
assert(!find('12','14:14','','','next420').includes('Ch. 409.0'))
assert(scene('409.0').links.some((l) => l.includes('409.1 → 409.0')))
console.log('61 scènes des chapitres 407 à 420, négociation et simultanéité du tir vérifiées.')

elements.replay61.onclick()
assert.equal(elements.results.children.length, 61)
for (const r of next) {
  const { lo, hi, example, note, previous } = r.replay
  assert(note.length > 50 && lo <= example && example <= hi, r.id)
  if (r.id !== '414.1') assert(previous[0] <= lo && hi <= previous[1], r.id)
}
for (const [a, b, low, high = Infinity] of replayEdges) {
  for (const key of ['lo', 'example', 'hi']) {
    const delay = scene(b).replay[key] - scene(a).replay[key]
    assert(delay >= low && delay <= high, [a, b, key, delay].join(' '))
  }
}
elements.narrow61.onclick()
assert.equal(elements.results.children.length, 23)
assert.equal(scene('411.3').replay.hi, 32400 - 64 - 60)
assert.equal(scene('417.3').replay.hi + 86, scene('417.1').replay.hi)
assert.equal(scene('418.0').replay.hi, 51290)
assert.equal(scene('420.3').replay.hi, 54774)
for (const id of ['416.3', '418.1']) {
  assert(find('12','14:25','','','replay61').includes('Ch. ' + id))
  assert(!find('12','14:26','','','replay61').includes('Ch. ' + id))
}
assert(find('12','15:12','','','replay61').includes('Ch. 420.3'))
assert(!find('12','15:13','','','replay61').includes('Ch. 420.3'))
elements.simulate.checked = false
assert(find('12','14:26','','','replay61').includes('Ch. 416.3'))
console.log('61 horaires croisés, 23 fenêtres réduites et exemples compatibles.')

const review43 = next.filter((r) => r.review43)
assert.equal(review43.length, 43)
const clock43 = new Map(next.map(({ id, day, replay: { lo, hi } }) => [id, { day, lo, hi, why: '' }]))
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
for (const [filter, count] of [['review43', 43], ['minute43', 3], ['open43', 40]]) {
  elements[filter].onclick()
  assert.equal(elements.results.children.length, count)
}
for (const [id, time] of [['414.3', '13:49'], ['414.1', '14:10'], ['415.5', '14:15']]) {
  assert(find('12', time, '', '1', 'minute43').includes('Ch. ' + id))
}
for (const r of review43) {
  elements.anchor43.value = r.id
  elements.anchor43.onchange()
  assert(elements.projection43.children.some((c) => c.textContent.startsWith(r.id + ' · ')), r.id)
}
elements.anchor43.value = '416.3'
elements.time43.value = '14:19'
elements.time43.oninput()
assert(elements.projection43.children.some((c) => c.textContent.startsWith('418.1 · 14:19 ·')))
elements.time43.value = '14:22'
elements.time43.oninput()
assert.match(elements.projection43.children[0].textContent, /incompatible/)
assert(!find('12', '14:22', '', '', 'review43').includes('Ch. 416.3'))
assert(find('12', '14:22', '', '', 'replay61').includes('Ch. 416.3'))
console.log('43 scènes vérifiées, 31 intervalles resserrés, 3 minutes isolées et 40 scènes ouvertes.')

const batch176 = catalogue.filter(r => r.refined)
assert.equal(batch176.length, 176)
const graph176 = runInNewContext('graph176', context)
const results176 = new Map(graph176.clocks.map(([id,day,lo,hi])=>[id,{day,lo,hi}]))
for (const [a,b,min,max=Infinity] of graph176.edges) {
  const x = results176.get(a), y = results176.get(b)
  assert.equal(x.day,y.day)
  for(const t of [v=>v.lo,v=>v.hi,v=>Math.floor((v.lo+v.hi)/2)]){
    const delay = t(y)-t(x)
    assert(min<=delay && delay<=max,a+' → '+b)
  }
}
for(const r of batch176){
  const x=r.refined, w=r.review43??r.replay??r.model??r
  assert(x.lo>=w.lo && x.hi<=w.hi && x.lo<=x.example && x.example<=x.hi,r.id)
  assert(x.note.length>55,r.id)
  assert.equal(x.gain,w.hi-w.lo-x.hi+x.lo,r.id)
  elements.anchor176.value=r.id
  elements.anchor176.onchange()
  assert(elements.project176.children.some(c=>c.textContent.includes('(repère)')),r.id)
}
for(const [id,n] of Object.entries({review176:176,priority176:7,gain176:64,minute176:6,open176:170,wide176:4})){
  elements[id].onclick()
  assert.equal(elements.results.children.length,n,id)
}
assert.deepEqual([...find('','','','','minute176')].sort(),['369.5','376.1','376.3','376.5','385.1','387.1'].map(id=>'Ch. '+id))
assert(!find('8','21:01','','','review176').includes('Ch. 385.1'))
assert(find('8','21:00','','','review176').includes('Ch. 385.1'))
assert(!find('2','14:59','','','priority176').includes('Ch. 373.0'))
assert(find('2','15:00','','','priority176').includes('Ch. 373.0'))
elements.anchor176.value='shot'
elements.time176.value='15:01'
elements.time176.oninput()
assert(elements.project176.children.some(c=>c.textContent.includes('Camilla tire sur Benjamin')))
elements.time176.value='13:00'
elements.time176.oninput()
assert.match(elements.project176.children[0].textContent,/incompatible/)
console.log('176 fiches contrôlées, 7 priorités, 64 gains, 6 minutes conditionnelles et 4 fenêtres au-delà d’une heure.')

const graph170 = runInNewContext('graph170', context)
const clocks170 = new Map(graph170.clocks.map(([id,day,lo,hi])=>[id,{day,lo,hi}]))
const batch170 = catalogue.filter(r=>r.detail170)
assert.equal(batch170.length,170)
for (const [a,b,min,max=Infinity] of graph170.edges) {
  const x = clocks170.get(a), y = clocks170.get(b)
  assert.equal(x.day,y.day)
  for(const t of [v=>v.lo,v=>v.hi,v=>Math.floor((v.lo+v.hi)/2)]){
    const delay = t(y)-t(x)
    assert(min<=delay && delay<=max,a+' → '+b)
  }
}
for (const r of batch170) {
  const w=r.detail170
  assert(w.note.length>55 && w.lo>=r.refined.lo && w.hi<=r.refined.hi,r.id)
  assert.equal(w.example,Math.floor((w.lo+w.hi)/2))
  assert.equal(w.gain,r.refined.hi-r.refined.lo-w.hi+w.lo,r.id)
  for(const id of [r.id,w.reference].filter(Boolean)){
    elements.anchor170.value=id
    elements.anchor170.onchange()
    assert(elements.project170.children.some(c=>c.textContent.includes('(repère)')),id)
  }
}
for(const [id,n] of Object.entries({review170:170,priority170:4,gain170:31,minute170:4,open170:166})){
  elements[id].onclick()
  assert.equal(elements.results.children.length,n,id)
}
assert.deepEqual([...find('','','','','minute170')].sort(),['369.4','385.2','385.3','387.2'].map(id=>'Ch. '+id))
assert.deepEqual([...find('','','','','priority170')].sort(),['373.0','373.1','373.2','404.2'].map(id=>'Ch. '+id))
assert(find('12','04:20','','','priority170').includes('Ch. 404.2'))
assert(!find('12','04:21','','','priority170').includes('Ch. 404.2'))
assert(find('12','04:21','','','priority176').includes('Ch. 404.2'))
assert(!find('8','21:04','','','minute170').includes('Ch. 387.2'))
elements.anchor170.value='shot'
elements.time170.value='15:01'
elements.time170.oninput()
assert(elements.project170.children.some(c=>c.textContent.includes('Camilla tire sur Benjamin')))
elements.time170.value='13:00'
elements.time170.oninput()
assert.match(elements.project170.children[0].textContent,/incompatible/)
console.log('170 fiches vérifiées, 31 gains sous hypothèses, 4 fiches dans une minute et 166 ouvertes.')
elements.time170.value='16:00'
elements.second170.checked=true
elements.second170.onchange()
const relative170 = elements.project170.children.map(c=>c.textContent).join(' ')
assert(relative170.includes('16:00:05 – 16:00:29 · Camilla rouvre les yeux'))
assert(relative170.includes('16:00:09 – 16:00:40 · 373.2'))
assert(relative170.includes('16:01:32 – 16:05 · Camilla tire sur Benjamin'))
elements.time170.value='16:00:15'
elements.time170.oninput()
assert(elements.project170.children.some(c=>c.textContent.includes('16:01:47 – 16:05:15')))

// Independently replay each assignment against the complete timing graph.
const cuts = JSON.parse(readFileSync(new URL('../../apps/web/src/lib/server/deckCuts.json', import.meta.url)))
assert.deepEqual(cuts.ids, ['410.0', '410.1', '415.8', '415.10', '417.1', '417.4'])
assert.equal(cuts.cases.length, 22)
for (let mask = 0; mask < 2 ** cuts.ids.length; mask++) {
  const rows = new Map(graph170.clocks.map(([id,day,lo,hi])=>[id,{day,lo,hi,why:''}]))
  const done = cuts.ids.filter((_, i) => mask & (1 << i))
  const pending = cuts.ids.filter(id => !done.includes(id))
  const match = cuts.cases.find(c => c.done.join() === done.join())
  const bounds = [...done.map(id=>[id,'420.3',0]), ...pending.map(id=>['420.3',id,1])]
  const simulate = () => propagate(rows, [...graph170.edges.map(([a,b,min,max])=>[a,b,min,max??Infinity]), ...bounds])
  if (!match) {
    assert.throws(simulate, /Intervalle impossible|Cycle temporel incompatible/)
    continue
  }
  simulate()
  assert.deepEqual(match.pending,pending)
  const {lo,hi} = rows.get('420.3')
  assert.deepEqual([match.lo,match.hi],[lo,hi],done.join())
}
console.log('64 combinaisons vérifiées, 22 compatibles avec la sortie sur le pont.')
