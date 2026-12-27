import type { Log } from './log.server'
import { duration } from './waters'
import { clockOf, dayOf } from '../../../../../../packages/domain/src/voyage-clock'
export function instant(hours: number, fr: boolean) {
  return (fr ? 'J' : 'D') + dayOf(hours) + ' · ' + clockOf(hours)
}
export function windowLabel(e: Log[number], fr: boolean) {
  const start = instant(e.from, fr)
  if (e.to === null) return (fr ? 'Dès ' : 'From ') + start
  return e.to === e.from ? start : start + ' – ' + instant(e.to, fr)
}
export function advance(hours: number, seconds: number) {
  return Math.min(duration, hours + Math.max(0, seconds) * 24)
}
export function selected(log: Log, id: string | null) {
  const i = log.findIndex((e) => e.id === id)
  return i < 0 ? log.length - 1 : i
}
