import { resolveObservations } from './conflicts.js'
import type { WorldMoment, WorldTimeline } from './temporal.js'

/** One physical body per query. The disclosure chapter covers all supporting sources. */
export interface PositionObservation {
  eventId: string
  locationId: string | null
  kind: 'sighting' | 'break' | 'hint' | 'deduction' | 'history' | 'conflict'
  sourceId: string
  sourceIds?: readonly string[]
  /** Cross-scene conclusion valid only at this target. Never seed subsequent persistence. */
  supportedBy?: readonly string[]
  revealedAtChapter: number
}

export interface PositionResult {
  status: 'CONFIRMED' | 'PROBABLE' | 'POSSIBLE' | 'LAST_KNOWN' | 'UNKNOWN' | 'CONFLICT'
  method: 'explicit' | 'interpolation' | 'persistence' | 'last-known' | 'conflict' | 'unknown'
  locationId: string | null
  eventIds: string[]
  sourceIds: string[]
}

function result(
  status: PositionResult['status'],
  method: PositionResult['method'],
  evidence: PositionObservation[],
): PositionResult {
  return {
    status,
    method,
    locationId:
      status === 'UNKNOWN' || status === 'CONFLICT' ? null : (evidence[0]?.locationId ?? null),
    eventIds: [...new Set(evidence.flatMap((item) => [item.eventId, ...(item.supportedBy ?? [])]))],
    sourceIds: [...new Set(evidence.flatMap((item) => [item.sourceId, ...(item.sourceIds ?? [])]))],
  }
}

function observed(item: PositionObservation) {
  if (item.kind === 'conflict') return result('CONFLICT', 'conflict', [item])
  if (item.kind === 'break' || !item.locationId) return result('UNKNOWN', 'unknown', [item])
  if (item.kind === 'history') return result('LAST_KNOWN', 'last-known', [item])
  if (item.kind === 'deduction') return result('PROBABLE', 'explicit', [item])
  return result(item.kind === 'sighting' ? 'CONFIRMED' : 'POSSIBLE', 'explicit', [item])
}

interface Anchor {
  moment: WorldMoment
  observation: PositionObservation
}

/** Stop at the first piece of evidence, even if it is only a break or an unresolved hint. */
function neighbour(
  timeline: WorldTimeline,
  observations: Map<string, PositionObservation>,
  direction: -1 | 1,
): Anchor | undefined {
  const { moments, target } = timeline
  const index = moments.findIndex((moment) => moment.eventId === target.eventId)
  if (index < 0 || !target.time) return
  for (let i = index + direction; i >= 0 && i < moments.length; i += direction) {
    const moment = moments[i]!
    if (!moment.time) return
    const observation = observations.get(moment.eventId)
    if (observation) return { moment, observation }
  }
}

/** Require the longest possible elapsed time, not the midpoint, to fit the budget. */
function nearby(start: WorldMoment, end: WorldMoment, maxGapHours: number) {
  const earliest = start.time?.earliest
  const latest = end.time?.latest
  if (earliest == null || latest == null || latest < earliest) return false
  // A wide source window may still lie in the future at the queried instant.
  if (start.time?.latest == null || start.time.latest > end.time!.earliest) return false
  return latest <= earliest + maxGapHours
}

/**
 * Historical fallback is never an inferred present-day location. An observation after
 * the target can corroborate an earlier sighting, but cannot establish one by itself.
 */
export function positionAt(
  timeline: WorldTimeline,
  observations: readonly PositionObservation[],
  options: { maxGapHours?: number } = {},
): PositionResult {
  const maxGap = persistenceWindow(options.maxGapHours)
  const byEvent = visibleObservations(timeline, observations)
  const direct = byEvent.get(timeline.target.eventId)
  if (direct) return observed(direct)
  const before = neighbour(timeline, byEvent, -1)
  if (!before || before.observation.kind !== 'sighting' || !before.observation.locationId)
    return result('UNKNOWN', 'unknown', [])
  const first = before.observation
  if (!nearby(before.moment, timeline.target, maxGap))
    return result('LAST_KNOWN', 'last-known', [first])
  const after = neighbour(timeline, byEvent, 1)
  if (after && corroborates(before, after, maxGap))
    return result('PROBABLE', 'interpolation', [first, after.observation])
  return result('POSSIBLE', 'persistence', [first])
}

function corroborates(before: Anchor, after: Anchor, maxGap: number) {
  return (
    after.observation.kind === 'sighting' &&
    after.observation.locationId === before.observation.locationId &&
    nearby(before.moment, after.moment, maxGap)
  )
}

function visibleObservations(
  timeline: WorldTimeline,
  observations: readonly PositionObservation[],
) {
  const ids = new Set(timeline.moments.map((moment) => moment.eventId))
  const visible = observations.filter(
    (item) =>
      ids.has(item.eventId) &&
      item.revealedAtChapter <= timeline.revealedThroughChapter &&
      (!item.supportedBy ||
        (item.eventId === timeline.target.eventId && item.supportedBy.every((id) => ids.has(id)))),
  )
  return new Map(resolveObservations(visible).map((item) => [item.eventId, item]))
}

function persistenceWindow(hours = 5 / 60) {
  if (!Number.isFinite(hours) || hours < 0) throw new RangeError('Invalid persistence window')
  return hours
}
