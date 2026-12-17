import { linkedScenes, visiblePlace } from './positionStages'
import { trajectoryEvidence, type TrajectoryLeg } from '@black-whale/contracts'
import type {
  NenTransit,
  PositionObservation,
  WorldTimeEvent,
  WorldTimeline,
} from '@black-whale/world-model'
import type { CanonScene } from './co-presence'

export interface SceneChapter {
  number: number
  timeline?: (CanonScene & { worldEventId?: string })[]
}
export interface RouteRecord {
  id: string
  mapTrajectory?: TrajectoryLeg[]
}
export interface PositionCatalogue {
  transits?: (NenTransit & { characterId: string })[]
  events: WorldTimeEvent[]
  chapters: SceneChapter[]
  characters: RouteRecord[]
}

type Observations = Map<string, PositionObservation[]>

function append(index: Observations, slug: string, evidence: PositionObservation) {
  const rows = index.get(slug) ?? []
  rows.push(evidence)
  index.set(slug, rows)
}

function sceneKind(scene: CanonScene) {
  if (scene.movement) return 'break'
  return scene.certainty === 'PROBABLE' ? 'hint' : 'sighting'
}

/** A chapter scene is not the nth event of the chapter. Never match by array index or fuzzy title. */
function sceneEvidence(chapter: SceneChapter, events: WorldTimeEvent[], index: Observations) {
  const scenes = chapter.timeline ?? []
  for (const event of events) {
    const linked = linkedScenes(event, scenes)
    const fallback = scenes.flatMap((scene, i) => {
      const match = scene.worldEventId
        ? event.id === scene.worldEventId
        : event.title === scene.event
      return match ? [{ ...scene, source: 'scene-' + chapter.number + '-' + i }] : []
    })
    for (const scene of linked.length ? linked : fallback) {
      if (!scene.locationId && !scene.movement) continue
      for (const slug of scene.charactersInvolved ?? []) {
        append(index, slug, {
          eventId: event.id,
          sourceId: scene.source,
          revealedAtChapter: chapter.number,
          locationId: scene.locationId ?? null,
          kind: sceneKind(scene),
        })
      }
    }
  }
}

function referenceIndex(events: WorldTimeEvent[]) {
  const refs = new Map<string, string>()
  for (const event of [...events].sort((a, b) => a.sequence - b.sequence)) {
    const chapter = 'ch-' + event.chapter
    if (!refs.has(chapter)) refs.set(chapter, event.id)
    refs.set(chapter + '.' + event.sequence, event.id)
  }
  return refs
}

interface Clock {
  timeline: WorldTimeline
  refs: Map<string, string>
}

function routeEvidence(person: RouteRecord, clock: Clock, index: Observations) {
  const { moments } = clock.timeline
  for (const leg of trajectoryEvidence(person.mapTrajectory ?? [])) {
    const start = moments.findIndex((m) => m.eventId === clock.refs.get(leg.fromChapterId))
    const end = moments.findIndex((m) => m.eventId === clock.refs.get(leg.throughChapterId))
    if (start < 0 || end < start) continue
    const revealedAtChapter = Math.max(moments[start]!.chapter, moments[end]!.chapter)
    for (const moment of moments.slice(start, end + 1)) {
      if (!moment.time) continue
      append(index, person.id, {
        eventId: moment.eventId,
        sourceId: 'trajectory-' + person.id + '-' + leg.index,
        revealedAtChapter,
        locationId: leg.location,
        kind: legKind(leg),
      })
    }
  }
}

/** An unqualified route change can interrupt a hypothesis, never confirm one. */
function routeBreaks(person: RouteRecord, clock: Clock, index: Observations) {
  const observations = index.get(person.id)
  if (!observations?.length) return
  for (const [i, leg] of (person.mapTrajectory ?? []).entries()) {
    if (leg.presenceKind && leg.presenceKind !== 'UNSPECIFIED') continue
    const eventId = clock.refs.get(leg.fromChapterId)
    if (!eventId || observations.some((row) => row.eventId === eventId)) continue
    const moment = clock.timeline.moments.find((m) => m.eventId === eventId)
    if (!moment) continue
    append(index, person.id, {
      eventId,
      locationId: null,
      kind: 'break',
      revealedAtChapter: moment.chapter,
      sourceId: 'route-change-' + person.id + '-' + i,
    })
  }
}

function legKind(leg: TrajectoryLeg) {
  if (leg.outsideDoorOf || leg.certainty === 'LAST_KNOWN') return 'break'
  return leg.certainty === 'PROBABLE' ? 'hint' : 'sighting'
}

export function visibleObservations(data: PositionCatalogue, timeline: WorldTimeline) {
  const index: Observations = new Map()
  const visible = new Set(timeline.moments.filter((m) => m.time).map((m) => m.eventId))
  const events = data.events.filter((e) => visible.has(e.id))
  for (const chapter of data.chapters) {
    if (chapter.number > timeline.revealedThroughChapter) continue
    sceneEvidence(
      chapter,
      events.filter((e) => e.chapter === chapter.number),
      index,
    )
  }
  for (const event of events) {
    if (event.id === 'ch-366-chrollo-orders-the-hunt-for-hisoka')
      append(index, 'chrollo-lucilfer', {
        eventId: event.id,
        sourceId: event.id,
        locationId: 'tier-5-area-37564',
        kind: 'sighting',
        revealedAtChapter: 366,
      })
  }
  const clock = { timeline, refs: referenceIndex(events) }
  for (const person of data.characters) {
    routeEvidence(person, clock, index)
    routeBreaks(person, clock, index)
  }
  transitEvidence(data, visible, index)
  hideUnrevealedFloors(index, timeline.revealedThroughChapter)
  return index
}

function transitEvidence(data: PositionCatalogue, visible: Set<string>, index: Observations) {
  // A known ability or activation alone never interrupts an observed stay.
  for (const transit of data.transits ?? []) {
    if (transit.status !== 'TRAVERSED' || !visible.has(transit.eventId)) continue
    // The clock dates the door opening. The crossing follows the bedside sighting.
    if (
      transit.eventId === 'ch-374-fugetsu-s-magical-worm-opens' &&
      index
        .get(transit.characterId)
        ?.some((o) => o.eventId === transit.eventId && o.kind === 'sighting')
    )
      continue
    append(index, transit.characterId, {
      eventId: transit.eventId,
      locationId: null,
      kind: 'break',
      revealedAtChapter: transit.chapter,
      sourceId: transit.abilityId,
    })
  }
}

function hideUnrevealedFloors(index: Observations, limit: number) {
  // The signal fixes the floor only in 400. Do not expose it through the slug.
  for (const rows of index.values()) {
    for (const row of rows) {
      if (row.locationId && !visiblePlace(row.locationId, limit)) {
        row.locationId = null
        row.kind = 'break'
      }
    }
  }
}
