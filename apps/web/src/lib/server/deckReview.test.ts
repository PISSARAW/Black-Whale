import { expect, it } from 'vitest'
import {
  buildWorldTimeline,
  nenTransits,
  positionAt,
  type NenCatalogue,
} from '@black-whale/world-model'
import { readDataFile } from './data-files'
import timing from './deckTiming.json'
import passages from './deckPassages.json'
import cuts from './deckCuts.json'
import { accessChecks, deckOrders, deckReviews } from './deckReview'
import { synchronizedPositions } from './synchronizedPositions'
import type { PositionCatalogue, RouteRecord } from './worldObservations'
import { positionVisual, reconstructedPositions } from '../components/map/projection/worldFilter'
import { readerPositions } from './worldPositions'
import type { SpoilerFilteredWorld } from './spoilerWorld'
import type { TimelineEvent } from './mapPayload'

type Person = RouteRecord & { aliases: string[]; sources: { chapterId: string }[] }
const characters = await readDataFile<Person[]>('characters/characters.json')
const events = await readDataFile<PositionCatalogue['events']>('events/events.json')
const chapters = await readDataFile<PositionCatalogue['chapters']>('chapters/chapters.json')
const abilities = await readDataFile<NenCatalogue['abilities']>('abilities/abilities.json')
const locations = (await readDataFile<{ id: string }[]>('locations/locations.json')).map(
  ({ id }) => ({ id, slug: id }),
)
const target = events.find((e) => e.chapter === 420 && e.sequence === 4)!
function sync(limit: number) {
  const base = buildWorldTimeline(events, {
    targetEventId: limit < 420 ? events[0]!.id : target.id,
    revealedThroughChapter: limit,
  })
  return synchronizedPositions(
    { events, characters, chapters, transits: nenTransits({ abilities, chapters }, limit) },
    base,
  )
}
const { timeline, index, deckNotes, deckEvent } = sync(420)
const at = (id: string) => positionAt(timeline, index.get(id) ?? [])
it('accounts for every body exactly once and only maps comparable places', () => {
  expect(deckEvent).toBe(target.id)
  expect(deckNotes.size).toBe(224)
  expect(new Set([...deckReviews.keys(), 'prince-tserriednich'])).toEqual(
    new Set(characters.map((p) => p.id)),
  )
  const totals: Record<string, number> = {}
  for (const { id } of characters) {
    const r = at(id)
    totals[r.status] = (totals[r.status] ?? 0) + 1
    const review = deckNotes.get(id)
    if (!review) continue
    if (!review.location) {
      expect(['UNKNOWN', 'LAST_KNOWN']).toContain(r.status)
      continue
    }
    expect(r.locationId).toBe(review.location)
    expect(locations.some((p) => p.id === r.locationId)).toBe(true)
    expect(r.sourceIds).toContain('characters/' + id)
    expect(r.status).toBe(
      review.kind === 'history'
        ? 'LAST_KNOWN'
        : review.kind === 'deduction'
          ? 'PROBABLE'
          : 'POSSIBLE',
    )
  }
  expect(totals).toEqual({ CONFIRMED: 1, PROBABLE: 42, POSSIBLE: 132, LAST_KNOWN: 46, UNKNOWN: 4 })
  expect(at('prince-tserriednich').status).toBe('CONFIRMED')
  expect(at('unma-room-woman-01')).toMatchObject({
    status: 'LAST_KNOWN',
    locationId: 'tier-1-queens-living-quarters-room-01',
  })
  expect(at('prince-woble').locationId).toBeNull()
  expect(at('prince-zhanglei')).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-2' })
  for (const id of ['prince-halkenburg', 'prince-momoze', 'prince-salesale', 'prince-kacho'])
    expect(at(id)).toMatchObject({
      status: 'PROBABLE',
      locationId: 'tier-1-princes-burial-chamber-rotunda',
    })
  expect(at('hisoka')).toMatchObject({ status: 'PROBABLE', locationId: 'tier-1' })
  for (const id of ['balsamilco-might', 'coventoba'])
    expect(at(id)).toMatchObject({
      status: 'POSSIBLE',
      locationId: 'tier-3',
    })
  for (const id of ['rice', 'prince-luzurus']) expect(at(id).status).toBe('LAST_KNOWN')
  expect(at('sarahell').locationId).toContain('1014')
  expect(at('musse').locationId).toContain('1002')
  expect(at('keni-wang').locationId).toBe('tier-5-cha-r-family-office')
  for (const [id, locationId] of [
    ['mizaistom-nana', 'tier-3-central-police-station'],
    ['botobai-gigante', 'tier-3-observation-deck'],
  ] as const) {
    expect(at(id)).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-2' })
    expect(at(id).sourceIds).toEqual(expect.arrayContaining(['409.0', '410.2']))
    expect(index.get(id)).toContainEqual(expect.objectContaining({ kind: 'sighting', locationId }))
  }
  expect(at('onior-longbao').status).toBe('POSSIBLE')
  for (const id of ['keni-wang', 'padaille']) expect(at(id).status).toBe('LAST_KNOWN')
})
it('never carries an inference onto the stairs, past a spoiler cap or into a later moment', () => {
  expect(sync(419).deckNotes.size).toBe(0)
  const future = { ...timeline.target, eventId: 'next' }
  const stairs = timeline.moments.find((m) => m.eventId === 'phase:420.3-0')!
  for (const m of [stairs, future]) {
    const t = { ...timeline, moments: [...timeline.moments, future], target: m }
    for (const rows of index.values()) {
      const original = rows.filter((o) => !o.sourceId.startsWith('deck-review-'))
      if (original.length !== rows.length)
        expect(positionAt(t, rows)).toEqual(positionAt(t, original))
    }
  }
})
it('keeps the Rabbit’s earlier references and the dated political post under Piyon', () => {
  expect(characters.some((c) => c.id === 'pyon')).toBe(false)
  const rabbit = characters.find((c) => c.id === 'piyon')!
  expect(rabbit.aliases).toEqual(['Pyon', 'Rabbit'])
  expect(rabbit.sources.map((s) => s.chapterId)).toEqual(
    expect.arrayContaining(['ch-340', 'ch-359', 'ch-380', 'ch-414']),
  )
  const rows = index.get('piyon')!
  const moment = timeline.moments.find(
    (m) => m.eventId === rows.find((o) => o.sourceId === '380.4')!.eventId,
  )!
  expect(positionAt({ ...timeline, target: moment }, rows)).toMatchObject({
    status: 'CONFIRMED',
    locationId: 'tier-3-political-ward',
  })
  expect(at('piyon').status).toBe('POSSIBLE')
})
it('shows reasons for markers and unplaced people without exposing the review on other scenes', async () => {
  const ids = [
    'hisoka',
    'keni-wang',
    'piyon',
    'beyond-netero',
    'prince-woble',
    'prince-tserriednich',
  ]
  const world = {
    characters: ids.map((slug) => ({ slug, id: slug })),
    bodies: ids.map((id) => ({ id, bodyType: 'ORIGINAL', originalCharacterId: id })),
    appearances: [],
  } as unknown as SpoilerFilteredWorld
  const selected = { chapter: { number: 420 }, sourceId: target.id } as TimelineEvent
  const view = { selected, maxChapter: 420, locations }
  const rows = await readerPositions(world, view)
  expect(reconstructedPositions(rows, 'POSSIBLE', true)?.map((p) => p.entityId)).toEqual(['piyon'])
  expect(
    positionVisual(
      rows.find((r) => r.bodyId === 'hisoka')!,
      'fr',
    ).detail,
  ).toContain('420.2')
  expect(rows.find((r) => r.bodyId === 'prince-woble')?.review).toContain('neveu')
  const earlier = await readerPositions(world, {
    ...view,
    selected: {
      ...selected,
      sourceId: events.find((e) => e.chapter === 420 && e.sequence === 3)!.id,
    },
  })
  expect(earlier.every((r) => !r.review)).toBe(true)
})

it('keeps reference and refined clocks separate and tests order on the shared graph', () => {
  const window = sync(420).sceneTimes.get('420.3')
  expect(window?.reference).toMatchObject({ lo: 51300, hi: 86399 })
  expect(window?.simulation).toMatchObject({ lo: 51840, hi: 53200 })
  expect(timing['417.3'].hi).toBeGreaterThan(timing['420.3'].lo)
  expect(timing['417.3'].minElapsed).toBe(32)
  expect(timing['415.10']).toMatchObject({ minElapsed: -660, maxElapsed: 700 })
  expect(timing['410.2'].maxElapsed).toBe(-500)
  expect(timing['420.2']).toMatchObject({ minElapsed: 15, maxElapsed: 300 })
})

it('separates the observed bodies from projections, assignments and later transfers', () => {
  function seen(id: string, ref: string) {
    return index.get(id)?.find((o) => o.sourceId === ref && o.kind === 'sighting')?.locationId
  }
  expect(seen('prince-kacho', '411.2')).toBeUndefined()
  expect(seen('prince-kacho', '413.0')).toBe('tier-1-princes-burial-chamber-rotunda')
  expect(
    sync(412)
      .index.get('prince-kacho')
      ?.some((o) => o.sourceId === '413.0'),
  ).toBe(false)
  expect(seen('prince-halkenburg', '417.3')).toBeUndefined()
  for (const id of ['balsamilco-might', 'coventoba']) {
    expect(seen(id, '417.3')).toBe('tier-1-royal-residential-sector-room-1001')
    expect(at(id).sourceIds).toContain('417.3')
  }
  expect(seen('momolly', '407.0')).toBe('tier-3')
  expect(seen('sarahell', '411.4')).toContain('1014')
  expect(seen('keni-wang', '405.3')).toBe('tier-5-cha-r-family-office')
  expect(seen('javietti', '415.7')).toContain('1007')
  expect(seen('famule', '415.7')).toBeUndefined()
  expect(seen('taler', '416.0')).toBe('tier-1-vvip-living-quarters')
})

it('keeps the banquet, theatre and body transfers historical at the deck', () => {
  for (const id of ['gantai', 'tamazo']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({ sourceId: '383.0', kind: 'sighting' }),
    )
    expect(at(id)).toMatchObject({ status: 'LAST_KNOWN', locationId: 'tier-1-banquet-hall' })
  }
  expect(at('kakin-announcer')).toMatchObject({
    status: 'LAST_KNOWN',
    locationId: 'tier-2-screening-room',
  })
  for (const id of ['theater-venue-announcer', 'misha-hao', 'silent-majority-user', 'prince-woble'])
    expect(at(id)).toMatchObject({ status: 'UNKNOWN', locationId: null })
  expect(at('vic')).toMatchObject({
    status: 'LAST_KNOWN',
    locationId: 'tier-5-cha-r-family-office',
  })
  expect(at('sumidori')).toMatchObject({
    status: 'LAST_KNOWN',
    locationId: 'tier-1-royal-residential-sector-room-1009',
  })
  expect(index.get('sumidori')?.some((o) => o.sourceId === '386.3' && o.kind === 'sighting')).toBe(
    false,
  )
  expect(at('hanzo')).toMatchObject({
    status: 'PROBABLE',
    locationId: 'tier-1-royal-residential-sector-room-1013',
  })
  expect(at('tassi')).toMatchObject({
    status: 'LAST_KNOWN',
    locationId: 'tier-2-heilly-secret-hideout',
  })
  expect(at('maizan')).toMatchObject({
    status: 'LAST_KNOWN',
    locationId: 'tier-2-heilly-secret-hideout',
  })
  expect(
    sync(394)
      .index.get('tassi')
      ?.some((o) => o.locationId === 'tier-2-heilly-secret-hideout'),
  ).toBe(false)
  expect(index.get('tassi')).toContainEqual(
    expect.objectContaining({
      eventId: 'phase:394.1-0',
      kind: 'deduction',
      locationId: 'tier-2-heilly-secret-hideout',
    }),
  )
})

it('bounds the escort before the deck without assigning a return room or an arrival at Justice', () => {
  expect(timing.gathered.minElapsed).toBe(229)
  expect(timing['417.1'].minElapsed + Math.floor(229 / 3)).toBe(14)
  expect(timing['417.4'].minElapsed).toBeLessThan(0)
  expect(timing['417.4'].maxElapsed).toBeGreaterThan(0)
  for (const id of [
    'maor',
    'longhi',
    'mizaurouno',
    'momiita',
    'giuliano',
    'izunavi',
    'madwig',
    'himonce',
  ])
    expect(at(id)).toMatchObject({
      status: 'PROBABLE',
      locationId: 'tier-1-royal-residential-sector',
    })
  for (const id of ['heisen', 'komiya'])
    expect(at(id)).toMatchObject({
      status: 'PROBABLE',
      locationId: 'tier-1-royal-residential-sector-room-1005',
    })
  expect(at('prince-benjamin')).toMatchObject({
    status: 'LAST_KNOWN',
    locationId: 'tier-1-royal-residential-sector-room-1001',
  })
  expect(at('tagenpaku').locationId).toContain('1009')
  const wake = index.get('danjin')?.filter((o) => o.sourceId === '418.2')
  expect(wake?.map((o) => o.eventId)).toEqual(['phase:418.2-0'])
  expect(at('danjin')).toMatchObject({
    status: 'POSSIBLE',
    locationId: 'tier-2-ministry-of-justice',
  })
  expect(wake?.[0]?.locationId).toContain('1004')
  expect(at('butch').status).toBe('LAST_KNOWN')
  expect(at('bharate')).toMatchObject({
    status: 'POSSIBLE',
    locationId: 'tier-1-royal-residential-sector',
  })
  expect(index.get('bharate')).toContainEqual(
    expect.objectContaining({ sourceId: '414.1', locationId: 'tier-1-royal-residential-sector' }),
  )
  expect(index.get('bharate')).toContainEqual(
    expect.objectContaining({
      sourceId: '414.2',
      kind: 'deduction',
      locationId: 'tier-1-royal-residential-sector',
    }),
  )
  expect(at('nadaasu').locationId).toContain('1005')
  expect(at('erikkusu').locationId).toContain('1005')
  expect(at('dogman').locationId).toBe('tier-3')
})

it('distinguishes residential confinement, the family office and the unmapped processing room', () => {
  for (const [id, status] of Object.entries({
    'prince-camilla': 'PROBABLE',
    mozbe: 'POSSIBLE',
    taler: 'POSSIBLE',
    fukataki: 'LAST_KNOWN',
    moswana: 'LAST_KNOWN',
  }))
    expect(at(id)).toMatchObject({ status, locationId: 'tier-1-vvip-living-quarters' })
  for (const id of ['daemon', 'quorolle', 'tevelares']) {
    expect(at(id)).toMatchObject({ status: 'LAST_KNOWN', locationId: 'black-whale-1' })
    expect(
      index
        .get(id)
        ?.filter((o) => o.sourceId === '405.4')
        .map((o) => o.locationId),
    ).toEqual(['black-whale-1'])
  }
  expect(at('cleapatro')).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-1-supreme-court' })
  expect(at('unma-hui-guo-rou')).toMatchObject({
    status: 'POSSIBLE',
    locationId: 'tier-1-queens-living-quarters-room-01',
  })
  expect(timing['405.4'].minElapsed).toBe(13487)
  expect(timing['416.0'].minElapsed).toBe(516)
})

it('separates Nen conditions from the current location of a body', () => {
  const hideout = 'tier-2-heilly-secret-hideout'
  for (const [id, sourceId] of [
    ['maizan', '393.3'],
    ['morena-prudo', '399.1'],
  ] as const) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId,
        locationId: hideout,
        kind: 'deduction',
        revealedAtChapter: 400,
      }),
    )
    expect(
      sync(399)
        .index.get(id)
        ?.some((o) => o.locationId === hideout),
    ).toBe(false)
  }
  expect(index.get('maizan')).toContainEqual(
    expect.objectContaining({
      sourceId: '393.3',
      locationId: 'tier-3-residential-room-3101',
      kind: 'sighting',
    }),
  )
  expect(deckNotes.get('maizan')?.historicalEvidence).toBe('deduction')
  for (const id of ['salkov', 'theta']) {
    expect(index.get(id)).toContainEqual(
      expect.objectContaining({
        sourceId: '418.3',
        kind: 'sighting',
        locationId: 'tier-1-royal-residential-sector-room-1004',
      }),
    )
    expect(at(id)).toMatchObject({
      status: 'PROBABLE',
      locationId: 'tier-1-royal-residential-sector-room-1004',
    })
  }
  expect(at('morena-prudo').status).toBe('POSSIBLE')
  expect(at('borksen').status).toBe('POSSIBLE')
  expect(timing['409.1'].minElapsed).toBe(269)
  expect(timing['410.0'].minElapsed).toBe(-242)
  expect(timing['420.3'].lo).toBeLessThan(14.5 * 3600)
  expect(timing['420.3'].hi).toBeGreaterThan(14.5 * 3600)
  expect(at('rihan')).toMatchObject({ status: 'POSSIBLE', locationId: 'tier-1' })
})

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
