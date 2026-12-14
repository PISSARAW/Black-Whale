import type { SolidHold } from './cast/worldPieces'
import type { LaplaceTimeline } from './laplaceTimeline'

/** A recorded world change is applied only where its original preconditions still hold. */
export type LaplacePatch =
  | { kind: 'value'; from: unknown; to: unknown }
  | { kind: 'fields'; fields: Record<string, LaplacePatch> }

function record(value: unknown): value is Record<string, unknown> {
  return (
    value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype
  )
}

function keysOf(a: Record<string, unknown>, b: Record<string, unknown>): Set<string> {
  return new Set([...Object.keys(a), ...Object.keys(b)])
}

function equal(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((value, i) => equal(value, b[i]))
  if (record(a) && record(b)) return [...keysOf(a, b)].every((key) => equal(a[key], b[key]))
  return false
}

export function laplacePatch(from: unknown, to: unknown): LaplacePatch | undefined {
  if (Object.is(from, to)) return undefined
  if (record(from) && record(to)) {
    const fields: Record<string, LaplacePatch> = Object.create(null)
    for (const key of keysOf(from, to)) {
      const patch = laplacePatch(from[key], to[key])
      if (patch) fields[key] = patch
    }
    return Object.keys(fields).length ? { kind: 'fields', fields } : undefined
  }
  return equal(from, to) ? undefined : { kind: 'value', from, to }
}

/** Each top-level entity change is atomic, so a conflicted object cannot be partly duplicated. */
function compatible(current: unknown, patch: LaplacePatch): boolean {
  if (patch.kind === 'value') return equal(current, patch.from)
  if (!record(current)) return false
  return Object.entries(patch.fields).every(([key, change]) => compatible(current[key], change))
}

function apply(current: unknown, patch: LaplacePatch): unknown {
  if (patch.kind === 'value') return patch.to
  if (!record(current)) return current
  const result = { ...current }
  for (const [key, change] of Object.entries(patch.fields)) {
    const value = apply(current[key], change)
    if (value === undefined) delete result[key]
    else result[key] = value
  }
  return result
}

const WORLD_ENTITY_MAPS = new Set([
  'cards',
  'holds',
  'landed',
  'signs',
  'solids',
  'vows',
  'winding',
])

const VISITOR_FIELDS = new Set([
  'body',
  'book',
  'cameFrom',
  'foreseen',
  'forcedZetsu',
  'emperorLifeHours',
  'gum',
  'holding',
  'pairing',
  'pinned',
  'puppet',
  'scarlet',
  'sealed',
  'trail',
  'windup',
])

/** The double can change the ship without taking over the real visitor's body or technique. */
export function laplaceWorldPatch<T extends object>(before: T, after: T): LaplacePatch | undefined {
  const change = laplacePatch(before, after)
  if (change?.kind !== 'fields') return change
  const fields = Object.fromEntries(
    Object.entries(change.fields).filter(([field]) => !VISITOR_FIELDS.has(field)),
  )
  return Object.keys(fields).length ? { kind: 'fields', fields } : undefined
}

export function applyLaplacePatch<T extends object>(
  current: T,
  patch: LaplacePatch,
  entityMaps: ReadonlySet<string> = WORLD_ENTITY_MAPS,
): T {
  if (patch.kind === 'value') return compatible(current, patch) ? (patch.to as T) : current
  const fields: Record<string, LaplacePatch> = Object.create(null)
  for (const [key, change] of Object.entries(patch.fields)) {
    const value = (current as Record<string, unknown>)[key]
    if (entityMaps.has(key) && record(value) && change.kind === 'fields') {
      const entities = Object.entries(change.fields).filter(([id, delta]) =>
        compatible(value[id], delta),
      )
      if (entities.length) fields[key] = { kind: 'fields', fields: Object.fromEntries(entities) }
    } else if (compatible(value, change)) {
      fields[key] = change
    }
  }
  return Object.keys(fields).length ? (apply(current, { kind: 'fields', fields }) as T) : current
}

interface SolidChange {
  id: string
  next: SolidHold
}

/** Scene-driven pushes use the same conflict rule as the page's discrete actions. */
export function applyTourSolidChange(
  read: () => Record<string, SolidHold>,
  change: SolidChange,
  timeline?: LaplaceTimeline,
): void {
  const { id, next } = change
  const solids = read()
  if (timeline?.phase === 'vision') {
    const previous = solids[id]
    const patch = laplacePatch(previous ? { ...previous } : undefined, { ...next })
    if (patch)
      timeline.record(() => {
        const current = read()
        if (compatible(current[id], patch)) current[id] = apply(current[id], patch) as SolidHold
      })
  }
  solids[id] = next
}
