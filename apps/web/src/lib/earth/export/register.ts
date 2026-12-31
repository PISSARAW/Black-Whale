import type { Atlas } from '../types'
import { sheet, position, type Selection } from './sheet'
export function register(a: Atlas, s: Selection) {
  const edition = a.limit ?? 'all'
  const frame = a.outer ? 'world' : 'human'
  return sheet(a, s).map((p, i) => ({
    number: i + 1,
    id: p.id,
    label: p.label,
    group: p.group,
    visibilityChapter: p.chapter,
    edition,
    frame,
    origin: p.survey?.origin ?? 'simulation',
    precision: p.survey?.precision ?? 'estimated',
    x: position(p)?.[0] ?? null,
    y: position(p)?.[1] ?? null,
  }))
}
function cell(value: string | number | null) {
  const text = String(value ?? '')
  const prefix = typeof value === 'string' && /^\s*[=+@-]/.test(text) ? "'" : ''
  return '"' + prefix + text.replaceAll('"', '""') + '"'
}
export function csv(rows: ReturnType<typeof register>) {
  if (!rows.length) return ''
  return (
    '\ufeff' +
    [Object.keys(rows[0]!), ...rows.map((r) => Object.values(r))]
      .map((row) => row.map(cell).join(','))
      .join('\r\n')
  )
}
