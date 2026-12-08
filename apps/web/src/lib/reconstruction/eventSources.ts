import type { ReconstructionSourceRecord } from './sourceView'

interface EventCoordinate {
  id: string
  sequence: number
}

interface ChapterEvents {
  number: number
  events: readonly EventCoordinate[]
}

interface WorldEventSources {
  chapterNumber: number
  localSequence: number
  sourceIds: readonly string[]
}

interface PresenceSources {
  fromEvent: { id: string }
  sources: readonly { id: string }[]
}

export function sourceIdsByEvent(
  chapters: readonly ChapterEvents[],
  worldEvents: readonly WorldEventSources[],
  presences: readonly PresenceSources[],
): Record<string, string[]> {
  const result: Record<string, Set<string>> = {}
  const eventIdByCoordinate = new Map<string, string>()
  for (const chapter of chapters) {
    for (const event of chapter.events) {
      eventIdByCoordinate.set(`${chapter.number}:${event.sequence}`, event.id)
      result[event.id] = new Set()
    }
  }
  for (const event of worldEvents) {
    const eventId = eventIdByCoordinate.get(`${event.chapterNumber}:${event.localSequence}`)
    if (!eventId) continue
    for (const sourceId of event.sourceIds) result[eventId]!.add(sourceId)
  }
  for (const presence of presences) {
    const sources = result[presence.fromEvent.id]
    if (!sources) continue
    for (const source of presence.sources) sources.add(source.id)
  }
  return Object.fromEntries(
    Object.entries(result).map(([eventId, sourceIds]) => [eventId, [...sourceIds]]),
  )
}

export interface CatalogEventCitation {
  id: string
  sources?: readonly { chapterId: string; note?: string }[]
}

interface CatalogSourcesInput {
  catalog: readonly CatalogEventCitation[]
  events: readonly { id: string; sourceId: string | null }[]
  sourceIds: Record<string, string[]>
  records: readonly ReconstructionSourceRecord[]
  maxChapter?: number
}

function fallbackCatalogRecords(
  event: CatalogEventCitation,
  citedChapters: Set<number | null | undefined>,
  maxChapter: number,
): ReconstructionSourceRecord[] {
  const records: ReconstructionSourceRecord[] = []
  for (const source of event.sources ?? []) {
    const chapterNumber = Number(/^ch-(\d+)(?:\.\d+)?$/.exec(source.chapterId)?.[1])
    if (!Number.isSafeInteger(chapterNumber) || chapterNumber < 1) continue
    if (chapterNumber > maxChapter || citedChapters.has(chapterNumber)) continue
    records.push({
      id: `catalog:${event.id}:${source.chapterId}`,
      chapterNumber,
      description: source.note,
    })
    citedChapters.add(chapterNumber)
  }
  return records
}

export function attachCatalogEventCitations(input: CatalogSourcesInput) {
  const catalogById = new Map(input.catalog.map((event) => [event.id, event]))
  const chapterBySourceId = new Map(
    input.records.map((source) => [source.id, source.chapterNumber]),
  )
  const records = [...input.records]
  for (const event of input.events) {
    const catalogEvent = event.sourceId === null ? undefined : catalogById.get(event.sourceId)
    if (!catalogEvent) continue
    const ids = input.sourceIds[event.id] ?? []
    const citedChapters = new Set(ids.map((id) => chapterBySourceId.get(id)))
    const fallbacks = fallbackCatalogRecords(
      catalogEvent,
      citedChapters,
      input.maxChapter ?? Infinity,
    )
    records.push(...fallbacks)
    input.sourceIds[event.id] = [...ids, ...fallbacks.map(({ id }) => id)]
  }
  return records
}
