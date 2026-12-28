import type { Atlas } from '../types'
import { categoryLabels } from '../bridge/categories'
export function fold(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLowerCase().trim()
}
export function searchIndex(a: Atlas) {
  const entries = new Map((a.directory ?? []).map((e) => [e.id, e]))
  const pins = new Set(a.pins.map((p) => p.id))
  const categories = categoryLabels(a.fr)
  const rows = a.pins.map((pin) => ({
    id: pin.id,
    label: pin.label,
    hint: '↗',
    key: fold(
      [
        pin.label,
        entries.get(pin.id)?.name,
        pin.id === 'he-047' ? 'Yorknew City York Shin' : '',
      ].join(' '),
    ),
  }))
  for (const e of entries.values())
    if (!pins.has(e.id))
      rows.push({ id: e.id, label: e.name, hint: categories[e.kind], key: fold(e.name) })
  return {
    entryFor: (id: string) => entries.get(id),
    find: (query: string) => {
      const needle = fold(query)
      return needle ? rows.filter((row) => row.key.includes(needle)) : rows
    },
  }
}
