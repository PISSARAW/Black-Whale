import type { Atlas } from '../types'
import { corridors } from '../journey/corridors'
import { sail } from '../journey/sail'
import { duration } from '../journey/waters'
import { pose } from './camera'
export function crossing(atlas: Atlas) {
  if (!atlas.pins.some((p) => p.id === 'he-115') || !atlas.pins.some((p) => p.id === 'he-120'))
    return
  return corridors(atlas)[0]
}
export function voyage(atlas: Atlas, zoom: number, rough: boolean) {
  const route = crossing(atlas)
  if (!route) return
  return (t: number, time: number) => {
    const hours = t * duration
    return { pose: pose(sail(route, hours).at, zoom), overlay: { route, hours, time, rough } }
  }
}
