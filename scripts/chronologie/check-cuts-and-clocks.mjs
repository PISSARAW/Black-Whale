import { replayEdges } from './replay61.mjs'
export function checkCutsAndClocks({ scene, assert, elements, find, catalogue }) {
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
  assert(
    find('9', '09:56', { query: 'remerciement', tier: '2', precision: 'gain16' }).includes(
      'Ch. 386.1',
    ),
  )
  assert(!find('9', '09:56', { query: 'Salut', tier: '2', precision: 'gain16' }).length)
  elements.simulate.checked = false
  assert(!find('9', '09:56', { query: 'remerciement', tier: '2', precision: 'gain16' }).length)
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
        assert(
          output.includes(new Date(t * 1000).toISOString().slice(11, t % 60 ? 19 : 16)),
          output,
        )
      assert.equal(row[2] - row[1] <= 3600, margin <= 5)
    }
  }
  elements.simulate.checked = true
  assert(
    find('12', '10:04', { query: 'Beyond', tier: '1', precision: 'gain14' }).includes('Ch. 412.2'),
  )
  assert(!find('12', '10:05', { query: 'Beyond', tier: '1', precision: 'gain14' }).length)
  elements.simulate.checked = false
  assert(!find('12', '10:04', { query: 'Beyond', tier: '1', precision: 'gain14' }).length)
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
  assert(!find('4', '09:20', { query: 'Morena', tier: '3', precision: 'gain13' }).length)
  assert(
    find('4', '09:23', { query: 'Morena', tier: '3', precision: 'gain13' }).includes('Ch. 378.0'),
  )
  assert(!find('4', '09:53', { query: 'Morena', tier: '3', precision: 'gain13' }).length)
  elements.simulate.checked = false
  assert(
    find('4', '07:00', { query: 'Morena', tier: '3', precision: 'gain13' }).includes('Ch. 378.0'),
  )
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
      assert(
        label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
        r.id,
      )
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
      assert(
        label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
        r.id,
      )
  }
  assert.equal(find('2', '14:00', { query: 'Camilla', tier: '1', precision: 'batch12' }).length, 3)
  assert.equal(find('2', '19:00', { query: 'Camilla', tier: '1', precision: 'batch12' }).length, 0)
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
      assert(
        label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
        r.id,
      )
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
      assert(
        label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400,
        r.id,
      )
  }
  assert.deepEqual(Array.from(scene('395.0').connection.before), [411, 920])
  assert(all12[2].startsWith('09:14:40 – 10:08:08'))
  assert(testLinked('camera', '09:14')[2].startsWith('09:14:40 – 09:14:59'))
  assert(testLinked('camera', '09:13')[0].includes('incompatible'))
  assert(testLinked('camera', '10:09')[0].includes('incompatible'))
  assert(testLinked('play', '10:08')[0].includes('incompatible'))
  assert(testLinked('look', '10:08')[1].startsWith('10:08 – 10:08:08'))
  elements.simulate.checked = true
  assert(find('12', '10:07', { query: '', tier: '1', precision: 'batch12' }).includes('Ch. 405.0'))
  assert(!find('12', '10:08', { query: '', tier: '1', precision: 'batch12' }).includes('Ch. 405.0'))
  assert(find('12', '10:08', { query: '', tier: '1', precision: 'batch12' }).includes('Ch. 405.1'))
  assert(!find('12', '10:09', { query: '', tier: '1', precision: 'batch12' }).includes('Ch. 405.1'))
  elements.simulate.checked = false
  assert(!find('12', '10:08', { query: '', tier: '1', precision: 'batch12' }).includes('Ch. 405.1'))
  assert(find('12', '', { query: '', tier: '1', precision: 'batch12' }).includes('Ch. 405.1'))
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
    for (let i = 1; i < turns.length; i++) assert(turns[i - 1].model[key] < turns[i].model[key])
    assert.equal(scene('416.3').model[key], scene('418.1').model[key])
  }
  const signal = scene('413.5').lo
  assert(scene('408.0').model.hi < signal && scene('409.1').model.lo > signal)
  assert(scene('415.9').hi < signal)
  assert(scene('415.1').sequence.action.lo > scene('415.0').hi)
  assert(
    !find('12', '13:50', { query: 'Babimyna', tier: '1', precision: 'next420' }).includes(
      'Ch. 415.1',
    ),
  )
  assert(
    find('12', '13:52', { query: 'Babimyna', tier: '1', precision: 'next420' }).includes(
      'Ch. 415.1',
    ),
  )
  assert(
    find('12', '14:00', { query: '1013', tier: '1', precision: 'next420' }).includes('Ch. 415.9'),
  )
  assert(
    !find('12', '14:15', { query: '1013', tier: '1', precision: 'next420' }).includes('Ch. 415.9'),
  )
  assert(!find('12', '14:18', { query: '', tier: '2', precision: 'game410' }).includes('Ch. 409.0'))
  assert(find('12', '14:19', { query: '', tier: '3', precision: 'game410' }).includes('Ch. 409.0'))
  assert(find('12', '14:17', { query: '', tier: '1', precision: 'next420' }).includes('Ch. 416.3'))
  elements.simulate.checked = false
  assert(!find('12', '14:14', { query: '', tier: '', precision: 'next420' }).includes('Ch. 409.0'))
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
    assert(find('12', '14:25', { precision: 'replay61' }).includes('Ch. ' + id))
    assert(!find('12', '14:26', { precision: 'replay61' }).includes('Ch. ' + id))
  }
  assert(find('12', '15:12', { precision: 'replay61' }).includes('Ch. 420.3'))
  assert(!find('12', '15:13', { precision: 'replay61' }).includes('Ch. 420.3'))
  elements.simulate.checked = false
  assert(find('12', '14:26', { precision: 'replay61' }).includes('Ch. 416.3'))
  console.log('61 horaires croisés, 23 fenêtres réduites et exemples compatibles.')
}
