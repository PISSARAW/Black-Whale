export function checkMontage({ elements, assert, catalogue, scene, find }) {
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
      find(String(r.day), when, { query: '', tier: r.tier, precision: 'montagegain' }).includes(
        'Ch. ' + id,
      ),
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
    assert.equal(
      find('11', minute, { query: '', tier: '1', precision: 'overlap' }).includes('Ch. 402.0'),
      ok,
    )
  elements.simulate.checked = false
  assert(find('11', '07:17', { query: '', tier: '1', precision: 'overlap' }).includes('Ch. 402.0'))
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
      find(String(scene(id).day), t, { query: word, tier: '1', precision: 'routesgain' }).includes(
        'Ch. ' + id,
      ),
      ok,
      id + ' ' + t,
    )
  }
  elements.simulate.checked = false
  assert(!find('10', '11:34', { query: 'pétarades', tier: '1' }).includes('Ch. 389.3'))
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
    assert(
      find('4', '09:38', { query: '', tier: '5', precision: 'split23' }).includes('Ch. ' + r.id),
    )
    assert(!find('3', '', { query: '', tier: '5', precision: 'split23' }).includes('Ch. ' + r.id))
  }
  assert(!find('4', '09:13', { query: '', tier: '5', precision: 'split23' }).length)
  assert(!find('4', '10:00', { query: '', tier: '5', precision: 'split23' }).length)
  elements.simulate.checked = false
  assert.equal(find('3', '', { query: '', tier: '5', precision: 'split23' }).length, 2)
  assert.equal(find('4', '', { query: '', tier: '5', precision: 'split23' }).length, 0)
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
  assert(!find('8', '08:59', { query: 'Kurapika', tier: '1', precision: 'royal21' }).length)
  assert(
    find('8', '09:00', { query: 'Kurapika', tier: '1', precision: 'royal21' }).includes(
      'Ch. 382.6',
    ),
  )
  assert(!find('8', '09:55', { query: '', tier: '1', precision: 'royal21' }).length)
  elements.simulate.checked = false
  assert(!find('8', '09:00', { query: 'Kurapika', tier: '1', precision: 'royal21' }).length)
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
}
