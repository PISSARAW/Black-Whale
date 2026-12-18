import type { PositionObservation } from './positions.js'

type Observation = PositionObservation

function merge(rows: readonly Observation[], kind: Observation['kind']): Observation {
  const sources = rows.flatMap((row) => [row.sourceId, ...(row.sourceIds ?? [])])
  const sourceIds = [...new Set(sources.map((id) => id.trim()).filter(Boolean))].sort()
  const sourceId = sourceIds[0]
  const first = rows[0]
  if (!first || !sourceId) throw new Error('A position requires a source')
  const supportedBy = rows.flatMap((r) => r.supportedBy ?? [])
  return {
    ...(supportedBy.length ? { supportedBy } : {}),
    eventId: first.eventId,
    kind,
    locationId: kind === 'break' || kind === 'conflict' ? null : first.locationId,
    sourceId,
    sourceIds,
    revealedAtChapter: rows.reduce((latest, row) => Math.max(latest, row.revealedAtChapter), 0),
  }
}

function resolveEvent(rows: readonly Observation[]): Observation {
  if (rows.some((row) => row.kind === 'conflict')) return merge(rows, 'conflict')
  // An archived sighting is only a fallback, never a competing current location.
  const candidates =
    ['sighting', 'deduction', 'hint', 'history']
      .map((kind) => rows.filter((row) => row.kind === kind))
      .find((group) => group.length) ?? []
  const places = new Set(candidates.map((row) => row.locationId))
  if (places.size > 1) return merge(rows, 'conflict')

  // A discontinuity must still cut off interpolation even beside a position.
  const breaks = rows.filter((row) => row.kind === 'break')
  if (breaks.length) return merge(breaks, 'break')
  return merge(candidates, candidates[0]!.kind)
}

/**
 * Resolve one body's visible evidence, preserving first-event order. Pass raw
 * observations again after a withdrawal so a superseded hint can resurface.
 * Locations at the same event must use comparable, canonical space identifiers.
 */
export function resolveObservations(
  observations: readonly PositionObservation[],
): PositionObservation[] {
  const events = new Map<string, Observation[]>()
  for (const row of observations) {
    const group = events.get(row.eventId)
    if (group) group.push(row)
    else events.set(row.eventId, [row])
  }
  return [...events.values()].map(resolveEvent)
}
