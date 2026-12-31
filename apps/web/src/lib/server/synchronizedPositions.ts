import deckTiming from './deckTiming.json'
import { applyDeckReviews } from './deckReview'
import { positionTimes } from '../positionTimes'
import { concertSteps, sceneRank } from './concertPositions'
import { applyReviews } from './positionReview'
import type { WorldMoment, WorldTimeline, PositionObservation } from '@black-whale/world-model'
import { visibleObservations, type PositionCatalogue } from './worldObservations'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { visiblePlace } from './positionStages'
import { bodies, clockScenes, extra, type ClockScene, type Step } from './scenePositions'

type Index = Map<string, PositionObservation[]>
export interface Frame {
  moment: WorldMoment
  scenes: ClockScene[]
  steps: Step[]
  rank: number
  after: string[]
}
const anchors: Record<string, string> = {
  '359.0': 'ch-359-ship-departs',
  '383.5': 'ch-383-kacho-dies-and-without-you-awakens',
  '383.6': 'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale',
  '410.1': 'ch-410-three-soldiers-vanish-in-room-3101',
  '419.3': 'ch-419-the-royal-army-locks-down-tier-1-and-retracts-the-bridges',
}
// Keep successive actions apart even where a single event describes the whole sequence.
const separate = new Set(
  '359.3 362.3 365.0 365.1 372.0 373.0 376.2 376.6 382.0 384.1 384.2 390.4 398.1 411.5 413.3 415.1 415.3 415.5 415.6'.split(
    ' ',
  ),
)
const prior: Record<string, string> = {
  '373.1': '373.0',
  '373.2': 'phase:373.1-1',
  '374.3': '374.2',
  '416.1': 'phase:416.0-1',
  '416.3': 'phase:416.1-1',
  '381.1': '381.0',
  '382.2': '382.1',
  '382.3': 'phase:382.2-0',
  '391.0': 'phase:390.5-1',
  '391.1': 'phase:390.5-1',
  '392.0': 'phase:391.1-0',
  '392.1': 'phase:392.0-0',
  '393.1': 'phase:392.0-2',
  '409.0': 'phase:409.1-0',
  '398.3': 'phase:398.2-0',
  '399.0': '398.3',
  '399.1': 'phase:399.0-2',
  '385.3': '387.2',
  '415.1': '415.0',
}
function eventKey(s: ClockScene) {
  return separate.has(s.id) ? 'scene:' + s.id : (anchors[s.id] ?? s.event ?? 'scene:' + s.id)
}
function windowFor(s: ClockScene, step?: Step): WorldMoment['time'] {
  // Conditional windows must never seed persistence, interpolation or ordering.
  const reference = positionTimes(s)?.reference
  if (!reference) return
  const start = (reference.day - 1) * 24 - 12
  const [lo, hi] = step?.clockRange ?? [step?.clock ?? reference.lo, step?.clock ?? reference.hi]
  const exact = lo === hi
  return {
    basis: exact ? 'stated' : 'bracketed',
    earliest: start + lo / 3600,
    latest: start + hi / 3600,
  }
}
function rowsFor(data: PositionCatalogue, base: WorldTimeline) {
  const available = new Set(base.moments.map((m) => m.eventId))
  const visibleChapters = new Set(base.moments.map((m) => m.chapter))
  const chapters = new Map(data.chapters.map((c) => [c.number, c.timeline]))
  return clockScenes
    .filter(
      (s) => visibleChapters.has(s.chapter) && s.day && s.chapter <= base.revealedThroughChapter,
    )
    .filter((s) => {
      if (
        s.event &&
        (!available.has(s.event) || !readableEvent(s.event, base.revealedThroughChapter))
      )
        return false
      if (s.id === '393.1' && base.revealedThroughChapter < 405) return false
      const scene = chapters.get(s.chapter)?.[Number(s.id.split('.')[1])]
      return (scene?.eventId ?? scene?.event) === s.ref
    })
    .sort(
      (a, b) => a.chapter - b.chapter || Number(a.id.split('.')[1]) - Number(b.id.split('.')[1]),
    )
}
function extend(frame: Frame, s: ClockScene) {
  frame.scenes.push(s)
  frame.steps.push(...concertSteps(s, bodies(s)))
  frame.after.push(...s.after)
  if (prior[s.id]) frame.after.push(prior[s.id]!)
  const t = frame.moment.time!,
    next = windowFor(s)!
  t.earliest = Math.min(t.earliest, next.earliest)
  t.latest = Math.max(t.latest!, next.latest!)
}
const phasePredecessors: Record<string, string[]> = {
  'phase:416.1-1': ['phase:416.1-0'],
  'phase:388.0-1': ['phase:388.0-0'],
  'phase:388.0-2': ['phase:388.0-1'],
  'phase:388.0-3': ['phase:388.0-2'],
  'phase:388.0-4': ['phase:388.0-3'],
  'phase:388.0-5': ['phase:388.0-4'],
  'phase:388.0-6': ['phase:388.0-5'],
  'phase:390.4-1': ['phase:390.4-0'],
  'phase:390.4-2': ['phase:390.4-1'],
  'phase:390.5-0': ['phase:390.4-2'],
  'phase:390.5-1': ['phase:390.5-0'],
  'phase:392.1-0': ['phase:392.0-0'],
  'phase:392.1-1': ['phase:392.1-0'],
  'phase:391.0-0': ['phase:391.0-3'],
  'phase:393.3-1': ['phase:392.0-2'],
  'phase:391.0-1': ['phase:391.0-0'],
  'phase:391.0-2': ['phase:391.0-1'],
  'phase:394.1-0': ['phase:394.1-2'],
  'phase:394.1-1': ['phase:394.1-0'],
  'phase:399.1-0': ['phase:399.1-1'],
  'phase:399.0-1': ['phase:399.0-0'],
  'phase:399.0-2': ['phase:399.0-1'],
  'phase:402.0-1': ['phase:402.0-0'],
  'phase:410.0-1': ['phase:410.0-0'],
  'phase:413.0-0': ['406.2'],
  'phase:413.0-1': ['phase:413.0-0'],
  'phase:417.4-0': ['417.1', '417.3'],
}
function phases(s: ClockScene, frame: Frame, frames: Map<string, Frame>) {
  for (const [i, step] of (extra[s.id] ?? []).entries()) {
    const eventId = 'phase:' + s.id + '-' + i
    const time = windowFor(s, step)!
    // The discovery does not share the interval of Woody's death.
    if (s.id === '359.1') time.latest = (s.day! - 1) * 24 + 2
    const phase: Frame = {
      moment: { eventId, chapter: s.chapter, time },
      scenes: [s],
      steps: [step, ...(step.simultaneous ?? [])],
      rank: frame.rank + (step.before ? -0.1 : 0.1),
      after: step.parallelAfter ? [step.parallelAfter] : step.before ? [...frame.after] : [s.id],
    }
    phase.after.push(...(phasePredecessors[eventId] ?? []))
    if (step.before) frame.after.push(eventId)
    frames.set(eventId, phase)
  }
}
function makeFrames(rows: ClockScene[], base: WorldTimeline) {
  const frames = new Map<string, Frame>()
  for (const s of rows) {
    const eventId = eventKey(s)
    const rank = sceneRank(s)
    const frame: Frame = frames.get(eventId) ?? {
      moment: { eventId, chapter: s.chapter, time: windowFor(s) },
      rank,
      scenes: [],
      steps: [],
      after: [],
    }
    extend(frame, s)
    frames.set(eventId, frame)
    phases(s, frame, frames)
  }
  for (const moment of base.moments) {
    if (!frames.has(moment.eventId))
      frames.set(moment.eventId, {
        moment,
        rank: moment.chapter * 100 - 1,
        scenes: [],
        steps: [],
        after: [],
      })
  }
  return frames
}
function predecessors(frames: Map<string, Frame>) {
  const mapped = new Map(clockScenes.map((s) => [s.id, eventKey(s)]))
  const deps = new Map<string, Set<string>>()
  for (const [id, f] of frames) {
    const keys = new Set(
      f.after.map((k) => mapped.get(k) ?? k).filter((k) => frames.has(k) && k !== id),
    )
    const earliest = f.moment.time?.earliest
    if (earliest != null)
      for (const [other, p] of frames) {
        const end = p.moment.time?.latest
        if (end != null && end < earliest) keys.add(other)
      }
    deps.set(id, keys)
  }
  return deps
}
// Narrative rank is a tie-breaker only. An overlapping window is not a departure time.
function ordered(frames: Map<string, Frame>) {
  const deps = predecessors(frames)
  const pending = [...frames.values()].sort(
    (a, b) => Number(!!a.moment.time) - Number(!!b.moment.time) || a.rank - b.rank,
  )
  const moments: WorldMoment[] = []
  while (pending.length) {
    const i = pending.findIndex((f) => !deps.get(f.moment.eventId)!.size)
    if (i < 0)
      throw new Error(
        'Contradictory position clocks: ' + pending.map((f) => f.moment.eventId).join(', '),
      )
    const { moment } = pending.splice(i, 1)[0]!
    moments.push(moment)
    for (const set of deps.values()) set.delete(moment.eventId)
  }
  return moments
}
function addScene(index: Index, f: Frame, limit: number) {
  for (const step of f.steps) {
    if (step.revealedAtChapter && step.revealedAtChapter > limit) continue
    const locationId = visiblePlace(step.place, limit)
    for (const person of step.people) {
      const rows = index.get(person) ?? []
      const scene =
        f.scenes.find((s) => (step.sceneId ? s.id === step.sceneId : s.title === step.detail)) ??
        f.scenes[0]!
      rows.push({
        eventId: f.moment.eventId,
        sourceId: scene.id,
        locationId,
        kind: locationId ? (step.kind ?? 'sighting') : 'break',
        revealedAtChapter: step.revealedAtChapter ?? scene.chapter,
      })
      index.set(person, rows)
    }
  }
}
function observations(data: PositionCatalogue, base: WorldTimeline, frames: Map<string, Frame>) {
  const index = visibleObservations(data, base)
  for (const [id, rows] of index) {
    index.set(
      id,
      rows.filter((r) => {
        const f = frames.get(r.eventId)
        if (!readableEvent(r.eventId, base.revealedThroughChapter)) return false
        if (!f?.scenes.length || r.sourceId.startsWith('trajectory-')) return true
        if (r.sourceId.startsWith('route-change-'))
          return !f.steps.some((s) => s.people.includes(id))
        return (
          r.kind === 'break' &&
          data.transits?.some((t) => t.abilityId === r.sourceId && t.eventId === r.eventId)
        )
      }),
    )
  }
  for (const f of frames.values()) addScene(index, f, base.revealedThroughChapter)
  return index
}
export function synchronizedPositions(data: PositionCatalogue, base: WorldTimeline) {
  const rows = rowsFor(data, base)
  const frames = makeFrames(rows, base)
  const moments = rows.length ? ordered(frames) : base.moments
  const timeline = { ...base, moments, target: frames.get(base.target.eventId)!.moment }
  const index = observations(data, base, frames)
  const byRef = applyReviews(frames, index, timeline)
  const deckNotes = applyDeckReviews(byRef, index, new Set(data.characters.map((p) => p.id)))
  const deckEvent = byRef.get('420.3')?.moment.eventId
  const sceneTimes = new Map(
    rows.flatMap((scene) => {
      const times = positionTimes(scene)
      // Use the full graph only after its last chapter is visible. No change to
      // reference times, ordering, persistence or the original chronology feed.
      if (deckEvent && times?.simulation?.day === 12 && Object.hasOwn(deckTiming, scene.id)) {
        const { lo, hi } = deckTiming[scene.id as keyof typeof deckTiming]
        times.simulation = { day: 12, lo, hi }
      }
      return times ? [[scene.id, times] as const] : []
    }),
  )
  return { timeline, frames, index, sceneTimes, deckNotes, deckEvent }
}
