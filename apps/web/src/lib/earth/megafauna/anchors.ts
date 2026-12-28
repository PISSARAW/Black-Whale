import type { XY } from '../types'
// Editorial anchors in the atlas window. Never feed these into route or survey data.
const positions: XY[] = [
  [0.535, 0.445],
  [0.535, 0.555],
  [0.602, 0.564],
  [0.655, 0.405],
  [0.692, 0.595],
  [0.437, 0.456],
  [0.34, 0.423],
  [0.392, 0.352],
  [0.426, 0.402],
  [0.485, 0.359],
  [0.535, 0.385],
  [0.623, 0.283],
  [0.595, 0.344],
  [0.269, 0.438],
  [0.608, 0.122],
  [0.552, 0.154],
  [0.445, 0.174],
  [0.35, 0.124],
  [0.305, 0.165],
  [0.38, 0.202],
  [0.59, 0.05],
  [0.887, 0.279],
  [0.752, 0.098],
  [0.798, 0.14],
  [0.86, 0.19],
]
export function anchor(id: string): XY {
  const point = positions[Number(id.slice(1)) - 1]
  if (!point) throw new RangeError(id)
  return point
}
