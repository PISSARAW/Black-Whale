import { buildWorldTimeline, positionAt, type WorldTimeEvent } from '@black-whale/world-model'
import type { WorldPositionRow } from '$lib/worldPositions'
import type { SpoilerFilteredWorld } from './spoilerWorld'
import type { TimelineEvent } from './mapPayload'
import { readDataFile } from './data-files'
import {
  visibleObservations,
  type PositionCatalogue,
  type RouteRecord,
  type SceneChapter,
} from './worldObservations'

interface ReaderView {
  selected: TimelineEvent
  maxChapter: number
  locations: readonly { id: string; slug: string }[]
}

function matchEvent(events: WorldTimeEvent[], selected: TimelineEvent) {
  const chapter = selected.chapter.number
  if (chapter < 359 || selected.isFlashback) return
  return events.find(
    (e) =>
      e.chapter === chapter &&
      (selected.sourceId
        ? e.id === selected.sourceId
        : e.sequence === selected.sequence && e.title === selected.title),
  )
}

function* originalBodies(world: SpoilerFilteredWorld) {
  const characters = new Map(world.characters.map((c) => [c.id, c.slug]))
  const masked = new Set(world.appearances.map((a) => a.entityId))
  for (const body of world.bodies) {
    if (body.bodyType !== 'ORIGINAL' || masked.has(body.id)) continue
    const slug = characters.get(body.originalCharacterId ?? '')
    if (slug) yield { body, slug }
  }
}

/** Project only original bodies already visible in the selected reader snapshot. */
export function projectPositions(
  data: PositionCatalogue,
  world: SpoilerFilteredWorld,
  view: ReaderView,
): WorldPositionRow[] {
  const target = matchEvent(data.events, view.selected)
  if (!target || target.chapter > view.maxChapter) return []
  const timeline = buildWorldTimeline(data.events, {
    targetEventId: target.id,
    revealedThroughChapter: view.maxChapter,
  })
  if (!timeline.target.time) return []
  const observations = visibleObservations(data, timeline)
  const chapters = new Map(timeline.moments.map((m) => [m.eventId, m.chapter]))
  const locations = new Map(view.locations.map((l) => [l.slug, l.id]))
  const rows: WorldPositionRow[] = []
  for (const { body, slug } of originalBodies(world)) {
    const result = positionAt(timeline, observations.get(slug) ?? [])
    const locationId = locations.get(result.locationId ?? '') ?? null
    if (result.locationId && !locationId) continue
    rows.push({
      bodyId: body.id,
      locationId,
      status: result.status,
      method: result.method,
      chapters: [...new Set(result.eventIds.map((id) => chapters.get(id)!))],
    })
  }
  return rows
}

export async function readerPositions(world: SpoilerFilteredWorld, view: ReaderView) {
  const [events, chapters, characters] = await Promise.all([
    readDataFile<WorldTimeEvent[]>('events/events.json'),
    readDataFile<SceneChapter[]>('chapters/chapters.json'),
    readDataFile<RouteRecord[]>('characters/characters.json'),
  ])
  return projectPositions({ events, chapters, characters }, world, view)
}
