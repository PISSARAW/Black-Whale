import type { Stop } from '$lib/war/movements/model'
import type { Frame } from './scene'

// One documented visit per location. These are separate observations, often
// chapters apart, so a group here would not imply people met in the room.
export function visits(stops: Stop[], current?: Stop) {
  if (!current) return []
  const pins = new Map<string, Stop>()
  for (const stop of [current, ...stops.slice().reverse()]) {
    if (!stop.pin) continue
    const key = stop.pin.x + ',' + stop.pin.y
    if (!pins.has(key)) pins.set(key, stop)
  }
  return [...pins.values()]
}

export function markers(stops: Stop[], picture?: Frame) {
  const placed: { x: number; y: number; stop: Stop; selected: boolean }[] = []
  if (!picture) return placed
  for (const [i, stop] of stops.entries()) {
    const p = picture.points[i]
    if (!p?.visible) continue
    if (
      placed.some((q) => Math.abs(p.x - q.x) < (q.selected ? 100 : 38) && Math.abs(p.y - q.y) < 46)
    )
      continue
    placed.push({ ...p, stop, selected: i === 0 })
    if (placed.length === 12) break
  }
  return placed
}
