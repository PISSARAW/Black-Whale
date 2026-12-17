import {
  buildWorldTimeline,
  positionAt,
  statesAt,
  type WorldTimeEvent,
} from '@black-whale/world-model'
import { visiblePeople } from './warPeople'
import { worldInformation } from './worldInformation'
import { sourceData } from './worldScenes'
import { synchronizedPositions } from './synchronizedPositions'
import { bodyEvidence } from './stateBody'
import { socialEvidence } from './stateSocial'

type EvidenceEvent = WorldTimeEvent & { sources?: { chapterId: string }[] }

function sourced(event: EvidenceEvent) {
  return event.chapter >= 359 && event.sources?.some((s) => s.chapterId === 'ch-' + event.chapter)
}

function voyage(events: WorldTimeEvent[], chapter: number) {
  const first = events[0]
  if (!first) return null
  const clock = buildWorldTimeline(events, {
    targetEventId: first.id,
    revealedThroughChapter: chapter,
  })
  // Publication order can revisit an earlier scene. Keep the latest moment aboard.
  const moments = clock.moments.filter((m) => m.time)
  const target = moments.at(-1)
  if (!target) return null
  const index = new Map(events.map((e) => [e.id, e]))
  const facts = moments.map(({ eventId, chapter, time }) => ({
    eventId,
    chapter,
    time,
    title: index.get(eventId)!.title,
    href: '/events/' + encodeURIComponent(eventId),
  }))
  return { timeline: { ...clock, target }, facts }
}

// The sourced chronology is independent of the selected actors. Build it once per page.
export async function readerFactsAt(chapter: number) {
  const data = await sourceData({ chapter, since: 359, locale: 'en' }, [])
  if (!data.chapters.some((c) => c.number === chapter)) return []
  return voyage(data.events.filter(sourced), chapter)?.facts ?? []
}

export interface TheoryQuery {
  chapter: number
  actors: string[]
}

/** One reading horizon for the entire dossier. No fan input is used as evidence. */
export async function theoryContext({ chapter, actors }: TheoryQuery, cap?: number) {
  if (!Number.isSafeInteger(chapter) || chapter < 359 || chapter > (cap ?? Infinity)) return null
  const ids = [...new Set(actors)]
  if (!ids.length || ids.length > 12) return null
  const visible = new Map((await visiblePeople(chapter)).map((p) => [p.id, p.canonicalName]))
  if (!ids.every((id) => visible.has(id))) return null
  const data = await sourceData({ chapter, since: 359, locale: 'en' }, ids)
  if (!data.chapters.some((c) => c.number === chapter)) return null
  const events = data.events.filter(sourced)
  const world = voyage(events, chapter)
  if (!world) return null
  const sync = synchronizedPositions({ ...data, events }, world.timeline)
  const target = sync.timeline.moments.findLast((m) => m.time)!
  const timeline = { ...sync.timeline, target }
  const originals = new Map(world.facts.map((f) => [f.eventId, f]))
  const facts = sync.timeline.moments
    .filter((m) => m.time)
    .map(({ eventId, chapter, time }) => ({
      eventId,
      chapter,
      time,
      title: originals.get(eventId)?.title ?? 'Scene in chapter ' + chapter,
      href: originals.get(eventId)?.href ?? '/chapters/' + chapter,
    }))
  const allowed = new Set(facts.map((f) => f.eventId))
  const knowledge = await worldInformation('', chapter, allowed)
  const states = statesAt(
    timeline,
    [...bodyEvidence(events), ...socialEvidence(events)].filter(
      (row) => ids.includes(row.subjectId) && allowed.has(row.eventId),
    ),
  )
  return {
    chapter,
    targetEventId: timeline.target.eventId,
    readerFacts: facts,
    characters: ids.map((id) => ({
      id,
      name: visible.get(id)!,
      position: positionAt(timeline, sync.index.get(id) ?? []),
      states: states.filter((s) => s.subjectId === id),
      knowledge: knowledge.filter((k) => k.actorId === id),
    })),
  }
}
