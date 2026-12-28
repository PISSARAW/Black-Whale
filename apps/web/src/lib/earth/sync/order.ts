import type { Moment } from '../history/chronicle.server'
import { windowOf } from './windows'
export function sequence(rows: Moment[], timed: boolean) {
  const all = rows.map((row, i) => ({ i, window: windowOf(row) }))
  if (!timed) return all.map((x) => x.i)
  // Lower bounds determine display order only. Ties stay in editorial order.
  return all
    .filter((x) => x.window)
    .sort((a, b) => a.window!.start - b.window!.start || a.i - b.i)
    .map((x) => x.i)
}
export function step(order: number[], index: number, delta: number) {
  const at = order.indexOf(index)
  if (at < 0) return delta > 0 ? order[0] : order.at(-1)
  return order[at + delta]
}
