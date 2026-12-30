import { readPlan, type Layer, type Plan, type Pin } from './atlas'
import { project, type Story } from './narrative'
export type MergeOptions = {
  mode: 'layers' | 'append' | 'update' | 'replace'
  target: number
  source: number
  key: string
}
export function imported(plan: Plan, story: Story) {
  if (project(plan, story) !== plan) throw Error('spoiler')
  return plan
}
function matchKey(pin: Pin, key: string) {
  const value = key.startsWith('field:')
    ? pin.fields?.[key.slice(6)]
    : pin[key as 'label' | 'character' | 'space']
  return value?.trim().toLowerCase()
}
function indexBy(pins: Pin[], key: string) {
  const byId = new Map<string, Pin>()
  for (const pin of pins) {
    const id = matchKey(pin, key)
    if (!id || byId.has(id)) throw Error('ambiguous')
    byId.set(id, pin)
  }
  return byId
}
function update(old: Pin, next: Pin) {
  return {
    ...old,
    ...next,
    chapter: Math.max(old.chapter ?? 0, next.chapter ?? 0),
    note: next.note || old.note,
    color: old.color,
    icon: old.icon,
    fields: { ...old.fields, ...next.fields },
  }
}
function upsert(pins: Pin[], incoming: Pin[], key: string) {
  indexBy(pins, key)
  const changes = indexBy(incoming, key)
  let updated = 0
  const result = pins.map((pin) => {
    const id = matchKey(pin, key)!
    const next = changes.get(id)
    if (!next) return pin
    changes.delete(id)
    updated++
    return update(pin, next)
  })
  return { pins: [...result, ...changes.values()], updated }
}
function protect(plan: Plan) {
  const stamp = <T extends { chapter?: number }>(v: T) => ({
    ...v,
    chapter: v.chapter ?? plan.chapter,
  })
  return plan.layers.map((l) => ({
    ...l,
    pins: l.pins.map(stamp),
    drawings: l.drawings.map(stamp),
  })) as Layer[]
}
function combine(target: Layer, source: Layer, o: MergeOptions) {
  if (o.mode === 'update') return upsert(target.pins, source.pins, o.key)
  return { pins: o.mode === 'append' ? [...target.pins, ...source.pins] : source.pins, updated: 0 }
}
export function mergePlans(base: Plan, input: Plan, o: MergeOptions) {
  const columns = [...new Set([...(base.columns ?? []), ...(input.columns ?? [])])]
  const formats = { ...input.formats, ...base.formats }
  const layers = protect(base)
  const incoming = protect(input)
  let updated = 0
  if (o.mode === 'layers') layers.push(...incoming)
  else {
    const target = layers[o.target],
      source = incoming[o.source]
    const change = combine(target, source, o)
    updated = change.updated
    layers[o.target] = { ...target, pins: change.pins }
  }
  const plan = readPlan({
    ...base,
    chapter: Math.max(input.chapter, base.chapter),
    columns,
    formats,
    layers,
  })
  const count = (l: Layer[]) => l.reduce((n, row) => n + row.pins.length, 0)
  const added = o.mode === 'layers' ? count(incoming) : incoming[o.source].pins.length - updated
  return {
    plan,
    added,
    updated,
    removed: o.mode === 'replace' ? base.layers[o.target].pins.length : 0,
  }
}
