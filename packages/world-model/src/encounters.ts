import type { PositionResult } from './positions.js'
import { routeBetween, type Passage } from './routes.js'

/** One already visible physical body. Omit atSeconds if the voyage time is approximate. */
export interface EncounterPosition {
  position: PositionResult
  /** A canonical, mutually exclusive physical space, not an alias or a containing zone. */
  exact: boolean
  /** The target atomic scene, never the source of a carried-forward sighting. */
  eventId?: string
  atSeconds?: number
}

type EncounterStatus = 'NECESSARY' | 'POSSIBLE' | 'EXCLUDED' | 'UNKNOWN'
type AlibiStatus = 'COMPATIBLE' | 'CONTRADICTORY' | 'UNKNOWN'

function citations(a: EncounterPosition, b: EncounterPosition) {
  return [...new Set([...a.position.sourceIds, ...b.position.sourceIds])]
}

function located(point: EncounterPosition) {
  const { position } = point
  return (
    Boolean(position.locationId?.trim()) &&
    position.sourceIds.some((source) => source.trim()) &&
    ['CONFIRMED', 'PROBABLE', 'POSSIBLE'].includes(position.status)
  )
}

function timed(point: EncounterPosition) {
  const { atSeconds } = point
  return atSeconds !== undefined && Number.isFinite(atSeconds) && atSeconds >= 0
}

function sameInstant(a: EncounterPosition, b: EncounterPosition) {
  if (a.eventId !== undefined && b.eventId !== undefined) {
    if (!a.eventId.trim() || a.eventId !== b.eventId) return false
    if (a.atSeconds === undefined || b.atSeconds === undefined) return true
  }
  return timed(a) && timed(b) && a.atSeconds === b.atSeconds
}

function fixed(point: EncounterPosition) {
  return point.exact && point.position.status === 'CONFIRMED'
}

function comparePlaces(a: EncounterPosition, b: EncounterPosition): EncounterStatus {
  if (!located(a) || !located(b) || !sameInstant(a, b)) return 'UNKNOWN'
  const together = a.position.locationId === b.position.locationId
  if (fixed(a) && fixed(b)) return together ? 'NECESSARY' : 'EXCLUDED'
  return together ? 'POSSIBLE' : 'UNKNOWN'
}

/** Compare distinct bodies at one instant. Even necessary co-presence implies no interaction. */
export function encounterAt(a: EncounterPosition, b: EncounterPosition) {
  return {
    status: comparePlaces(a, b),
    sourceIds: citations(a, b),
    interaction: 'UNKNOWN' as const,
  }
}

/** Compare a sourced alibi claim with an independent observation of the same body. */
export function assessAlibi(claim: EncounterPosition, observation: EncounterPosition) {
  let status: AlibiStatus = 'UNKNOWN'
  if (located(claim) && located(observation) && sameInstant(claim, observation)) {
    if (claim.exact && fixed(observation)) {
      status =
        claim.position.locationId === observation.position.locationId
          ? 'COMPATIBLE'
          : 'CONTRADICTORY'
    }
  }
  return { status, sourceIds: citations(claim, observation), interaction: 'UNKNOWN' as const }
}

export interface InterventionQuery {
  before: EncounterPosition
  after: EncounterPosition
  /** Exact, canonical intervention site. */
  locationId: string
  durationSeconds?: number
  complete?: boolean
}

export interface InterventionWindow {
  status: 'FEASIBLE' | 'EXCLUDED' | 'UNKNOWN'
  earliestStart: number | null
  latestStart: number | null
  sourceIds: string[]
}

function unavailable(
  sourceIds: string[],
  status: 'UNKNOWN' | 'EXCLUDED' = 'UNKNOWN',
): InterventionWindow {
  return { status, sourceIds, earliestStart: null, latestStart: null }
}

/**
 * Use the same P2 shortest-path primitive on each bound independently. A missing
 * upper bound cannot certify a journey. A missing minimum cannot disprove it.
 */
function trips(
  edges: readonly Passage[],
  query: InterventionQuery,
  bound: 'minSeconds' | 'maxSeconds',
) {
  const graph = projectedEdges(edges, bound)
  const budget = query.after.atSeconds! - query.before.atSeconds!
  const outbound = routeBetween(graph, {
    from: query.before.position.locationId!,
    to: query.locationId,
    availableSeconds: budget,
  })
  const inbound = routeBetween(graph, {
    from: query.locationId,
    to: query.after.position.locationId!,
    availableSeconds: budget,
  })
  const sources = citations(query.before, query.after)
  const sourceIds = [...new Set([...sources, ...outbound.sourceIds, ...inbound.sourceIds])]
  const earliest = query.before.atSeconds! + (outbound.minimumSeconds ?? Infinity)
  const latest =
    query.after.atSeconds! - (inbound.minimumSeconds ?? Infinity) - (query.durationSeconds ?? 0)
  return { earliest, latest, sourceIds }
}

function validWindow(query: InterventionQuery) {
  const { before, after } = query
  return (
    timed(before) &&
    timed(after) &&
    located(before) &&
    fixed(before) &&
    located(after) &&
    fixed(after) &&
    before.atSeconds! <= after.atSeconds! &&
    Boolean(query.locationId.trim())
  )
}

/** A certified window of start times, including the time to reach the next observation. */
export function interventionWindow(
  edges: readonly Passage[],
  query: InterventionQuery,
): InterventionWindow {
  const duration = query.durationSeconds ?? 0
  if (!Number.isFinite(duration) || duration < 0) throw new RangeError('Invalid duration')
  if (!validWindow(query)) return unavailable(citations(query.before, query.after))
  const safe = trips(edges, query, 'maxSeconds')
  if (safe.earliest <= safe.latest) {
    return {
      status: 'FEASIBLE',
      earliestStart: safe.earliest,
      latestStart: safe.latest,
      sourceIds: safe.sourceIds,
    }
  }
  const optimistic = trips(edges, query, 'minSeconds')
  const excluded = query.complete && optimistic.earliest > optimistic.latest
  return unavailable(optimistic.sourceIds, excluded ? 'EXCLUDED' : 'UNKNOWN')
}

function projectedEdges(edges: readonly Passage[], bound: 'minSeconds' | 'maxSeconds') {
  const graph: Passage[] = []
  for (const edge of edges) {
    if ((edge.minSeconds ?? 0) > (edge.maxSeconds ?? Infinity))
      throw new RangeError('Inverted passage bounds')
    if (bound === 'maxSeconds' && edge.maxSeconds === undefined) continue
    const seconds = edge[bound] ?? 0
    graph.push({ ...edge, minSeconds: seconds, maxSeconds: seconds })
  }
  return graph
}
