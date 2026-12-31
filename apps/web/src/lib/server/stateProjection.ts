import {
  buildWorldTimeline,
  statesAt,
  positionAt,
  type StateEvidence,
  type StateResult,
  type WorldTimeEvent,
  type WorldTimeline,
  type PositionResult,
} from '@black-whale/world-model'
import { stateNames, type StateRow } from '$lib/worldStates'
import { bodyEvidence, bodyLabels } from './stateBody'
import { socialEvidence, socialLabels } from './stateSocial'
import { worldInformation, type WorldInformationRow } from './worldInformation'
import { visiblePeople } from './warPeople'
import { readDataFile } from './data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { synchronizedPositions } from './synchronizedPositions'
import { roomNumber, sourceData } from './worldScenes'

type Names = ReadonlyMap<string, string>
type Labels = Record<string, readonly [string, string]>
type Source = StateRow['sources'][number]
interface Context {
  names: Names
  labels: Labels
  sources: Map<string, Source>
}

function sourceIndex(timeline: WorldTimeline) {
  const sources = new Map<string, Source>()
  for (const m of timeline.moments) {
    if (readableEvent(m.eventId, timeline.revealedThroughChapter)) {
      sources.set(m.eventId, {
        chapter: m.chapter,
        href: '/events/' + encodeURIComponent(m.eventId),
      })
    }
    if (m.eventId === timeline.target.eventId) break
  }
  return sources
}

function knowledgeEvidence(item: WorldInformationRow, context: Context): StateEvidence {
  const id = 'knowledge/' + item.id
  context.labels[id] = [item.textFr, item.text]
  context.sources.set(id, { chapter: item.chapter, href: item.sourceId })
  return {
    subjectId: item.actorId,
    kind: 'knowledge',
    key: item.factId,
    value: id,
    sourceId: id,
    eventId: item.eventId,
    revealedAtChapter: item.revealedAtChapter ?? item.chapter,
  }
}

function links(ids: string[], sources: Map<string, Source>) {
  const found = new Map<string, Source>()
  for (const id of ids) {
    const source = sources.get(id)
    if (!source) return []
    found.set(source.href, source)
  }
  return [...found.values()]
}

function render(result: StateResult, context: Context): StateRow[] {
  const { kind, status, subjectId: slug, value } = result
  const name = context.names.get(slug)
  const sources = links(result.sourceIds, context.sources)
  if (!name || !sources.length || status === 'UNKNOWN') return []
  const labels = value ? context.labels[value] : ['Les sources divergent.', 'Sources disagree.']
  if (!labels) return []
  const [labelFr, label] = stateNames[kind]
  return [{ slug, name, kind, labelFr, label, status, textFr: labels[0], text: labels[1], sources }]
}

/** Bound both the disclosure horizon and the event cursor before choosing a knowledge record. */
export async function characterStates(
  events: readonly WorldTimeEvent[],
  timeline: WorldTimeline,
  names: Names,
) {
  const sources = sourceIndex(timeline)
  const context: Context = { names, sources, labels: { ...bodyLabels, ...socialLabels } }
  const facts = await worldInformation('', timeline.revealedThroughChapter, new Set(sources.keys()))
  const observations = [
    ...bodyEvidence(events),
    ...socialEvidence(events),
    ...facts.map((f) => knowledgeEvidence(f, context)),
  ]
  const results = statesAt(
    timeline,
    observations.filter((o) => names.has(o.subjectId) && sources.has(o.sourceId)),
  )
  return results.flatMap((r) => render(r, context))
}

function positionLabels(result: PositionResult) {
  const room = roomNumber(result.locationId)
  if (room) return ['Chambre ' + room, 'Room ' + room]
  const tier = result.locationId?.match(/^tier-(\d+)(?:-|$)/)?.[1]
  if (tier) return ['Niveau ' + tier, 'Tier ' + tier]
  return []
}

async function positions(timeline: WorldTimeline, names: Names) {
  const data = await sourceData(
    { chapter: timeline.revealedThroughChapter, since: 0, locale: 'en' },
    [...names.keys()],
  )
  const sync = synchronizedPositions(data, timeline)
  const sources = new Map(
    sync.timeline.moments.map((m) => [
      m.eventId,
      {
        chapter: m.chapter,
        href: m.eventId.includes(':')
          ? '/chapters/' + m.chapter
          : '/events/' + encodeURIComponent(m.eventId),
      },
    ]),
  )
  const rows: StateRow[] = []
  for (const [slug, name] of names) {
    const result = positionAt(sync.timeline, sync.index.get(slug) ?? [])
    const [textFr, text] = positionLabels(result)
    if (!textFr) continue
    const [labelFr, label] = stateNames.position
    const status = result.status === 'LAST_KNOWN' ? 'HISTORICAL' : result.status
    rows.push({
      slug,
      name,
      kind: 'position',
      status,
      textFr,
      text,
      labelFr,
      label,
      sources: links(result.eventIds, sources),
    })
  }
  return rows
}

interface SnapshotQuery {
  chapter: number
  slugs: readonly string[]
  eventId?: string
}

/** Chapter searches use the last published voyage scene. Cases can pin an exact event. */
export async function stateSnapshot(query: SnapshotQuery): Promise<StateRow[]> {
  const { chapter, slugs, eventId } = query
  if (chapter < 359 || !slugs.length) return []
  const events = await readDataFile<WorldTimeEvent[]>('events/events.json')
  const candidates = events.filter(
    (e) => e.chapter <= chapter && !e.isFlashback && readableEvent(e.id, chapter),
  )
  const target = eventId
    ? candidates.find((e) => e.id === eventId)
    : candidates.sort((a, b) => b.chapter - a.chapter || b.sequence - a.sequence)[0]
  if (!target) return []
  const timeline = buildWorldTimeline(events, {
    targetEventId: target.id,
    revealedThroughChapter: chapter,
  })
  if (!timeline.target.time) return []
  const people = await visiblePeople(chapter)
  const names = new Map(
    people.filter((p) => slugs.includes(p.id)).map((p) => [p.id, p.canonicalName]),
  )
  const states = await characterStates(events, timeline, names)
  return [...states, ...(await positions(timeline, names))]
}
