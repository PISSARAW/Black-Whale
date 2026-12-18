import { expect, it } from 'vitest'
import {
  buildWorldTimeline,
  nenTransits,
  positionAt,
  type NenCatalogue,
} from '@black-whale/world-model'
import { readDataFile } from './data-files'
import timing from './deckTiming.json'
import { deckReviews } from './deckReview'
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
  expect(deckNotes.size).toBe(223)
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
  expect(totals).toEqual({ CONFIRMED: 1, PROBABLE: 39, POSSIBLE: 130, LAST_KNOWN: 50, UNKNOWN: 4 })
  expect(at('prince-tserriednich').status).toBe('CONFIRMED')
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
  expect(at('mizaistom-nana').locationId).toBe('tier-3-central-police-station')
  expect(at('botobai-gigante').locationId).toBe('tier-3-observation-deck')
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
