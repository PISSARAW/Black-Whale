import {
  buildWorldTimeline,
  nenTransits,
  positionAt,
  type EncounterPosition,
  type WorldTimeEvent,
  type NenCatalogue,
} from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { synchronizedPositions } from './synchronizedPositions'
import type { SceneChapter, RouteRecord } from './worldObservations'

export interface SceneScope {
  chapter: number
  since: number
  locale: string
}
export interface ScenePoint extends EncounterPosition {
  eventId: string
  chapter: number
  sequence: number
}

export function royalRoom(number: string) {
  return 'tier-1-royal-residential-sector-room-' + number
}
export function roomNumber(id: string | null) {
  return id?.match(/^tier-1-royal-residential-sector-room-(10(?:0[1-9]|1[0-4]))$/)?.[1]
}

export async function sourceData(scope: SceneScope, people: string[]) {
  const [all, chapters, characters, abilities] = await Promise.all([
    readDataFile<WorldTimeEvent[]>('events/events.json'),
    readDataFile<SceneChapter[]>('chapters/chapters.json'),
    readDataFile<RouteRecord[]>('characters/characters.json'),
    readDataFile<NenCatalogue['abilities']>('abilities/abilities.json'),
  ])
  const events = all.filter((e) => e.chapter <= scope.chapter && readableEvent(e.id, scope.chapter))
  const transits = nenTransits({ abilities, chapters }, scope.chapter)
  return { events, chapters, characters: characters.filter((c) => people.includes(c.id)), transits }
}

// Keep the full visible chronology for bracketing. Evidence outside the requested
// interval cannot establish a position inside a single-chapter answer.
export async function worldScenes(scope: SceneScope, people: string[], includeGaps = false) {
  const data = await sourceData(scope, people)
  const events = data.events.filter(
    (e) => e.chapter >= Math.max(359, scope.since) && !e.isFlashback,
  )
  if (!events.length) return []
  const base = buildWorldTimeline(data.events, {
    targetEventId: events[0].id,
    revealedThroughChapter: scope.chapter,
  })
  const { index, timeline } = synchronizedPositions(data, base)
  const moments = new Map(timeline.moments.map((m) => [m.eventId, m]))
  const allowed = new Set(
    timeline.moments.filter((m) => m.chapter >= scope.since).map((m) => m.eventId),
  )
  const evidence = people.map((id) => (index.get(id) ?? []).filter((o) => allowed.has(o.eventId)))
  const anchors = new Set(evidence.flat().map((o) => o.eventId))
  const scenes: ScenePoint[][] = []
  if (!anchors.size) return scenes
  for (const event of events) {
    const target = moments.get(event.id)
    if (!target?.time || (!includeGaps && !anchors.has(event.id))) continue
    const points = evidence.map((rows) => {
      const position = positionAt({ ...timeline, target }, rows)
      return {
        position,
        exact: Boolean(roomNumber(position.locationId)),
        eventId: event.id,
        chapter: event.chapter,
        sequence: event.sequence,
      }
    })
    scenes.push(points)
  }
  return scenes
}
