import { intersects, type Box } from '$lib/components/map/markerLayout'
import type { Place } from './places'
import type { Point } from './camera'

export function compactLabels(places: Place[], pins: Point[], width: number) {
  const scale = width / 1000
  const taken: Box[] = pins.map((p) => ({
    x: p.x * scale - 18,
    y: p.y * scale - 18,
    width: 36,
    height: 36,
  }))
  return places.flatMap((place) => {
    const names = place.short
    if (!names) return []
    const w = Math.max(names[0].length, names[1].length) * 6 + 4
    const box = { x: place.x * scale - w / 2, y: place.y * scale - 8, width: w, height: 16 }
    if (taken.some((other) => intersects(box, other))) return []
    taken.push(box)
    return [{ place, names }]
  })
}
