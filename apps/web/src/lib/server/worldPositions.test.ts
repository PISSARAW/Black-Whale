import { describe, expect, it } from 'vitest'
import type { SpoilerFilteredWorld } from './spoilerWorld'
import type { TimelineEvent } from './mapPayload'
import type { PositionCatalogue } from './worldObservations'
import { readerReconstruction, readerPositions, projectPositions } from './worldPositions'

const world = {
  characters: ['furykov', 'loberry', 'belerainte'].map((slug) => ({ slug, id: 'id-' + slug })),
  bodies: ['furykov', 'loberry', 'belerainte'].map((slug) => ({
    id: slug,
    originalCharacterId: 'id-' + slug,
    bodyType: 'ORIGINAL',
  })),
  appearances: [],
} as unknown as SpoilerFilteredWorld
const locations = [{ id: 'room', slug: 'tier-1-royal-residential-sector-room-1014' }]
const selected = {
  chapter: { number: 369 },
  sourceId: 'ch-369-silent-majority-possesses-loberry',
} as TimelineEvent
const view = { selected, locations, maxChapter: 369 }

describe('ship reconstruction at the first Nen class', () => {
  it('distinguishes a witness from the two guards whose previous sightings are too distant', async () => {
    const rows = await readerPositions(world, view)
    expect(rows.map((r) => [r.bodyId, r.locationId, r.status, r.chapters])).toEqual([
      ['furykov', 'room', 'LAST_KNOWN', [369]],
      ['loberry', 'room', 'CONFIRMED', [369]],
      ['belerainte', 'room', 'LAST_KNOWN', [369]],
    ])
  })
  it('does not bridge the class interval even after chapter 370', async () => {
    const point = {
      ...view,
      selected: { ...selected, sourceId: 'ch-369-kurapika-asks-who-already-knows-nen' },
    }
    const early = await readerPositions(world, point)
    const late = await readerPositions(world, { ...point, maxChapter: 370 })
    expect(early[1]).toMatchObject({ status: 'LAST_KNOWN', chapters: [369] })
    expect(late[1]).toMatchObject({ status: 'LAST_KNOWN', chapters: [369] })
    expect(await readerPositions(world, { ...point, maxChapter: 368 })).toEqual([])
  })
  it('does not expose hidden rooms, disguised bodies or clones', async () => {
    expect(await readerPositions(world, { ...view, locations: [] })).toEqual([])
    const masked = {
      ...world,
      bodies: world.bodies.slice(0, 2).concat({ ...world.bodies[2]!, bodyType: 'CLONE' as const }),
      appearances: [{ entityId: 'loberry' }],
    } as SpoilerFilteredWorld
    expect((await readerPositions(masked, view)).map((r) => r.bodyId)).toEqual(['furykov'])
  })
})

const events = [1, 2, 3].map((sequence) => ({
  chapter: 369,
  sequence,
  title: String(sequence),
  id: 'event-' + sequence,
  occurredAt: { basis: 'stated' as const, hours: 21 },
}))
const leg = {
  fromChapterId: 'ch-369.2',
  location: locations[0]!.slug,
  presenceKind: 'SIGHTING' as const,
}
function resolve(
  legs: NonNullable<PositionCatalogue['characters'][number]['mapTrajectory']>,
  sequence = 2,
) {
  const data = { events, chapters: [], characters: [{ id: 'furykov', mapTrajectory: legs }] }
  return projectPositions(data, world, {
    ...view,
    locations: [...locations, { id: 'other', slug: 'other' }],
    selected: { ...selected, sourceId: 'event-' + sequence },
  })[0]
}
describe('projecting qualified trajectory evidence', () => {
  it('respects delayed disclosures for both selected scenes and supporting observations', () => {
    const hidden = 'ch-368-momoze-is-assassinated'
    const data = {
      events: events.map((e) => ({ ...e, chapter: 368, id: e.sequence === 2 ? hidden : e.id })),
      chapters: [],
      characters: [{ id: 'furykov', mapTrajectory: [{ ...leg, fromChapterId: 'ch-368.2' }] }],
    }
    const at = (sourceId: string, maxChapter: number) =>
      projectPositions(data, world, {
        ...view,
        maxChapter,
        selected: { ...selected, chapter: { ...selected.chapter, number: 368 }, sourceId },
      })
    expect(at(hidden, 371)).toEqual([])
    expect(at('event-3', 371)[0]?.status).toBe('UNKNOWN')
    expect(at(hidden, 372)[0]?.status).toBe('CONFIRMED')
  })
  it('keeps observations at the same event, even the final one', () => {
    const last = { ...leg, fromChapterId: 'ch-369.3' }
    expect(resolve([last, { ...last, location: 'other' }], 3)).toMatchObject({
      status: 'CONFLICT',
      locationId: null,
    })
    expect(resolve([last], 3)?.status).toBe('CONFIRMED')
    expect(resolve([last], 2)?.status).toBe('UNKNOWN')
  })
  it('does not interpolate across an unqualified change of route', () => {
    const first = { ...leg, fromChapterId: 'ch-369.1' }
    const last = { ...leg, fromChapterId: 'ch-369.3' }
    expect(resolve([first, last])?.status).toBe('PROBABLE')
    expect(
      resolve([first, { ...leg, presenceKind: undefined, location: 'other' }, last])?.status,
    ).toBe('UNKNOWN')
  })
  it('does not inherit map bounds, incomplete stays or unqualified sightings', () => {
    expect(resolve([{ ...leg, untilChapterId: 'ch-369.3' }], 3)?.status).toBe('POSSIBLE')
    expect(
      resolve([{ ...leg, presenceKind: 'CONTINUOUS', untilChapterId: 'ch-369.3' }], 3)?.status,
    ).toBe('CONFIRMED')
    expect(
      resolve([{ ...leg, presenceKind: 'CONTINUOUS', untilChapterId: 'ch-370' }])?.status,
    ).toBe('UNKNOWN')
    expect(resolve([{ ...leg, presenceKind: undefined }])?.status).toBe('UNKNOWN')
  })
})

it('limits route windows to the reader timeline and reports only witnessed Nen travel', async () => {
  const cast = {
    ...world,
    characters: [{ id: 'id-luini', slug: 'luini', canonicalName: 'Luini' }],
  } as unknown as SpoilerFilteredWorld
  const scene = {
    ...view,
    selected: {
      ...selected,
      chapter: { number: 379 },
      sourceId: 'ch-379-luini-escapes-the-tier-5-warehouse',
    },
    maxChapter: 379,
    allowedEvents: new Set([selected.sourceId!]),
  }
  const result = await readerReconstruction(cast, scene)
  expect(Object.keys(result.routeWindows)).toEqual([selected.sourceId])
  expect(result.nenEvents).toEqual([])
  const allowedEvents = new Set([scene.selected.sourceId])
  expect((await readerReconstruction(cast, { ...scene, allowedEvents })).nenEvents).toEqual([
    scene.selected.sourceId,
  ])
  expect((await readerReconstruction(world, { ...scene, allowedEvents })).nenEvents).toEqual([])
  expect(result.nenNotes).toMatchObject([
    { name: 'Luini', status: 'TRAVERSED', kind: 'TELEPORTATION' },
  ])
  expect((await readerReconstruction(world, scene)).nenNotes).toEqual([])
  expect((await readerReconstruction(cast, { ...scene, maxChapter: 378 })).nenNotes).toEqual([])
})
