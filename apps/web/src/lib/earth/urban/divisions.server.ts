import type { Atlas } from '../types'
import { nations } from './nations.server'
export function divisions(a: Atlas, cap: number) {
  const entries = nations(a, cap)
  if (entries.some((e) => e.id === 'he-034') && a.pins.some((p) => p.id === 'he-036')) {
    entries.push({
      id: 'he-035',
      name: a.fr ? 'District de Dentora' : 'Dentra District',
      kind: 'district',
      parent: 'he-034',
      focus: 'he-036',
    })
  }
  return entries
}
