import type { Moment } from '../history/chronicle.server'
export type Stamp = Pick<Moment, 'hours' | 'until' | 'basis' | 'community'>
export function windowOf(row: Stamp) {
  const start = row.hours,
    end = row.until
  if (start == null || !Number.isFinite(start) || start < 0) return
  if (end != null && (!Number.isFinite(end) || end < start)) return
  return { start, end: end ?? Infinity, point: start === end && row.basis !== 'bracketed' }
}
export function relation(a: Stamp, b: Stamp) {
  const x = windowOf(a),
    y = windowOf(b)
  if (!x || !y || x.start > y.end || y.start > x.end) return
  if (x.point && y.point) return 'same'
  return Number.isFinite(x.end) && Number.isFinite(y.end) ? 'possible' : 'open'
}
export function peers(rows: Moment[], index: number) {
  const current = rows[index]
  if (!current) return []
  return rows.flatMap((row, i) => {
    const kind = relation(current, row)
    return i !== index && kind ? [{ i, row, kind }] : []
  })
}
