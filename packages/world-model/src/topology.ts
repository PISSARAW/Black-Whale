import type { Passage } from './routes.js'

interface Pair {
  a: string
  b: string
}

interface Space {
  id: string
  tierId: string
  locationId: string | null
  source: string
}

interface Link {
  from: string
  to: string
  kind: string
  source: string
  at?: readonly number[]
  viewOnly?: boolean
  retractable?: boolean
}

/** Structural subset of the tour plan. Space ids, never location ids, are vertices. */
export interface ShipPlan {
  spaces: readonly Space[]
  doors: readonly (Pair & { reason: string })[]
  links: readonly Link[]
  seals: readonly Pair[]
}

export interface TopologyScope {
  allowedLocationIds: ReadonlySet<string>
  /** Undefined only for unrestricted reading. */
  revealedThroughChapter?: number
  /** Shared-wall openings computed by the tour, including its envelope and seal rules. */
  doorways?: readonly Pair[]
}

const key = ({ a, b }: Pair) => [a, b].sort().join('|')

/** Require a chapter citation, then check every number in ranges and compound citations. */
function readable(source: string, limit?: number): boolean {
  if (limit === undefined) return true
  if (!/\b(?:chs?\.?|chapters?)\s*\d{3}\b/i.test(source)) return false
  const references = source.match(/\b\d{3}\b/g) ?? []
  return references.length > 0 && references.every((value) => Number(value) <= limit)
}

function visibleSpaces(plan: ShipPlan, scope: TopologyScope) {
  const locationBySpace = new Map<string, string>()
  const tierBySpace = new Map<string, string>()
  const candidates = new Map<string, string[]>()
  for (const { id, locationId, tierId, source } of plan.spaces) {
    if (!locationId || !scope.allowedLocationIds.has(locationId)) continue
    if (!readable(source, scope.revealedThroughChapter)) continue
    locationBySpace.set(id, locationId)
    tierBySpace.set(id, tierId)
    const group = candidates.get(locationId) ?? []
    group.push(id)
    candidates.set(locationId, group)
  }
  const entryByLocation = new Map<string, string>()
  for (const [location, ids] of candidates) {
    // The apartment shell has the location slug. Subrooms never collapse into it.
    if (ids.includes(location)) entryByLocation.set(location, location)
    else if (ids.length === 1) entryByLocation.set(location, ids[0]!)
  }
  return { locationBySpace, tierBySpace, entryByLocation }
}

function sharesDeck({ a, b }: Pair, tiers: ReadonlyMap<string, string>) {
  return a !== b && tiers.has(a) && tiers.get(a) === tiers.get(b)
}

function openings(plan: ShipPlan, scope: TopologyScope, tierBySpace: Map<string, string>) {
  const doors = new Map(plan.doors.map((door) => [key(door), door]))
  const sealed = new Set(plan.seals.map(key))
  const passages = new Map<string, Passage>()
  for (const pair of scope.doorways ?? plan.doors) {
    const { a, b } = pair
    const id = key(pair)
    if (sealed.has(id) || !sharesDeck(pair, tierBySpace)) continue
    const door = doors.get(id)
    // An undated geometric opening is only a reconstruction for unrestricted readers.
    if (!readable(door?.reason ?? '', scope.revealedThroughChapter)) continue
    passages.set(id, { from: a, to: b, sourceId: `blueprint:${door ? 'door' : 'wall'}:${id}` })
  }
  return [...passages.values()]
}

function physical(link: Link) {
  return !link.viewOnly && !link.retractable && ['door', 'stair', 'bulkhead'].includes(link.kind)
}

export function buildTopology(plan: ShipPlan, scope: TopologyScope) {
  const { locationBySpace, tierBySpace, entryByLocation } = visibleSpaces(plan, scope)
  const passages = openings(plan, scope, tierBySpace)
  const sealed = new Set(plan.seals.map(key))
  for (const link of plan.links) {
    const { from, to, source } = link
    if (!physical(link) || !readable(source, scope.revealedThroughChapter)) continue
    if (!locationBySpace.has(from) || !locationBySpace.has(to)) continue
    if (from === to || sealed.has(key({ a: from, b: to }))) continue
    const position = link.at?.join(',') ?? ''
    passages.push({ from, to, sourceId: `blueprint:link:${link.kind}:${from}|${to}:${position}` })
  }
  return { passages, locationBySpace, entryByLocation }
}
