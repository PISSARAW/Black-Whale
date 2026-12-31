import { checkTimeRanges } from './check-time-ranges.mjs'

export function checkReviews(context) {
  const reviewed = checkAudit(context)
  checkReviewFilters(context)
  const secondPass = checkSecondPass(context, reviewed)
  checkOffsetExamples(context, secondPass)
  const third = checkPassages(context, secondPass)
  checkBackwardProjection(context)
  const fourth = checkLinkups(context, third)
  const fifth = checkConnections(context, fourth)
  const sixth = checkFollowups(context, fifth)
  const seventh = checkWitnesses(context, sixth)
  const eighth = checkIntervals(context, seventh)
  checkInventory(context, eighth)
  checkSynchronization(context)
}

function checkAuditTiming(assert, scene, r) {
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
}
function checkConnectionBounds(assert, r) {
  const [lo, hi] = r.connection.previous,
    m = r.model ?? r
  assert(hi - lo > 3600 && lo <= m.lo && m.hi <= hi && r.connection.text.length > 60, r.id)
  if (!r.follow && m.hi - m.lo <= 3600) assert(r.day === 12 && r.audit.example != null, r.id)
}
function checkWitnessCue(assert, elements, r) {
  const cue = r.witness.cue
  if (!cue) return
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
function checkAnchor(assert, r, m) {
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
}

function checkAudit({ assert, scene, catalogue }) {
  // Regression checks for the 123-scene review and its independent relative clocks.
  const reviewed = catalogue.filter((r) => r.audit)
  assert.equal(reviewed.length, 123)
  for (const r of reviewed) {
    checkAuditTiming(assert, scene, r)
    for (const p of r.audit.peers)
      for (const id of p.ids) {
        assert(scene(id).people.includes(p.person) && scene(id).day === r.day, r.id)
      }
  }
  return reviewed
}

function checkReviewFilters({ assert, scene, elements, find }) {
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
      assert.equal(find('', '', { query: '', tier: '', precision: filter }).length, n, filter)
    }
  }
  assert(find('2', '09:45', { query: 'Mushaho', tier: '1' }).includes('Ch. 371.0'))
  assert(!find('2', '09:46', { query: '', tier: '1' }).includes('Ch. 371.0'))
  assert(find('10', '13:30', { query: 'Tenftory', tier: '1' }).includes('Ch. 389.5'))
  assert(!find('10', '13:31', { query: 'Tenftory', tier: '1' }).includes('Ch. 389.5'))
  assert(find('12', '12:59', { query: 'Chrollo', tier: '3' }).includes('Ch. 406.2'))
  assert(!find('12', '13:00', { query: 'Chrollo', tier: '3' }).includes('Ch. 406.2'))
  assert(!find('10', '11:30', { query: '1007' }).includes('Ch. 389.1'))
  assert(find('10', '11:30', { query: 'Benjamin' }).includes('Ch. 389.1'))
  elements.reviewAll.onclick()
  assert.equal(elements.results.children.length, 123)
  assert(find('2', '10:00', { query: 'fermer les mains' }).includes('Ch. 371.0'))
  assert(!find('2', '09:45', { query: 'fermer les mains' }).includes('Ch. 371.0'))
  assert(!find('10', '13:30', { query: 'Lynch' }).includes('Ch. 390.5'))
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
}

function checkSecondPass({ assert, scene, elements }, reviewed) {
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
  return secondPass
}

function checkOffsetExamples({ assert, scene }, secondPass) {
  for (const r of secondPass) {
    const offset = r.audit.offset
    if (!r.model || !offset || r.audit.example == null) continue
    const difference = r.audit.example - (r.passage?.nExample ?? scene(offset.origin).audit.example)
    assert(offset.lo <= difference && difference <= offset.hi, r.id)
  }
  assert.equal(scene('400.3').linkup.previous[0], 13 * 3600 + 30 * 60 - 110)
  assert.equal(scene('400.3').model.lo - scene('400.2').model.lo, scene('400.2').reading.max + 600)
}

function checkPassages({ assert, scene, elements, find }, secondPass) {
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
  assert(find('12', '11:45', { query: 'Lynch', tier: '4' }).includes('Ch. 406.1'))
  assert(!find('12', '11:44', { query: 'Lynch', tier: '4' }).includes('Ch. 406.1'))
  elements.simulate.checked = false
  assert(!find('12', '11:45', { query: 'Lynch', tier: '4' }).includes('Ch. 406.1'))
  console.log(
    '59 fiches contrôlées, 11 simulations supplémentaires, 48 fenêtres avant la passe suivante.',
  )
  return third
}

function checkBackwardProjection({ assert, scene, elements }) {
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
}

function checkLinkups({ assert, scene, elements }, third) {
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
  return fourth
}

function checkConnections({ assert, scene, elements, find }, fourth) {
  const fifth = fourth.filter((r) => r.connection)
  assert.equal(fifth.length, 42)
  assert.equal(fifth.filter((r) => r.reading).length, 33)
  for (const r of fifth) {
    checkConnectionBounds(assert, r)
  }
  elements.fifth.onclick()
  assert.equal(elements.results.children.length, 42)
  elements.fifthgain.onclick()
  assert.equal(elements.results.children.length, 3)
  assert(find('11', '07:51', { query: 'Benjamin', tier: '1' }).includes('Ch. 402.0'))
  assert(!find('11', '07:48', { query: 'Benjamin', tier: '1' }).includes('Ch. 402.0'))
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
  console.log(
    '42 scènes, 3 simulations du J12, 39 plages ouvertes. Quatre repères locaux vérifiés.',
  )
  return fifth
}

function checkFollowups({ assert, scene, elements }, fifth) {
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
  return sixth
}

function checkWitnesses({ assert, scene, elements }, sixth) {
  const seventh = sixth.filter((r) => r.witness)
  assert.equal(seventh.length, 34)
  assert.equal(seventh.filter((r) => r.witness.cue).length, 27)
  for (const r of seventh) {
    const [lo, hi] = r.witness.previous,
      m = r.model ?? r
    assert(hi - lo > 3600 && lo <= m.lo && m.hi <= hi && r.witness.text.length > 60, r.id)
    assert.equal(!!r.witness.strike, !r.interval && m.hi - m.lo <= 3600, r.id)
    checkWitnessCue(assert, elements, r)
  }
  elements.seventh.onclick()
  assert.equal(elements.results.children.length, 34)
  elements.seventhgain.onclick()
  assert.equal(elements.results.children.length, 2)
  assert.equal(scene('393.2').reading.clock[3][1], scene('393.3').model.hi)
  assert.equal(scene('393.2').audit.example - scene('392.2').audit.example, 110)
  assert(scene('393.2').audit.example + 38 < scene('393.3').audit.example)
  console.log(
    '34 fiches, 27 repères relatifs, 2 simulations avant la reprise des 32 plages larges.',
  )
  return seventh
}

function checkIntervals({ assert, scene, elements, find }, seventh) {
  const eighth = seventh.filter((r) => r.interval)
  elements.eighth.onclick()
  assert.equal(elements.results.children.length, 32)
  assert.equal(eighth.filter((r) => r.reading).length, 25)
  for (const r of eighth) {
    const { previous, text, cue } = r.interval
    const m = r.model ?? r
    assert(previous[0] <= m.lo && m.hi <= previous[1] && text.length > 80, r.id)
    checkAnchor(assert, r, m)
    if (!cue) continue
    elements.origin.value = 'cue-' + r.id
    elements.originTime.value = '00:00'
    elements.originTime.oninput()
    assert.equal(elements.projection.children.length, 2 + cue.lines.length)
    for (const [name, l, h] of cue.lines) assert(name && l <= h, r.id)
  }
  elements.simulate.checked = true
  assert(find('11', '07:48', { query: 'Butch', tier: '1' }).includes('Ch. 402.0'))
  assert(!find('11', '07:47', { query: 'Butch', tier: '1' }).includes('Ch. 402.0'))
  assert(find('11', '07:53', { query: 'Benjamin', tier: '1' }).includes('Ch. 402.0'))
  assert(!find('11', '07:54', { query: 'Benjamin', tier: '1' }).includes('Ch. 402.0'))
  assert.equal(scene('402.0').hi, 31800)
  assert.equal(scene('402.0').overlap.previous[0], 22026)
  assert.equal(scene('389.3').interval.bells[0][0], 43291)
  assert.equal(scene('389.3').interval.bells[0][1], 43337)
  assert.equal(scene('386.1').reading.total, '54–85 s')
  assert.equal(scene('377.2').interval.variant.join(','), '134,202')
  assert(find('12', '', { query: 'Phinks', tier: '5' }).includes('Ch. 406.0'))
  console.log(
    '32 fiches contrôlées, 25 passages de Livres et 7 nouveaux calculs relatifs. 31 plages avant la passe suivante.',
  )
  return eighth
}

function checkInventory({ assert, scene, elements, find }, eighth) {
  const inventory = scene('404.0')
  assert.equal(inventory.lo, 13 * 3600)
  assert.equal(inventory.hi, 86399)
  assert.equal(inventory.model.lo, 47028)
  assert.equal(inventory.model.hi, 50277)
  assert(inventory.anchorCheck.times[2][2] - inventory.model.lo > 3600)
  assert(!find('11', '13:02', { query: 'Zhang Lei', tier: '1' }).includes('Ch. 404.0'))
  assert(find('11', '13:04', { query: 'Zhang Lei', tier: '1' }).includes('Ch. 404.0'))
  assert(!find('11', '13:58', { query: 'Zhang Lei', tier: '1' }).includes('Ch. 404.0'))
  elements.simulate.checked = false
  assert(find('11', '13:58', { query: 'Zhang Lei', tier: '1' }).includes('Ch. 404.0'))
  assert.equal(scene('382.0').morning.previous[1], 43199)
  assert.equal(scene('382.6').model.hi, scene('382.3').model.hi + 1)
  assert.equal(scene('405.1').day, 12)
  assert.equal(
    eighth.filter((r) => (r.sync?.previous[1] ?? r.model?.hi) < r.anchorCheck.previous[1]).length,
    6,
  )
}

function checkSynchronization({ assert, scene, elements, find, catalogue }) {
  elements.sync.onclick()
  assert.equal(elements.results.children.length, 31)
  const batch31 = catalogue.filter((r) => r.sync)
  assert.equal(batch31.filter((r) => r.reading).length, 25)
  for (const r of batch31) {
    const { previous, parts, times, text } = r.sync
    assert(previous[1] - previous[0] > 3600 && text.length > 90, r.id)
    checkTimeRanges(assert, r.id, { parts, times })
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
    assert.equal(find('9', time, { query: 'Salkov', tier: '1' }).includes('Ch. 386.7'), yes, time)
  elements.simulate.checked = false
  // An undated scene is searchable without a time, never at every minute.
  assert(find('9', '', { query: 'Salkov', tier: '1', precision: 'unknown' }).includes('Ch. 386.7'))
  assert(!find('9', '09:56', { query: 'Salkov', tier: '1' }).includes('Ch. 386.7'))
  console.log('31 scènes vérifiées, 30 plages avant la passe suivante.')
}
