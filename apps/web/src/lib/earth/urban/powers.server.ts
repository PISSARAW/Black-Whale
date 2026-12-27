import type { Atlas, Patch, XY } from '../types'
export type Entry = {
  id: string
  name: string
  kind: 'power' | 'member' | 'country' | 'district' | 'city'
  focus?: string
  parent?: string
  adjacent?: string[]
}
const titles = [
  ['Republic of Minbo', 'République de Minbo'],
  ['Kingdom of Kukan’yu', 'Royaume de Kukan’yu'],
  ['United States of Saherta', 'États-Unis de Saherta'],
  ['Begerossé Union', 'Union de Begerossé'],
  ['Ochima Federation', 'Fédération d’Ochima'],
  ['Kakin Empire', 'Empire de Kakin'],
]
function edges({ ring }: Patch) {
  const key = ([x, y]: XY) => x.toFixed(8) + ',' + y.toFixed(8)
  return ring.slice(1).map((p, i) => [key(ring[i]!), key(p)].sort().join('/'))
}
// Only shared segments count. A single contact point is not a land border.
export function neighbours(p: Patch, all: Patch[]) {
  const sides = new Set(edges(p))
  return all.filter((q) => q !== p && edges(q).some((e) => sides.has(e))).map((q) => q.id)
}
export function powersIndex(a: Atlas): Entry[] {
  const areas = a.patches.filter((p) => p.band === 'nation')
  return areas.map((p) => {
    const n = Number(p.id.slice(3))
    return {
      id: p.id,
      focus: p.id,
      name: titles[n - 3]![a.fr ? 1 : 0]!,
      kind: 'power',
      parent: n === 5 ? 'he-001' : n >= 7 ? 'he-002' : undefined,
      adjacent: neighbours(p, areas),
    }
  })
}
