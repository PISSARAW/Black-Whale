import './build.mjs'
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
assert.equal(find('', '').length, 255)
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
assert.equal(find('', '', '', '', 'wide').length, 161)
assert.equal(find('', '', '', '', 'reading').length, 138)
assert.equal(find('', '', '', '', 'model').length, 48)
elements.simulate.checked = true
assert.equal(find('', '', '', '', 'wide').length, 123)
assert(find('3', '01:28', 'Fugetsu').includes('Ch. 374.3'))
assert(!find('3', '01:34', 'Fugetsu').includes('Ch. 374.3'))
assert(!find('2', '09:40', '', '', 'model').includes('Ch. 370.1'))
elements.simulate.checked = false
assert(find('3', '01:34', 'Fugetsu').includes('Ch. 374.3'))
console.log('Simulations vérifiées, référence préservée.')
const catalogue = runInNewContext('data', context)
const scene = (id) => catalogue.find((r) => r.id === id)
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
