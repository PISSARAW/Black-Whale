import { greedPixel } from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import { greed } from './journey/greed.server'
import { code } from './journey/region'
import type { Atlas, XY } from './types'

// Speculative atlas positions in human-map pixels. Keep Masadora separate
// from the island's coastal arrival so both can be visited independently.
const island: Record<number, XY> = {
  67: [103.7, 139.1],
  68: [104.45, 139.85],
  69: [104.1, 138.3],
  70: [105.45, 138.16],
  71: [105.1, 139],
  72: [104.65, 137.25],
  73: [105.9, 136.78],
  74: [106.8, 137.25],
  75: [106.35, 138.32],
  76: [107.5, 139.04],
  77: [106.7, 139.72],
  78: [103.62, 138.52],
  79: [104.16, 137.48],
  80: [105.92, 139.31],
  81: [105.23, 140.42],
}
export function regions(a: Atlas, cap: number, convert: (p: XY) => XY) {
  function add(id: number, label: string, point: XY) {
    const [x, y] = point
    const chapter = id === 60 ? 102 : id === 63 ? 0 : 185
    const zoom = id >= 67 ? (a.outer ? 35 : 23) : 28
    a.pins.push({
      id: code(id),
      label,
      at: convert([x / 256, y / 179]),
      group: 'site',
      zoom,
      chapter,
      estimated: true,
      island: id >= 67,
    })
  }
  if (cap >= 102) add(60, 'Meteor City', [68, 39])
  if (cap === Infinity) add(63, 'Lukso', [38, 120])
  if (cap < 185) return
  const anchor = a.pins.find((p) => p.id === 'he-066')!
  anchor.zoom = a.outer ? 31.25 : 21
  for (const [id, , , , en, fr] of greed.nodes) add(id, a.fr ? fr : en, greedPixel(island[id]!))
}
