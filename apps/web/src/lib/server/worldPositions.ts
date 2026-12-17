import { withStages } from './positionStages'
import { characterStates } from './stateProjection'
import {
  buildWorldTimeline,
  positionAt,
  resolveBodyIdentities,
  travelWindows,
  nenTransits,
  type WorldTimeEvent,
  type NenCatalogue,
  type WorldTimeline,
} from '@black-whale/world-model'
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
  allowedEvents?: ReadonlySet<string>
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

function clockFor(events: WorldTimeEvent[], view: ReaderView) {
  const target = matchEvent(events, view.selected)
  if (!target || target.chapter > view.maxChapter) return
  const timeline = buildWorldTimeline(events, {
    targetEventId: target.id,
    revealedThroughChapter: view.maxChapter,
  })
  return timeline.target.time ? timeline : undefined
}

export function projectPositions(
  data: PositionCatalogue,
  world: SpoilerFilteredWorld,
  view: ReaderView,
) {
  const timeline = clockFor(data.events, view)
  return timeline ? projectSnapshot(data, world, { ...view, timeline }) : []
}

function projectSnapshot(
  data: PositionCatalogue,
  world: SpoilerFilteredWorld,
  view: ReaderView & { timeline: WorldTimeline },
) {
  const observations = visibleObservations(data, view.timeline)
  const timeline = withStages(view.timeline, observations)
  const chapters = new Map(timeline.moments.map((m) => [m.eventId, m.chapter]))
  const locations = new Map(view.locations.map((l) => [l.slug, l.id]))
  const rows: WorldPositionRow[] = []
  for (const { bodyId, slug } of resolveBodyIdentities(world)) {
    if (!slug) continue
    const result = positionAt(timeline, observations.get(slug) ?? [])
    const locationId = locations.get(result.locationId ?? '') ?? null
    if (result.locationId && !locationId) continue
    rows.push({
      bodyId,
      locationId,
      status: result.status,
      method: result.method,
      chapters: [...new Set(result.eventIds.map((id) => chapters.get(id)!))],
    })
  }
  return rows
}

export async function readerReconstruction(world: SpoilerFilteredWorld, view: ReaderView) {
  const events = await readDataFile<WorldTimeEvent[]>('events/events.json')
  const timeline = clockFor(events, view)
  if (!timeline) return { characterStates: [], worldPositions: [], routeWindows: {}, nenNotes: [] }
  const [chapters, characters, abilities] = await Promise.all([
    readDataFile<SceneChapter[]>('chapters/chapters.json'),
    readDataFile<RouteRecord[]>('characters/characters.json'),
    readDataFile<NenCatalogue['abilities']>('abilities/abilities.json'),
  ])
  const transits = nenTransits({ abilities, chapters }, view.maxChapter)
  const data = { events, chapters, characters, transits }
  const visible = new Map(world.characters.map((c) => [c.slug, c.canonicalName]))
  const nenNotes = transits.flatMap((t) => {
    const name = visible.get(t.characterId)
    return name && t.eventId === timeline.target.eventId
      ? [{ name, abilityId: t.abilityId, status: t.status, chapter: t.chapter, kind: t.kind }]
      : []
  })
  return {
    characterStates: await characterStates(events, timeline, visible),
    worldPositions: projectSnapshot(data, world, { ...view, timeline }),
    routeWindows: Object.fromEntries(
      [...travelWindows(timeline)].filter(
        ([id]) => !view.allowedEvents || view.allowedEvents.has(id),
      ),
    ),
    nenNotes,
  }
}

export async function readerPositions(world: SpoilerFilteredWorld, view: ReaderView) {
  return (await readerReconstruction(world, view)).worldPositions
}
