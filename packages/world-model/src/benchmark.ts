import { resolveObservations } from './conflicts.js'
import { positionAt, type PositionObservation } from './positions.js'
import type { WorldTimeline } from './temporal.js'

export interface PositionTrial {
  timeline: WorldTimeline
  observations: readonly PositionObservation[]
}

export function emptyScore() {
  return { correct: 0, wrong: 0, unknown: 0, probable: 0, probableCorrect: 0 }
}
type Score = ReturnType<typeof emptyScore>

function sources(row: PositionObservation) {
  return [row.sourceId, ...(row.sourceIds ?? [])].map((s) => s.trim())
}

function truth({ timeline, observations }: PositionTrial) {
  const atTarget = observations.filter(
    (o) =>
      o.eventId === timeline.target.eventId &&
      o.revealedAtChapter <= timeline.revealedThroughChapter,
  )
  const [resolved] = resolveObservations(atTarget)
  if (resolved?.kind !== 'sighting' || !resolved.locationId) return
  return { place: resolved.locationId, hidden: new Set(atTarget.flatMap(sources)) }
}

// Hold out the entire subject/event pair, including hints, duplicates and any
// other row supported by the same source (e.g. a multi-event continuous stay).
function predict(trial: PositionTrial, hidden: Set<string>) {
  const retained = trial.observations.filter(
    (o) => o.eventId !== trial.timeline.target.eventId && !sources(o).some((id) => hidden.has(id)),
  )
  return positionAt(trial.timeline, retained)
}

function record(score: Score, result: ReturnType<typeof positionAt>, place: string) {
  if (result.status !== 'PROBABLE' && result.status !== 'POSSIBLE') {
    score.unknown++
    return
  }
  const correct = result.locationId === place
  if (correct) score.correct++
  else score.wrong++
  if (result.status === 'PROBABLE') {
    score.probable++
    if (correct) score.probableCorrect++
  }
}

export function emptyBenchmark() {
  return { samples: 0, prospective: emptyScore(), retrospective: emptyScore() }
}

/** The caller must rebuild the early clock and evidence from the publication prefix.
 * Both readings are scored on the same unambiguous observations, once per subject/scene. */
export function compareHiddenPosition(
  report: ReturnType<typeof emptyBenchmark>,
  early: PositionTrial,
  late: PositionTrial,
) {
  if (early.timeline.target.eventId !== late.timeline.target.eventId)
    throw new Error('Different benchmark scenes')
  const a = truth(early)
  const b = truth(late)
  if (!a || !b || a.place !== b.place) return
  const hidden = new Set([...a.hidden, ...b.hidden])
  record(report.prospective, predict(early, hidden), a.place)
  record(report.retrospective, predict(late, hidden), a.place)
  report.samples++
}
