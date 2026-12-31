import { foldSearch } from '@black-whale/archive/search/text'

export const kinds = ['alliance', 'conflict', 'cooperation', 'control', 'protection'] as const
export type Kind = (typeof kinds)[number]
export const typeNames = {
  alliance: ['Alliance', 'Alliance'],
  conflict: ['Rivalry', 'Rivalité'],
  cooperation: ['Cooperation', 'Coopération'],
  control: ['Control', 'Contrôle'],
  protection: ['Protection', 'Protection'],
}
export type Actor = { id: string; name: string; short: string; aliases: string[]; group: boolean }
export type Edge = {
  id: string
  a: string
  b: string
  from: string
  to: string
  chapter: number
  type: Kind
  label: string
  evidence: string
  event: string
  ended: boolean
}
export type Graph = { plan: string; actors: Actor[]; edges: Edge[]; focus: string }
export type Range = { since: number; chapter: number; max: number }
export type Mode = 'map' | 'path' | 'compare'
export type Point = { x: number; y: number }
export const other = (e: Edge, id: string) => (e.a === id ? e.b : e.a)
export const touches = (e: Edge, id: string) => e.a === id || e.b === id
export const pair = (e: Edge) => [e.a, e.b].sort().join('/')
export function snapshot(edges: Edge[], chapter: number) {
  const links = new Map<string, Edge>()
  for (const edge of edges) {
    if (edge.chapter > chapter) continue
    const key = pair(edge)
    if (!links.has(key)) links.set(key, edge)
  }
  return [...links.values()].filter((e) => !e.ended)
}
export function changes(edges: Edge[], base: number, types: Kind[]) {
  const known = new Map(snapshot(edges, base).map((e) => [pair(e), e]))
  const final = new Map<string, Edge>()
  for (const edge of edges) {
    const key = pair(edge)
    if (edge.chapter > base && !final.has(key)) final.set(key, edge)
  }
  return [...final.values()].flatMap((edge) => {
    const previous = known.get(pair(edge))
    if (!types.includes(edge.type) || (!previous && edge.ended)) return []
    const state = edge.ended ? 'end' : previous ? 'change' : 'new'
    return [{ edge, previous, state }]
  })
}
export function adjacent(edges: Edge[], id: string) {
  return edges.filter((e) => touches(e, id))
}
// A chain explains proximity. It is never treated as a transitive alliance.
export function pathBetween(edges: Edge[], start: string, end: string) {
  const queue = [{ id: start, path: [] as Edge[] }]
  const seen = new Set([start])
  for (const { id, path } of queue) {
    if (id === end) return path
    for (const edge of adjacent(edges, id)) {
      const next = other(edge, id)
      if (seen.has(next)) continue
      seen.add(next)
      queue.push({ id: next, path: [...path, edge] })
    }
  }
  return []
}
export function findActors(actors: Actor[], q: string, edges: Edge[]) {
  const search = foldSearch(q)
  const linked = new Set(edges.flatMap((e) => [e.a, e.b]))
  return actors
    .flatMap((actor) => {
      const tags = [actor.name, actor.id, ...actor.aliases].map(foldSearch)
      const match = tags.some(
        (s) => s.includes(search) || s.replaceAll(' ', '').includes(search.replaceAll(' ', '')),
      )
      const score =
        Number(linked.has(actor.id)) +
        2 * Number(tags.some((s) => s.startsWith(search))) +
        4 * Number(tags.includes(search))
      return match ? [{ actor, score }] : []
    })
    .sort((a, b) => b.score - a.score || a.actor.short.localeCompare(b.actor.short))
    .map((x) => x.actor)
}
