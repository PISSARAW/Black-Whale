import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { deckNote } from './deckReview'
import { shipMoments } from './shipMoments'
import { synchronizedPositions } from './synchronizedPositions'
import { characterStates } from './stateProjection'
import {
  buildWorldTimeline,
  positionAt,
  resolveBodyIdentities,
  travelWindows,
  nenTransits,
  type WorldTimeEvent,
  type NenCatalogue,
} from '@black-whale/world-model'
import type { WorldPositionRow } from '$lib/worldPositions'
import type { SpoilerFilteredWorld } from './spoilerWorld'
import type { TimelineEvent } from './mapPayload'
import { readDataFile } from './data-files'
import { type PositionCatalogue, type RouteRecord, type SceneChapter } from './worldObservations'

interface ReaderView {
  moment?: string | null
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
  if (!target || target.chapter > view.maxChapter || !readableEvent(target.id, view.maxChapter))
    return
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
  return timeline ? projectSnapshot(synchronizedPositions(data, timeline), world, view) : []
}

function projectSnapshot(
  { timeline, index: observations, deckNotes, deckEvent }: ReturnType<typeof synchronizedPositions>,
  world: SpoilerFilteredWorld,
  view: ReaderView,
) {
  const chapters = new Map(timeline.moments.map((m) => [m.eventId, m.chapter]))
  const locations = new Map(view.locations.map((l) => [l.slug, l.id]))
  const rows: WorldPositionRow[] = []
  for (const { bodyId, slug } of resolveBodyIdentities(world)) {
    if (!slug) continue
    const evidence = (observations.get(slug) ?? []).filter((entry) =>
      readableEvent(entry.eventId, view.maxChapter),
    )
    const result = positionAt(timeline, evidence)
    const locationId = locations.get(result.locationId ?? '') ?? null
    if (result.locationId && !locationId) continue
    const review = timeline.target.eventId === deckEvent ? deckNotes.get(slug) : undefined
    rows.push({
      ...(review
        ? { review: deckNote(review), references: review.refs.split(' ').filter(Boolean) }
        : {}),
      bodyId,
      locationId,
      status: result.status,
      method: result.method,
      chapters: [...new Set(result.eventIds.map((id) => chapters.get(id)!))],
    })
  }
  return rows
}

function selectedTimes(sync: ReturnType<typeof synchronizedPositions>) {
  const id = sync.timeline.target.eventId
  // A before/after phase can have its own time and must not inherit the entire scene.
  if (id.startsWith('phase:')) return []
  return (sync.frames.get(id)?.scenes ?? []).flatMap((scene) => {
    const times = sync.sceneTimes.get(scene.id)
    return times ? [times] : []
  })
}

async function sceneFor(view: ReaderView) {
  const events = await readDataFile<WorldTimeEvent[]>('events/events.json')
  const timeline = clockFor(events, view)
  if (!timeline) return null
  const data = await positionData(events, view.maxChapter)
  const { transits } = data
  const sync = synchronizedPositions(data, timeline)
  const moments = shipMoments(sync, view.allowedEvents)
  const selectedMoment = moments.find(
    (m) => m.step?.id === view.moment && m.anchor === timeline.target.eventId,
  )?.step
  if (selectedMoment) sync.timeline.target = sync.frames.get(selectedMoment.id)!.moment
  return { events, timeline, transits, sync, moments, selectedMoment }
}

export async function routeScene(view: ReaderView) {
  const scene = await sceneFor(view)
  if (!scene) return null
  return {
    moment: scene.selectedMoment?.id,
    transits: scene.transits.filter((t) => t.eventId === scene.sync.timeline.target.eventId),
  }
}

export async function readerReconstruction(world: SpoilerFilteredWorld, view: ReaderView) {
  const scene = await sceneFor(view)
  if (!scene)
    return {
      shipMoments: [],
      sceneTimes: [],
      selectedMoment: null,
      characterStates: [],
      worldPositions: [],
      routeWindows: {},
      nenNotes: [],
      nenEvents: [],
    }
  const { events, timeline, transits, sync, moments, selectedMoment } = scene
  const visible = new Map(world.characters.map((c) => [c.slug, c.canonicalName]))
  const nenNotes = transits.flatMap((t) => {
    const name = visible.get(t.characterId)
    return name && t.eventId === sync.timeline.target.eventId
      ? [{ name, abilityId: t.abilityId, status: t.status, chapter: t.chapter, kind: t.kind }]
      : []
  })
  return {
    shipMoments: moments,
    sceneTimes: selectedTimes(sync),
    selectedMoment: selectedMoment?.id ?? null,
    characterStates: await characterStates(
      events,
      selectedMoment ? sync.timeline : timeline,
      visible,
    ),
    worldPositions: projectSnapshot(sync, world, view),
    routeWindows: Object.fromEntries(
      [...travelWindows(sync.timeline)].filter(
        ([id]) => id.startsWith('ch-') && (!view.allowedEvents || view.allowedEvents.has(id)),
      ),
    ),
    nenNotes,
    nenEvents: [
      ...new Set(
        transits
          .filter(
            (t) =>
              t.status !== 'AVAILABLE' &&
              visible.has(t.characterId) &&
              view.allowedEvents?.has(t.eventId),
          )
          .map((t) => t.eventId),
      ),
    ],
  }
}

async function positionData(events: WorldTimeEvent[], maxChapter: number) {
  const [chapters, characters, abilities] = await Promise.all([
    readDataFile<SceneChapter[]>('chapters/chapters.json'),
    readDataFile<RouteRecord[]>('characters/characters.json'),
    readDataFile<NenCatalogue['abilities']>('abilities/abilities.json'),
  ])
  const transits = nenTransits({ abilities, chapters }, maxChapter)
  return { events, chapters, characters, transits }
}

export async function readerPositions(world: SpoilerFilteredWorld, view: ReaderView) {
  const events = await readDataFile<WorldTimeEvent[]>('events/events.json')
  const timeline = clockFor(events, view)
  if (!timeline) return []
  const data = await positionData(events, view.maxChapter)
  return projectSnapshot(synchronizedPositions(data, timeline), world, view)
}
