import { greedPixel } from './planet.js'
import { plot, type Area } from './projection.js'
import { greed } from './islands.js'
import { north, west, yorbian } from './mainlands.js'
import type { PlaceId } from '../model.js'
import type { Point } from '../coordinates.js'
function anchor(place: PlaceId, host: Area, pixel: Point) {
  return {
    place,
    host: host.id,
    view: host.view,
    point: plot(pixel),
    source: 'world',
    level: 'hypothesis',
    accuracy: 'schematic',
  } as const
}
export const landmarks = [
  anchor('he-031', west, [24, 64]),
  anchor('he-036', north, [40, 29]),
  anchor('he-044', north, [90, 51]),
  anchor('he-047', yorbian, [18, 139]),
  anchor('he-066', greed, greedPixel([105, 138])),
]
