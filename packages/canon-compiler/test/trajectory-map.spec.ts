import { describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import type { Character, TrajectoryLeg } from '@black-whale/contracts'
import { EventIndex } from '../src/map/events'
import { LocationIndex } from '../src/map/locations'
import { syncTrajectory } from '../src/map/presences'
import { planMapTrajectory } from '../src/trajectory'

const sighting = {
  location: 'room-a',
  fromChapterId: 'ch-360.2',
  presenceKind: 'SIGHTING',
} as const
const next = { location: 'room-b', fromChapterId: 'ch-370' }

describe('legacy map projection', () => {
  it('keeps handoffs, declared ends and unbounded last positions independent of sightings', () => {
    expect(planMapTrajectory([sighting, next])[0]?.until).toEqual({
      chapterId: 'ch-370',
      exclusive: false,
    })
    expect(planMapTrajectory([{ ...sighting, untilChapterId: 'ch-361' }])[0]?.until).toEqual({
      chapterId: 'ch-361',
      exclusive: true,
    })
    expect(planMapTrajectory([sighting])[0]?.until).toBeNull()
  })

  it('rejects reversed continuous stays before writing, using ordinals rather than chapter numbers', async () => {
    const { write, upsert } = fixture()
    await expect(write('ch-360.2', 'ch-370')).rejects.toThrow('présence continue invalide')
    expect(upsert).not.toHaveBeenCalled()
  })

  it('accepts a flashback start in a later chapter and inclusive equal bounds', async () => {
    const { write, upsert } = fixture()
    await write('ch-370', 'ch-360.2')
    await write('ch-370', 'ch-370')
    expect(upsert).toHaveBeenCalledTimes(2)
  })
})

function fixture() {
  const events = [
    { id: 'later', sequence: 2, chapter: { number: 360 }, ordinal: 10 },
    { id: 'earlier', sequence: 1, chapter: { number: 370 }, ordinal: 5 },
  ]
  const upsert = vi.fn()
  const prisma = {
    chapter: { upsert: ({ where }: { where: { number: number } }) => ({ id: where.number }) },
    narrativeEvent: {
      findFirst: ({ where }: { where: { chapterId: number } }) =>
        events.find((event) => event.chapter.number === where.chapterId),
      findMany: () => [...events],
    },
    presence: { upsert, findUnique: vi.fn(), deleteMany: vi.fn() },
  } as unknown as PrismaClient
  const room = { id: 'a', slug: 'room-a', type: 'ROOM' }
  const locations = new LocationIndex(new Map([[room.slug, room]]))
  const world = { events: new EventIndex(prisma), locations, bodyId: 'body' }
  function write(fromChapterId: string, untilChapterId: string) {
    const leg: TrajectoryLeg = {
      location: room.slug,
      presenceKind: 'CONTINUOUS',
      fromChapterId,
      untilChapterId,
    }
    const entry = { id: 'actor', mapTrajectory: [leg] } as Character
    return syncTrajectory({ prisma, entry, world })
  }
  return { write, upsert }
}
