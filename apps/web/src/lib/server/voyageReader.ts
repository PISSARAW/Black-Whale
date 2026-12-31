import { prisma } from './db'
import { timeline } from './timeline'
import { publicCharacterWhere } from './character-visibility'
import { readableEvent } from '@black-whale/archive/server/eventReveals'

/** The map and the walk share one event order, reveal policy and publication generation. */
export async function voyageEvents(limit?: number) {
  const events = await prisma.narrativeEvent.findMany({
    where: {
      occursOnBlackWhale: true,
      ...(limit === undefined ? {} : { chapter: { number: { lte: limit } } }),
    },
    orderBy: [{ chapter: { number: 'asc' } }, { sequence: 'asc' }],
    include: { chapter: true },
  })
  return events.filter((event) => readableEvent(event.sourceId, limit))
}

export type VoyageEvents = Awaited<ReturnType<typeof voyageEvents>>

/** Only a selected event from the reader's timeline can supply the snapshot key. */
export function worldAt(event: { id: string }) {
  return timeline.getWorldState({ eventId: event.id })
}

/** Database snapshots use ids, while the walk projects members into catalogue slugs. */
export async function visiblePassengers(limit: number | undefined, key: 'id' | 'slug') {
  if (limit === undefined) return null
  const where = await publicCharacterWhere(limit)
  if (key === 'id') {
    const rows = await prisma.character.findMany({ where, select: { id: true } })
    return new Set(rows.map((row) => row.id))
  }
  const rows = await prisma.character.findMany({ where, select: { slug: true } })
  return new Set(rows.map((row) => row.slug))
}
