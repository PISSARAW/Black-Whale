import type { Atlas } from '../types'
import { neighbours, powersIndex, type Entry } from './powers.server'
// Unresolved chapter references remain exclusive to unrestricted reading.
const unplaced = [
  ['he-009', 12, 'Jappon', 'Japon'],
  ['he-010', 185, 'Kotoritana', 'Kotoritana'],
  ['he-011', 119, 'Egypersia', 'Égypersia'],
  ['he-012', Infinity, 'Yul', 'Yul'],
  ['he-013', Infinity, 'Lubo', 'Lubo'],
  ['he-034', 43, 'Republic of Padokea', 'République de Padokia'],
  ['he-165', 102, 'Lapet Republic', 'République de Lapet'],
  ['he-179', Infinity, 'Midonite', 'Midonite'],
] as const
export function nations(a: Atlas, cap: number) {
  const entries = powersIndex(a)
  const members = a.patches.filter((p) => p.band === 'member')
  for (const p of members) {
    const pin = a.pins.find((v) => v.id === p.id)
    if (pin)
      entries.push({
        id: p.id,
        focus: p.id,
        kind: 'member',
        parent: 'he-083',
        name: pin.label,
        adjacent: neighbours(p, members),
      })
  }
  for (const [id, gate, en, fr] of unplaced) {
    if (cap >= gate) entries.push({ id, kind: 'country', name: a.fr ? fr : en } satisfies Entry)
  }
  return entries
}
