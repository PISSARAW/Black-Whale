import type { Point } from '@black-whale/island-kit/geography'

export const limeiroTrailCart = {
  center: { x: 186.15, y: 196.2 },
  width: 1.18,
  depth: 1.4,
  height: 0.75,
}

export function inLimeiroApproach(point: Point) {
  return point.x >= 183.05 && point.x <= 193.2 && point.y >= 177.6 && point.y <= 213.6
}

export function inLimeiroWestApproach(point: Point) {
  return point.x >= 159.8 && point.x <= 184.4 && point.y >= 177.6 && point.y <= 187.4
}
