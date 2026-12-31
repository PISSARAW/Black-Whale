import { expect, it } from 'vitest'
import { readDataFile } from './data-files'
import timing from './deckTiming.json'
import passages from './deckPassages.json'
import cuts from './deckCuts.json'
import { accessChecks, deckOrders, deckReviews } from './deckReview'
import { sync, index, deckNotes, at } from './deckReview.fixtures'

it('distinguishes orders obeyed in 1005 from assignments and possible seals', () => {
  const sector = 'tier-1-royal-residential-sector'
  expect(at('pitakusu')).toMatchObject({ status: 'PROBABLE', locationId: sector + '-room-1005' })
  for (const id of ['beeta', 'ryubihhi'])
    expect(at(id)).toMatchObject({ status: 'PROBABLE', locationId: sector })
  for (const id of ['nadaasu', 'erikkusu', 'zomeesa', 'muhahahasare'])
    expect(at(id)).toMatchObject({ status: 'POSSIBLE', locationId: sector + '-room-1005' })
  for (const id of ['ridge', 'basho', 'javietti', 'tenftory']) {
    expect(at(id)).toMatchObject({ status: 'POSSIBLE', locationId: sector })
    expect(deckNotes.get(id)?.refs.split(' ')).toContain('415.8')
  }
})

it('separates continued protection from a specific watch at the deck', () => {
  expect(at('shimanu')).toMatchObject({
    status: 'PROBABLE',
    locationId: 'tier-1-royal-residential-sector-room-1014',
  })
  expect(at('bill')).toMatchObject({ status: 'PROBABLE', locationId: 'tier-1' })
  for (const id of ['bill', 'shimanu']) {
    expect(at(id).sourceIds).toEqual(expect.arrayContaining(['411.5', '414.3']))
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '411.5', kind: 'sighting' }),
    )
  }
  expect(timing['415.10'].minElapsed).toBeLessThan(0)
  expect(timing['415.10'].maxElapsed).toBe(700)
  expect(timing['414.3'].minElapsed).toBe(2068)
  expect(timing['414.3'].maxElapsed).toBe(3458)
  expect(at('hashito').status).toBe('POSSIBLE')
  expect(at('prince-woble').status).toBe('UNKNOWN')
})

it('does not turn a proposed rotation or a past assignment into a current watch', () => {
  expect(at('saccho-kobayakawa')).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-1' })
  for (const id of ['kanzai', 'saiyu'])
    expect(at(id)).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-1-vvip-prison-beyond' })
  expect(timing['412.2'].minElapsed).toBe(15591)
  expect(at('orzny')).toMatchObject({
    status: 'POSSIBLE',
    locationId: 'tier-1-royal-residential-sector-room-1001',
  })
  for (const id of ['bachaem', 'ryoji', 'orarge', 'yokotani', 'mushaho'])
    expect(at(id).status).toBe('POSSIBLE')
  for (const id of ['sarahell', 'slakka', 'vict', 'butch']) expect(at(id).status).toBe('LAST_KNOWN')
})

it('separates the military report, the earlier crossing and the expected follow-up', () => {
  for (const id of ['chiyamasi', 'onior-longbao', 'prince-zhanglei']) {
    expect(
      index.get(id)?.some((o) => o.sourceId === '417.4' && o.kind === 'sighting') ?? false,
    ).toBe(false)
    expect(at(id).status).toBe('POSSIBLE')
    expect(at(id).sourceIds).toContain('417.4')
  }
  expect(at('chiyamasi').locationId).toBe('tier-3')
  expect(at('prince-zhanglei').locationId).toBe('tier-2')
  const reportRow = (id: string) => index.get(id)?.find((o) => o.sourceId === '417.4')
  expect(reportRow('chiyamasi')).toMatchObject({ kind: 'hint', locationId: 'tier-3' })
  expect(reportRow('prince-zhanglei')).toMatchObject({ kind: 'history', locationId: 'tier-2' })
  expect(reportRow('onior-longbao')).toBeUndefined()
  expect(
    sync(416)
      .index.get('prince-zhanglei')
      ?.some((o) => o.sourceId === '417.4'),
  ).toBe(false)
  const report = timing['417.4']
  const followUp = 15 * 60
  expect(report.lo + followUp).toBe(14 * 3600 + 38 * 60 + 40)
  expect(report.hi + followUp).toBe(14 * 3600 + 50 * 60 + 15)
  expect(report.minElapsed - followUp).toBeLessThan(0)
  expect(report.maxElapsed - followUp).toBeGreaterThan(0)
  expect(timing['417.5'].maxElapsed).toBeLessThan(0)
})

it('does not turn a remote instruction into a completed reassignment', () => {
  expect(timing['411.0'].lo).toBe(8 * 3600)
  expect(timing['411.1'].lo).toBe(timing['411.0'].lo)
  for (const id of ['nikoraurusu', 'shedule', 'yuhirai', 'kobihi']) {
    expect(at(id)).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-1' })
    expect(at(id).sourceIds).toEqual(expect.arrayContaining(['411.0', '411.1', '413.0']))
  }
})

it('separates the meeting on Tier 3 from the shared identification on Tier 4', () => {
  for (const id of ['hinrigh-biganduffno', 'zakuro-custard']) {
    const rows = index.get(id)!.filter((o) => o.sourceId === '406.1')
    expect(rows.map((o) => [o.eventId, o.locationId])).toEqual([
      ['scene:406.1', 'tier-3'],
      ['phase:406.1-0', 'tier-4'],
    ])
    expect(at(id)).toMatchObject({ status: 'LAST_KNOWN', locationId: 'tier-4' })
  }
  expect(at('lynch-fullbokko')).toMatchObject({ status: 'LAST_KNOWN', locationId: 'tier-4' })
  expect(
    sync(405)
      .index.get('zakuro-custard')
      ?.some((o) => o.sourceId === '406.1'),
  ).toBe(false)
})

it('bounds Seiko to the evacuation level without moving her daughter or her staff', () => {
  expect(timing['415.8']).toMatchObject({ minElapsed: -119, maxElapsed: 1870 })
  expect(at('seiko-hui-guo-rou')).toMatchObject({ status: 'PROBABLE', locationId: 'tier-1' })
  expect(at('prince-fugetsu').locationId).toBe('tier-2-ministry-of-justice')
  expect(at('bachaem').locationId).toBe('tier-1-royal-residential-sector')
  expect(at('ryoji').locationId).toBe('tier-1')
})

it('separates the 10:00 class from the earlier debate and later assignments', () => {
  const phase = 'phase:412.0-0'
  const { frames, index: morning } = sync(412)
  expect(sync(411).frames.has(phase)).toBe(false)
  expect(frames.get(phase)?.moment.time).toMatchObject({
    earliest: 262,
    latest: 262,
    basis: 'stated',
  })
  const returned = (id: string) => morning.get(id)?.find((o) => o.eventId === phase)
  expect(returned('kurapika')?.kind).toBe('sighting')
  expect(frames.get(phase)?.steps[0]?.people).toHaveLength(16)
  for (const id of ['sarahell', 'naipei', 'gipper', 'tenftory', 'satobi', 'danjin'])
    expect(returned(id)).toMatchObject({
      kind: 'deduction',
      locationId: 'tier-1-royal-residential-sector-room-1014',
    })
  for (const id of ['slakka', 'hashito', 'prince-woble', 'furykov', 'babimyna'])
    expect(returned(id)).toBeUndefined()
  expect(at('gipper').locationId).toBe('tier-1')
  expect(at('satobi').locationId).not.toContain('1014')
  expect(at('danjin').locationId).not.toContain('1014')
})

it('bounds negative evidence without locating missing people at the search', () => {
  for (const [id, review] of deckReviews) {
    for (const check of accessChecks(id)) expect(review.refs.split(' ')).toContain(check.scene)
  }
  for (const id of ['rice', 'prince-luzurus']) {
    expect(accessChecks(id)).toContainEqual(
      expect.objectContaining({ scene: '415.7', order: 'avant la sortie' }),
    )
    expect(index.get(id)?.some((o) => o.kind === 'sighting' && o.sourceId === '415.7')).toBe(false)
    expect(at(id).status).toBe('LAST_KNOWN')
  }
  expect(accessChecks('bachaem').find((c) => c.scene === '415.8')?.order).toBe('ordre incertain')
  expect(accessChecks('maizan').find((c) => c.scene === '410.1')?.order).toBe('ordre incertain')
  expect(
    index
      .get('ridge')
      ?.filter((o) => o.kind === 'sighting' && o.sourceId.startsWith('414.'))
      .map((o) => o.sourceId),
  ).toEqual(['414.1'])
})

it('dates the inter-tier deduction and keeps the return to the table separate', () => {
  const phase = 'phase:410.0-0'
  expect(sync(409).frames.has(phase)).toBe(false)
  const { frames } = sync(410)
  expect(frames.get(phase)?.steps[0]?.people.slice().sort()).toEqual([
    'gelato',
    'orarge',
    'voconte',
    'yokotani',
  ])
  expect(timing['409.0'].minElapsed).toBe(13)
  expect(timing['410.0'].minElapsed).toBe(-242)
  for (const id of ['morena-prudo', 'borksen', 'gelato', 'voconte', 'yokotani', 'orarge']) {
    const rows = index.get(id) ?? []
    expect(rows).toContainEqual(expect.objectContaining({ sourceId: '407.1', kind: 'hint' }))
    expect(rows).toContainEqual(
      expect.objectContaining({
        sourceId: '409.0',
        kind: 'deduction',
        locationId: 'tier-2-heilly-secret-hideout',
      }),
    )
    expect(rows).toContainEqual(expect.objectContaining({ eventId: phase, kind: 'deduction' }))
    expect(at(id).status).toBe('POSSIBLE')
  }
})

it('checks sight lines at corridor openings, not walking distances between suites', async () => {
  const plan = await readDataFile<{
    meta: { unit: string }
    doors: { a: string; b: string; at: [number, number] }[]
  }>('ship/blueprint.json')
  expect(plan.meta.unit).toBe('metre')
  const door = (n: number) =>
    plan.doors.find((d) => d.b === 'tier-1-royal-residential-approach-' + n)!
  for (const [a, b] of [
    [1002, 1004],
    [1004, 1006],
    [1007, 1009],
  ] as const) {
    const x = door(a),
      y = door(b)
    expect(x.a).toBe(y.a)
    expect(x.at[1]).toBe(y.at[1])
    expect(Math.abs(x.at[0] - y.at[0])).toBeCloseTo(6.68, 2)
  }
  expect(door(1004).a).not.toBe(door(1007).a)
})

it('anchors the interview at the ministry after the cut from suite 1010', () => {
  for (const id of ['kaiser', 'melody'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '400.1',
        kind: 'sighting',
        locationId: 'tier-2-ministry-of-justice',
      }),
    )
  for (const id of ['steiner', 'prince-fugetsu', 'prince-kacho'])
    expect(index.get(id)?.some((o) => o.sourceId === '400.1')).toBe(false)
})

it('separates the bedside scene from the crossing of escorts', () => {
  expect(index.get('melody')?.some((o) => o.sourceId === '400.2')).toBe(false)
  expect(index.get('prince-fugetsu')).toContainEqual(
    expect.objectContaining({
      sourceId: '400.2',
      locationId: 'tier-2-vip-witness-protection-area',
    }),
  )
  for (const id of ['melody', 'prince-fugetsu'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '400.3',
        kind: 'deduction',
        locationId: 'tier-2-ministry-of-justice',
      }),
    )
})

it('keeps the game independent of the military cut and respects the last possible second', () => {
  const early = 14 * 3600 + 24 * 60
  expect(deckOrders('borksen', early)).toHaveLength(4)
  expect(deckOrders('borksen', 52081)).toHaveLength(4)
  expect(deckOrders('borksen', 52082)).toHaveLength(2)
  expect(deckOrders('borksen', 52454)).toEqual([{ done: ['410.0', '410.1'], pending: [] }])
  expect(deckOrders('borksen', early - 1)).toEqual([])
  expect(deckOrders('borksen', 53201)).toEqual([])
})

it('requires both the spray and the search update before the shared report', () => {
  const options = deckOrders('chiyamasi', 51840)
  expect(options).toHaveLength(5)
  for (const order of options)
    if (order.done.includes('417.4')) expect(order.done).toEqual(['410.1', '417.1', '417.4'])
  expect(deckOrders('chiyamasi', 52500)).toHaveLength(2)
  expect(deckOrders('chiyamasi', 52515)).toHaveLength(1)
})

it('keeps the technical stair hypothesis local to the two continuing the search', () => {
  for (const id of ['feitan-portor', 'phinks-magcub']) {
    expect(at(id)).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-2' })
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '406.0', locationId: 'tier-4' }),
    )
  }
  for (const id of ['nobunaga-hazama', 'tajao'])
    expect(at(id)).toMatchObject({ status: 'LAST_KNOWN', locationId: 'tier-4' })
  expect(index.get('voconte')).toContainEqual(
    expect.objectContaining({
      eventId: 'phase:405.4-0',
      locationId: 'tier-2-heilly-secret-hideout',
    }),
  )
})

it('dates the military reports separately from the private and Nen crossings', () => {
  expect(passages.map(({ done, pending, lo, hi }) => ({ done, pending, lo, hi }))).toEqual(
    cuts.cases,
  )
  expect(Math.min(...passages.map((c) => c.stairToAlarm[0]!))).toBe(12241)
  expect(Math.min(...passages.map((c) => c.privateCrossingLowerBound))).toBe(540)
  expect(passages.filter((c) => c.gameToSearch[0]! > 0)).toHaveLength(5)
  expect(passages.filter((c) => c.gameToSearch[1]! < 0)).toHaveLength(6)
  expect(passages.filter((c) => c.reportToExit[1]! < 0)).toHaveLength(17)
  expect(passages.filter((c) => c.followUpToExit[1]! >= 0)).toHaveLength(1)
})

it('distinguishes a reported sleeper and an impersonation from direct sightings', () => {
  expect(index.get('prince-fugetsu')).toContainEqual(
    expect.objectContaining({ sourceId: '411.2', kind: 'deduction' }),
  )
  for (const [id, scene] of [
    ['prince-kacho', '411.2'],
    ['lynch-fullbokko', '393.0'],
    ['hisoka', '393.1'],
    ['prince-woble', '415.10'],
    ['prince-halkenburg', '417.3'],
  ] as const) {
    expect(index.get(id)?.some((o) => o.sourceId === scene && o.kind === 'sighting') ?? false).toBe(
      false,
    )
  }
})

it('records the relieved hospital team historically without moving Gel with the sample', () => {
  for (const id of ['cheadle-yorkshire', 'leorio-paradinight']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '404.2', kind: 'history', locationId: 'tier-3' }),
    )
  }
  expect(index.get('gel')?.some((o) => o.sourceId === '404.2')).toBe(false)
})

it('keeps the arrests and the escort separate from unobserved jail arrivals', () => {
  for (const id of ['sakata', 'hashito', 'loberry']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '371.0',
        locationId: 'tier-1-royal-residential-sector-room-1014',
      }),
    )
  }
  for (const id of ['ginta', 'botobai-gigante', 'illumi', 'kalluto-zoldyck']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '380.13', locationId: 'tier-3' }),
    )
  }
  for (const id of ['loberry', 'sayird', 'danjin', 'salkov', 'kanjidol']) {
    expect(
      index.get(id)?.some((o) => o.locationId === 'tier-1-vip-jail' && o.kind === 'sighting'),
    ).toBe(false)
  }
})
