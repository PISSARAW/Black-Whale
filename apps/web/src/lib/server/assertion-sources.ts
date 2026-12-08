import type { SubjectiveFact } from '@black-whale/domain'
import { prisma } from './db'

type AssertionReferences = {
  acquisitionEventId?: string
  evidenceEventId?: string
  sourceIds: readonly string[]
}

export function assertionReferences(assertion: SubjectiveFact): AssertionReferences {
  return assertion.kind === 'belief'
    ? {
        acquisitionEventId: assertion.fromEventId,
        evidenceEventId: assertion.sourceEventId,
        sourceIds: [],
      }
    : {
        acquisitionEventId: assertion.acquisitionEventId,
        evidenceEventId: assertion.firstVisibleEventId,
        sourceIds: assertion.sourceIds ?? [],
      }
}

export async function resolveAssertionSources(
  assertions: readonly AssertionReferences[],
  revealedThroughChapter: number,
) {
  const eventIds = [
    ...new Set(
      assertions
        .flatMap(({ acquisitionEventId, evidenceEventId }) => [acquisitionEventId, evidenceEventId])
        .filter((id): id is string => Boolean(id)),
    ),
  ]
  const sourceIds = [...new Set(assertions.flatMap(({ sourceIds }) => sourceIds))]
  const [events, sources] = await Promise.all([
    eventIds.length > 0
      ? prisma.narrativeEvent.findMany({
          where: { id: { in: eventIds }, chapter: { number: { lte: revealedThroughChapter } } },
          select: { id: true, sourceId: true, title: true, chapter: { select: { number: true } } },
        })
      : [],
    sourceIds.length > 0
      ? prisma.source.findMany({
          where: { id: { in: sourceIds }, chapterNumber: { lte: revealedThroughChapter } },
          select: { id: true, chapterNumber: true, page: true, description: true },
        })
      : [],
  ])

  const eventsById = new Map(events.map((event) => [event.id, event]))
  const sourcesById = new Map(sources.map((source) => [source.id, source]))

  function eventLink(id: string | undefined) {
    const event = id ? eventsById.get(id) : undefined
    return event
      ? {
          id: event.id,
          title: event.title,
          chapter: event.chapter.number,
          href: event.sourceId
            ? `/events/${encodeURIComponent(event.sourceId)}`
            : `/timeline#chapter-${event.chapter.number}`,
        }
      : null
  }

  return ({ acquisitionEventId, evidenceEventId, sourceIds }: AssertionReferences) => ({
    acquisition: eventLink(acquisitionEventId),
    event: evidenceEventId === acquisitionEventId ? null : eventLink(evidenceEventId),
    sources: sourceIds.flatMap((id) => {
      const source = sourcesById.get(id)
      return source
        ? [
            {
              id: source.id,
              chapter: source.chapterNumber,
              page: source.page,
              description: source.description,
              href: `/timeline#chapter-${source.chapterNumber}`,
            },
          ]
        : []
    }),
  })
}
