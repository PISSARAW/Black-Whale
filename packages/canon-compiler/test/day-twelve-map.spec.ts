import { JUSTICE_HEARING } from '../src/scenes/chapter-410'
import { CHAPTER_416 } from '../src/scenes/chapter-416'
import { CHAPTER_417 } from '../src/scenes/chapter-417'
import { expect, it, vi } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import { loadCatalogue } from '../src/catalogue'
import { orderMapLegs, planMapTrajectory } from '../src/trajectory'
import { locateRemains } from '../src/identity/halkenburg'

const { characters } = loadCatalogue()
const route = (id: string) => characters.find((c) => c.id === id)!.mapTrajectory!

it('hands off in story order while preserving source IDs and explicit ends', () => {
  const plan = planMapTrajectory([
    { location: 'bureau', fromChapterId: 'ch-410.3' },
    { location: 'suite', fromChapterId: 'ch-411.1', untilChapterId: 'ch-413.4' },
    { location: 'suite', fromChapterId: 'ch-417.2' },
  ])
  const rows = plan.map((leg) => ({
    index: leg.index,
    locationId: leg.location,
    locationType: 'ROOM',
    certainty: leg.certainty,
    fromEventId: leg.from,
    untilEventId: leg.until?.chapterId ?? null,
  }))
  const order = new Map([
    ['ch-410.3', 166],
    ['ch-411.1', 125],
    ['ch-417.2', 162],
  ])
  expect(orderMapLegs(rows, plan, order).map((l) => [l.index, l.untilEventId])).toEqual([
    [1, 'ch-413.4'],
    [2, 'ch-410.3'],
    [0, null],
  ])
  expect(orderMapLegs(rows, plan, new Map())).toEqual(rows)
})

it('ends the biological route at the transfer and registers burial on that body alone', async () => {
  expect(route('prince-halkenburg').at(-1)?.untilChapterId).toBe('ch-403.1')
  expect(route('balsamilco-might').some((l) => l.location.endsWith('1009'))).toBe(true)
  const update = vi.fn(),
    upsert = vi.fn()
  const prisma = {
    narrativeEvent: { findFirst: async () => ({ id: 'burial' }) },
    location: { findUnique: async () => ({ id: 'rotunda' }) },
    presence: { update, upsert },
  } as unknown as PrismaClient
  await locateRemains(prisma, 'original-body')
  expect(update.mock.calls[0]![0].data.untilEventId).toBe('burial')
  expect(upsert.mock.calls[0]![0].create).toMatchObject({
    entityId: 'original-body',
    locationId: 'rotunda',
    fromEventId: 'burial',
    certainty: 'LAST_KNOWN',
  })
})

it('separates the missing princes, the escort and the report in 1007', () => {
  for (const id of ['prince-luzurus', 'rice'])
    expect(route(id).at(-1)?.untilChapterId).toBe('ch-414.2')
  expect(route('prince-zhanglei').at(-1)?.location).toBe('black-whale-unknown')
  expect(route('javietti').at(-1)?.location).toContain('1007')
  for (const id of ['prince-tyson', 'orau', 'giuliano', 'izunavi', 'himonce', 'madwig'])
    expect(route(id).find((l) => l.fromChapterId === 'ch-415.2')?.location).toBe(
      'tier-1-royal-residential-sector',
    )
})

it('does not pin the card table to a confirmed deck or backdate the abduction', () => {
  for (const id of ['morena-prudo', 'borksen', 'orarge', 'voconte', 'yokotani', 'gelato']) {
    const legs = route(id).filter((l) => l.location === 'tier-2-heilly-secret-hideout')
    expect(legs).toHaveLength(1)
    expect(legs[0]?.certainty).toBe('PROBABLE')
    expect(legs[0]?.fromChapterId).toBe(
      ['morena-prudo', 'borksen'].includes(id) ? 'ch-407.1' : 'ch-408.1',
    )
  }
})

it('records the four participants once and leaves the succession plan unlocated', () => {
  const hearing = JUSTICE_HEARING.scenes[0]!
  const { chapters, events } = loadCatalogue()
  const scene = chapters.find((c) => c.number === 410)!.timeline![2]!
  expect(hearing.event).toBe(events.find((e) => e.chapter === 410 && e.sequence === 3)?.title)
  expect(hearing.participants.map(([id]) => id)).toEqual(scene.charactersInvolved)
  expect(hearing.location).toBe('tier-2-ministry-of-justice')
  expect(
    route('prince-benjamin')
      .filter((l) => l.location === hearing.location)
      .map((l) => l.fromChapterId),
  ).toEqual(['ch-410.3'])
  expect(CHAPTER_417.scenes.at(-1)?.location).toBeUndefined()
  for (const chapter of [CHAPTER_416, CHAPTER_417])
    expect(
      chapter.scenes.flatMap((s) => s.moves ?? []).some((m) => m.slug === 'prince-benjamin'),
    ).toBe(false)
})
