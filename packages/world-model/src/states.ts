import type { WorldTimeline } from './temporal.js'

/** These are defaults for isolated observations, never a substitute for positionAt. */
export const statePolicies = Object.freeze({
  position: 'snapshot',
  health: 'snapshot',
  life: 'life',
  consciousness: 'snapshot',
  possession: 'snapshot',
  nen: 'snapshot',
  mission: 'durable',
  alliance: 'durable',
  authority: 'durable',
  knowledge: 'durable',
  identity: 'identity',
  intention: 'snapshot',
  access: 'snapshot',
  communication: 'snapshot',
} as const)

export type StateKind = keyof typeof statePolicies

export interface StateEvidence {
  subjectId: string
  kind: StateKind
  /** Independent facts (two assignments, two permissions, etc.) need independent keys. */
  key: string
  /** A null observation cuts off all earlier evidence for this key. */
  value: string | null
  eventId: string
  sourceId: string
  revealedAtChapter: number
  /** Exclusive end of an attested interval, never the inferred start of another state. */
  untilEventId?: string
}

export interface StateResult {
  subjectId: string
  kind: StateKind
  key: string
  value: string | null
  status: 'CONFIRMED' | 'PERSISTING' | 'HISTORICAL' | 'CONFLICT' | 'UNKNOWN'
  eventIds: string[]
  sourceIds: string[]
}

interface Placed extends StateEvidence {
  start: number
  end?: number
}

function death(row: StateEvidence) {
  return row.kind === 'life' && /^(dead|deceased|morte?|décédée?)$/iu.test(row.value?.trim() ?? '')
}

function durable(row: StateEvidence) {
  switch (statePolicies[row.kind]) {
    case 'durable':
      return true
    case 'identity':
      return ['identity', 'true-identity', 'canonical'].includes(row.key)
    case 'life':
      return death(row)
    default:
      return false
  }
}

function result(rows: Placed[], status: StateResult['status']): StateResult {
  const { subjectId, kind, key, value } = rows[0]!
  return {
    subjectId,
    kind,
    key,
    value: status === 'UNKNOWN' || status === 'CONFLICT' ? null : value,
    status,
    eventIds: [...new Set(rows.map((row) => row.eventId))],
    sourceIds: [...new Set(rows.map((row) => row.sourceId))].sort(),
  }
}

function active(row: Placed, target: number) {
  return row.end === undefined || target < row.end
}

/** Later snapshots replace defaults, but cannot silently rewrite a death or a proven interval. */
function resolve(rows: Placed[], target: number): StateResult {
  rows.sort((a, b) => a.start - b.start)
  const latest = rows.at(-1)!.start
  const recent = rows.filter((row) => row.start === latest)
  const current = recent.filter((row) => active(row, target))
  const breaks = current.filter((row) => row.value === null)
  if (breaks.length) return result(breaks, 'UNKNOWN')
  const reset = [...rows].reverse().find((row) => row.value === null)?.start ?? -1
  const binding = rows.filter(
    (row) =>
      row.start > reset &&
      row.start < latest &&
      active(row, target) &&
      (row.end !== undefined || death(row)),
  )
  const supporting = [...binding, ...current]
  if (!supporting.length) return result(recent, 'UNKNOWN')
  if (new Set(supporting.map((row) => row.value)).size > 1) return result(supporting, 'CONFLICT')
  if (latest === target || supporting.some((row) => row.end !== undefined))
    return result(supporting, 'CONFIRMED')
  return result(supporting, durable(supporting[0]!) ? 'PERSISTING' : 'HISTORICAL')
}

function disclosed(row: StateEvidence, limit: number, revoked: ReadonlySet<string>) {
  const chapter = row.revealedAtChapter
  return (
    Number.isSafeInteger(chapter) &&
    chapter > 0 &&
    chapter <= limit &&
    Boolean(row.sourceId.trim()) &&
    !revoked.has(row.sourceId.trim())
  )
}

function onSameClock(timeline: WorldTimeline, start: number, target: number) {
  return start === target || Boolean(timeline.target.time && timeline.moments[start]?.time)
}

/** Rebuild from the raw evidence after each disclosure or withdrawal. No result is reused as input. */
export function statesAt(
  timeline: WorldTimeline,
  rows: readonly StateEvidence[],
  revoked: ReadonlySet<string> = new Set(),
): StateResult[] {
  const indices = new Map(timeline.moments.map((moment, index) => [moment.eventId, index]))
  const target = indices.get(timeline.target.eventId)
  if (target === undefined) return []
  const withdrawn = new Set([...revoked].map((id) => id.trim()))
  const groups = new Map<string, Placed[]>()
  for (const row of rows) {
    if (!disclosed(row, timeline.revealedThroughChapter, withdrawn)) continue
    const start = indices.get(row.eventId)
    if (start === undefined || start > target) continue
    if (!onSameClock(timeline, start, target)) continue
    // Invisible or unknown ends convey no proof of continuity. An inverted
    // interval is already inactive at its own start and returns UNKNOWN.
    const end = row.untilEventId ? indices.get(row.untilEventId) : undefined
    const id = JSON.stringify([row.subjectId, row.kind, row.key])
    const group = groups.get(id) ?? []
    group.push({ ...row, sourceId: row.sourceId.trim(), start, end })
    groups.set(id, group)
  }
  return [...groups.keys()].sort().map((id) => resolve(groups.get(id)!, target))
}
