import { adjacent } from '../survey/borders'
import type { Atlas } from '../types'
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
export const neighbours = adjacent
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
