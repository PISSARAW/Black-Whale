import { beforeEach, describe, expect, it, vi } from 'vitest'
import { visiblePassengers, voyageEvents, worldAt } from './voyageReader'

const db = vi.hoisted(() => ({
  events: vi.fn(),
  passengers: vi.fn(),
  snapshot: vi.fn(),
}))
vi.mock('./db', () => ({
  prisma: {
    narrativeEvent: { findMany: db.events },
    character: { findMany: db.passengers },
  },
}))
vi.mock('./timeline', () => ({ timeline: { getWorldState: db.snapshot } }))
vi.mock('./character-visibility', () => ({
  publicCharacterWhere: (limit: number) => ({
    firstVisibleEvent: { chapter: { number: { lte: limit } } },
  }),
}))

describe('voyage reader', () => {
  beforeEach(() => vi.clearAllMocks())

  it('uses the chapter cap and suppresses a dossier whose identity is revealed later', async () => {
    const late = { id: 'later', sourceId: 'ch-393-bonolenov-kills-lynch' }
    const earlier = { id: 'earlier', sourceId: null }
    db.events.mockResolvedValue([earlier, late])
    expect(await voyageEvents(404)).toEqual([earlier])
    expect(db.events).toHaveBeenCalledWith({
      where: { occursOnBlackWhale: true, chapter: { number: { lte: 404 } } },
      include: { chapter: true },
      orderBy: [{ chapter: { number: 'asc' } }, { sequence: 'asc' }],
    })
    expect(await voyageEvents(405)).toEqual([earlier, late])
    expect(await voyageEvents()).toEqual([earlier, late])
  })

  it('uses the selected event as the snapshot key', async () => {
    const snapshot = { atEventId: 'chosen' }
    db.snapshot.mockResolvedValue(snapshot)
    expect(await worldAt({ id: 'chosen' })).toBe(snapshot)
    expect(db.snapshot).toHaveBeenCalledWith({ eventId: 'chosen' })
  })

  it('shares one visibility policy across database identifiers and catalogue slugs', async () => {
    expect(await visiblePassengers(undefined, 'slug')).toBeNull()
    expect(db.passengers).not.toHaveBeenCalled()
    db.passengers.mockResolvedValue([{ id: 'db-id', slug: 'character' }])
    expect(await visiblePassengers(390, 'id')).toEqual(new Set(['db-id']))
    expect(await visiblePassengers(390, 'slug')).toEqual(new Set(['character']))
    const [map, walk] = db.passengers.mock.calls
    expect(map[0].where).toEqual(walk[0].where)
    expect(map[0].select).toEqual({ id: true })
    expect(walk[0].select).toEqual({ slug: true })
  })
})
