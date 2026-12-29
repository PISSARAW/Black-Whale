import type { Drawing, Piece, Scene } from './document'
import { connect } from './connectors'

function edit(original: string, next: string) {
  let start = 0,
    end = 0
  while (start < original.length && original[start] === next[start]) start++
  const max = Math.min(original.length, next.length) - start
  while (end < max && original.at(-1 - end) === next.at(-1 - end)) end++
  return { start, end: original.length - end, insert: next.slice(start, next.length - end) }
}
// Preserve disjoint edits. If two people rewrote the same words, keep both versions.
export function mergeText(base: string, mine: string, theirs: string) {
  if (theirs === base || theirs === mine) return mine
  if (mine === base) return theirs
  const [a, b] = [edit(base, mine), edit(base, theirs)].sort((x, y) => x.start - y.start)
  if (a.end > b.start || a.start === b.start) return null
  return (
    base.slice(0, a.start) + a.insert + base.slice(a.end, b.start) + b.insert + base.slice(b.end)
  )
}
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
export function sameDrawing(a: Drawing, b?: Drawing) {
  return (
    !!b &&
    a.name === b.name &&
    a.chapter === b.chapter &&
    equal(a.items, b.items) &&
    equal(a.scenes ?? [], b.scenes ?? [])
  )
}
function fields<T extends object>(before: T, local: T, remote: T): T {
  const result = { ...remote }
  for (const key of Object.keys({ ...before, ...local }) as (keyof T)[]) {
    if (!equal(before[key], local[key])) result[key] = local[key]
  }
  return result
}
function reconcile(before: Piece, mine: Piece, theirs: Piece) {
  const next = fields(before, mine, theirs)
  const text = mergeText(before.text, mine.text, theirs.text)
  if (text !== null && text.length <= 2000) return [{ ...next, text }]
  return [
    { ...next, text: theirs.text },
    {
      ...mine,
      id: crypto.randomUUID(),
      group: undefined,
      locked: false,
      x: mine.x + mine.w + 18,
      conflict: true,
    },
  ]
}
function combine(base: Piece[], mine: Piece[], theirs: Piece[]) {
  const before = new Map(base.map((i) => [i.id, i]))
  const local = new Map(mine.map((i) => [i.id, i]))
  const remote = new Map(theirs.map((i) => [i.id, i]))
  const order = (items: Piece[]) =>
    items
      .filter((i) => before.has(i.id) && local.has(i.id))
      .map((i) => i.id)
      .join(',')
  const source = order(base) === order(mine) ? [...theirs, ...mine] : [...mine, ...theirs]
  const ids = new Set(source.map((i) => i.id))
  return [...ids].flatMap((id) => {
    const a = before.get(id),
      b = local.get(id),
      c = remote.get(id)
    if (!a) return [b ?? c!]
    if (!b || !c) {
      const remaining = b ?? c
      return remaining && remaining.text !== a.text ? [{ ...remaining, conflict: true }] : []
    }
    return reconcile(a, b, c)
  })
}
function sceneList(base: Scene[], mine: Scene[], theirs: Scene[]) {
  const before = new Map(base.map((i) => [i.id, i]))
  const next = new Map(theirs.map((i) => [i.id, i]))
  for (const id of before.keys()) if (!mine.some((s) => s.id === id)) next.delete(id)
  for (const s of mine) {
    const original = before.get(s.id)
    if (!original) next.set(s.id, s)
    else if (next.has(s.id)) next.set(s.id, fields(original, s, next.get(s.id)!))
  }
  return [...next.values()].sort((a, b) => a.order - b.order)
}
export function merge(base: Drawing, local: Drawing, remote: Drawing): Drawing {
  const scenes = sceneList(base.scenes ?? [], local.scenes ?? [], remote.scenes ?? [])
  return {
    name: base.name === local.name ? remote.name : local.name,
    chapter: remote.chapter,
    items: connect(combine(base.items, local.items, remote.items)),
    ...(scenes.length ? { scenes } : {}),
  }
}
