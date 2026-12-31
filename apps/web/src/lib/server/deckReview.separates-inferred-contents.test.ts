import { expect, it } from 'vitest'
import { deckReviews } from './deckReview'
import { sync, timeline, index, at } from './deckReview.fixtures'

it('separates the inferred contents of the casket from the observed burial', () => {
  const rows = index.get('prince-halkenburg')
  expect(rows).toContainEqual(
    expect.objectContaining({ sourceId: '406.2', kind: 'deduction', locationId: 'tier-3' }),
  )
  expect(rows).toContainEqual(
    expect.objectContaining({
      sourceId: '413.0',
      kind: 'sighting',
      locationId: 'tier-1-princes-burial-chamber-rotunda',
    }),
  )
  expect(index.get('balsamilco-might')?.some((o) => o.sourceId === '406.2')).toBe(false)
  expect(index.get('sakata')).toContainEqual(
    expect.objectContaining({
      sourceId: '370.1',
      locationId: 'tier-1-royal-residential-sector-room-1014',
    }),
  )
  expect(deckReviews.get('vincent')?.zone).not.toEqual(deckReviews.get('sandra')?.zone)
})

it('keeps witnesses to a dropped knife outside 3101 and coin witnesses in 1003', () => {
  for (const id of ['hinrigh-biganduffno', 'keni-wang'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '394.0', locationId: 'tier-3-residential-standard' }),
    )
  expect(index.get('tassi')).toContainEqual(
    expect.objectContaining({ sourceId: '394.0', locationId: 'tier-3-residential-room-3101' }),
  )
  for (const id of ['tenftory', 'coventoba'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '404.0',
        locationId: 'tier-1-royal-residential-sector-room-1003',
      }),
    )
  expect(index.get('hinrigh-biganduffno')?.some((o) => o.sourceId === '406.0')).toBe(false)
})

it('separates the intercom witnesses from the body outside 1007', () => {
  for (const id of ['rice', 'basho', 'kanjidol', 'prince-luzurus'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '386.3',
        locationId: 'tier-1-royal-residential-sector-room-1007',
      }),
    )
})

it('locates the map meeting separately from the filmed pair and the cabin search', () => {
  for (const id of ['borksen', 'momolly', 'otocin', 'keni-wang', 'hinrigh-biganduffno'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '395.0', locationId: 'tier-3', kind: 'deduction' }),
    )
  for (const id of ['bille', 'perigord', 'matvere', 'mizuri', 'gipper'])
    expect(index.get(id)?.some((o) => o.sourceId === '395.0')).toBe(false)
})

it('keeps the ticket check separate from registration and the case of Fugetsu', () => {
  for (const id of ['illumi', 'kalluto-zoldyck', 'mizuri', 'botobai-gigante', 'mizaistom-nana'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '380.14', locationId: 'tier-3-observation-deck' }),
    )
  expect(index.get('mizuri')?.some((o) => o.sourceId === '380.13')).toBe(false)
})

it('locates the speakers at the distribution of the list without moving the targets', () => {
  for (const id of ['morena-prudo', 'sodom', 'matvere', 'orarge', 'yokotani'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '394.1',
        locationId: 'tier-2-heilly-secret-hideout',
        kind: 'deduction',
      }),
    )
  for (const id of ['borksen', 'momolly', 'otocin', 'gipper', 'mizuri'])
    expect(index.get(id)?.some((o) => o.sourceId === '394.1')).toBe(false)
})

it('distinguishes proposed accommodation from occupation and guard assignments', () => {
  for (const id of ['illumi', 'kalluto-zoldyck']) {
    expect(at(id)).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-3-residential-units' })
    expect(
      index
        .get(id)
        ?.filter((o) => o.locationId === 'tier-3-residential-units' && o.kind === 'sighting'),
    ).toEqual([])
  }
  expect(at('ginta').locationId).toBe('tier-3-central-police-station')
  expect(at('peuckert')).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-1' })
  expect(index.get('peuckert')).toContainEqual(
    expect.objectContaining({ sourceId: '402.0', kind: 'sighting', locationId: 'tier-1' }),
  )
  expect(at('steiner').locationId).toBe('tier-2-ministry-of-justice')
  expect(at('machi-komacine').status).toBe('LAST_KNOWN')
})

it('distinguishes diners, attackers and the source of a meal delivery', () => {
  for (const id of ['tsudonke', 'feitan-portor'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '380.1', locationId: 'tier-5-cha-r-family-office' }),
    )
  expect(index.get('perigord')).toContainEqual(
    expect.objectContaining({ sourceId: '390.3', locationId: 'tier-3' }),
  )
  expect(index.get('bille')?.some((o) => o.sourceId === '390.3')).toBe(false)
  for (const id of ['bille', 'perigord'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '390.4', locationId: 'tier-3' }),
    )
  expect(index.get('ittoku')?.some((o) => o.sourceId === '380.11')).toBe(false)
})

it('does not identify the massage attendant before the confrontation', () => {
  expect(
    sync(415)
      .index.get('fukataki')
      ?.some((o) => o.sourceId === '415.2'),
  ).toBe(false)
  expect(index.get('fukataki')).toContainEqual(
    expect.objectContaining({
      sourceId: '415.2',
      kind: 'deduction',
      revealedAtChapter: 416,
      locationId: 'tier-1-vvip-living-quarters',
    }),
  )
  expect(index.get('fukataki')).toContainEqual(
    expect.objectContaining({ sourceId: '416.0', kind: 'sighting' }),
  )
})

it('dates the off-duty group to the suicide and only reveals the report in 389', () => {
  const earlier = sync(388).index
  for (const id of ['gadeau', 'odessa', 'macne', 'scairt']) {
    expect(earlier.get(id)?.some((o) => o.sourceId === '386.3') ?? false).toBe(false)
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '386.3',
        kind: 'deduction',
        revealedAtChapter: 389,
        locationId: 'tier-1-royal-residential-sector-room-1007',
      }),
    )
    expect(index.get(id)?.some((o) => o.sourceId === '414.0')).toBe(false)
  }
})

it('keeps the guards monitoring Sumidori distinct from the later firing group', () => {
  for (const id of ['tagenpaku', 'guerimori', 'furichosefu', 'anesuto']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '386.2',
        kind: 'sighting',
        locationId: 'tier-1-royal-residential-sector-room-1009',
      }),
    )
    expect(index.get(id)?.some((o) => o.sourceId === '417.2')).toBe(false)
  }
  expect(at('tagenpaku').status).toBe('LAST_KNOWN')
})

it('places the transmitter demonstration before the crossings, without moving the receiver with it', () => {
  for (const id of [
    'hinrigh-biganduffno',
    'nobunaga-hazama',
    'feitan-portor',
    'phinks-magcub',
    'keni-wang',
  ])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '398.1', locationId: 'tier-3-residential-standard' }),
    )
  for (const id of ['feitan-portor', 'phinks-magcub'])
    expect(
      index
        .get(id)
        ?.some((o) => o.sourceId === '398.2' && o.locationId === 'tier-2-heilly-secret-hideout'),
    ).toBe(false)
})

it('places Scairt at the talisman handover on day 11 without identifying a day 12 victim', () => {
  for (const id of ['scairt', 'basho', 'kanjidol', 'prince-luzurus']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '402.0',
        kind: 'sighting',
        locationId: 'tier-1-royal-residential-sector-room-1007',
      }),
    )
  }
  expect(index.get('scairt')?.some((o) => o.sourceId === '414.0')).toBe(false)
})

it('separates projected bodies from witnesses and the destination of expulsion', () => {
  expect(
    sync(371)
      .index.get('tuffdy')
      ?.some((o) => o.sourceId === '368.1') ?? false,
  ).toBe(false)
  for (const [id, sourceId, locationId] of [
    ['tuffdy', '368.1', 'tier-1-royal-residential-sector'],
    ['hanzo', '372.0', 'tier-1-royal-residential-sector-room-1013'],
    ['yokotani', '399.1', 'tier-2-heilly-secret-hideout'],
  ] as const) {
    expect(
      index
        .get(id)
        ?.filter((o) => o.sourceId === sourceId)
        .map((o) => o.locationId),
    ).toEqual([locationId])
  }
  // The expulsion and the parallel view during Hinrigh’s retreat both show room 3101.
  expect(
    index
      .get('nobunaga-hazama')
      ?.filter((o) => o.sourceId === '399.1')
      .map((o) => [o.eventId, o.locationId]),
  ).toEqual([
    ['scene:399.1', 'tier-3-residential-room-3101'],
    ['phase:399.1-1', 'tier-3-residential-room-3101'],
  ])
  expect(index.get('hanzo')?.some((o) => o.locationId === 'tier-1-vip-jail')).toBe(false)
})

it('separates the origin of the arrow from the presumed target and maps the VVIP firing area', () => {
  for (const [id, sourceId, locationId, kind] of [
    ['balsamilco-might', '413.1', 'tier-1-royal-residential-sector-room-1009', 'sighting'],
    ['prince-benjamin', '413.1', 'tier-1-royal-residential-sector-room-1001', 'deduction'],
    ['prince-tserriednich', '419.1', 'tier-1-vvip-living-quarters', 'sighting'],
  ] as const) {
    expect(index.get(id)).toContainEqual(expect.objectContaining({ sourceId, locationId, kind }))
  }
  expect(
    index
      .get('prince-halkenburg')
      ?.some((o) => o.sourceId === '413.1' && o.locationId?.endsWith('1009')),
  ).toBe(false)
})

it('places Tyson in the corridor with Orau without identifying extra guards', () => {
  for (const id of ['prince-tyson', 'orau']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '415.6', locationId: 'tier-1-royal-residential-sector' }),
    )
  }
  for (const id of ['anzel', 'hyuga'])
    expect(index.get(id)?.some((o) => o.sourceId === '415.6' && o.kind === 'sighting')).not.toBe(
      true,
    )
})

it('separates the two crossings and the witnesses to the repaired wall', () => {
  const first = 'scene:398.2',
    second = 'phase:398.2-0'
  const hideout = 'tier-2-heilly-secret-hideout'
  const rank = (id: string) => timeline.moments.findIndex((m) => m.eventId === id)
  expect(rank(first)).toBeGreaterThanOrEqual(0)
  expect(rank(second)).toBeGreaterThan(rank(first))
  const wall = index.get('nobunaga-hazama')!.find((o) => o.sourceId === '398.3')!
  expect(index.get('hinrigh-biganduffno')).toContainEqual(
    expect.objectContaining({ eventId: second, locationId: hideout, kind: 'deduction' }),
  )
  expect(rank(wall.eventId)).toBeGreaterThan(rank(second))
  for (const id of ['nobunaga-hazama', 'phinks-magcub', 'feitan-portor']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ eventId: first, locationId: 'tier-3-residential-standard' }),
    )
  }
  expect(index.get('hinrigh-biganduffno')).toContainEqual(
    expect.objectContaining({ eventId: first, locationId: hideout }),
  )
  expect(index.get('nobunaga-hazama')).toContainEqual(
    expect.objectContaining({ eventId: second, locationId: hideout }),
  )
  for (const id of ['matvere', 'souffle', 'morena-prudo', 'voconte'])
    expect(index.get(id)?.some((o) => o.sourceId === '398.3')).not.toBe(true)
  for (const id of ['souffle', 'notre', 'dogman'])
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ eventId: 'phase:394.1-1', locationId: hideout, kind: 'deduction' }),
    )
})
