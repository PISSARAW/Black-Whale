import type { Link, Mode } from './graph'
// Assumptions only. No schedules or real-world connections are inferred.
export const rates = { road: 60, rail: 110, ferry: 35, air: 65 } satisfies Record<Mode, number>
export const modes = Object.keys(rates) as Mode[]
export const wait = { road: 0, rail: 0.25, ferry: 0.5, air: 1 } satisfies Record<Mode, number>
export type Options = {
  modes: Mode[]
  priority: 'time' | 'distance'
  island: boolean
  closed?: number
}
export function allowed(edge: Link, options: Options) {
  return (
    edge.from !== options.closed &&
    edge.to !== options.closed &&
    options.modes.includes(edge.mode) &&
    (!edge.restricted || options.island)
  )
}
export function timing(edge: Link, previous?: Mode) {
  const transfer = previous !== undefined && previous !== edge.mode
  const delay = previous === edge.mode ? 0 : wait[edge.mode] + (transfer ? 0.25 : 0)
  return { delay, hours: edge.km / rates[edge.mode] + delay, transfer }
}
