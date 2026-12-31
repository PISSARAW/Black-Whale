import type { Atlas, XY } from '../types'
import type { Moment } from '../history/chronicle.server'
import { corridors } from '../journey/corridors'
import { sail } from '../journey/sail'
import { windowOf } from './windows'
import type { Overlay } from '../journey/overlay'
export type Frame = { hours?: number; overlay?: Overlay; target?: XY }
function position(pin?: Atlas['pins'][number]) {
  return pin?.survey?.precision === 'unknown' ? undefined : pin?.at
}
export function frame(atlas: Atlas, row: Moment): Frame {
  const stamp = windowOf(row)
  const pin = atlas.pins.find((p) => p.id === row.site)
  const base = { time: 0, rough: false, hours: stamp?.start ?? 0 }
  if (stamp && atlas.pins.some((p) => p.id === 'he-115')) {
    const route = corridors(atlas)[0]
    if (route && ['black-whale-1', 'Tier 5'].includes(row.site))
      return {
        hours: stamp.start,
        overlay: { ...base, route, end: row.until },
        target: sail(route, stamp.start).at,
      }
  }
  const at = position(pin)
  return { hours: stamp?.start, overlay: at ? { ...base, at } : undefined, target: at }
}
