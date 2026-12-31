import {
  aspect,
  rubicutaRampFoot,
  rubicutaRampTop,
  type Point,
} from '@black-whale/island-kit/geography'

function smoothRange(value: number, lower: number, upper: number) {
  const t = Math.max(0, Math.min(1, (value - lower) / (upper - lower)))
  return t * t * (3 - 2 * t)
}

function distanceFromRamp(point: Point) {
  const span = rubicutaRampFoot.x - rubicutaRampTop.x
  const t = Math.max(0, Math.min(1, (point.x - rubicutaRampTop.x) / span))
  const axis = rubicutaRampTop.y + (rubicutaRampFoot.y - rubicutaRampTop.y) * t
  return Math.abs(point.y - axis) / aspect
}

export function rubicutaRampCut(point: Point) {
  if (point.x <= rubicutaRampTop.x || point.x >= rubicutaRampFoot.x + 1.45) return 0
  const rise = smoothRange(point.x, rubicutaRampTop.x, rubicutaRampFoot.x - 0.8)
  const apron = 1 - smoothRange(point.x, rubicutaRampFoot.x - 0.1, rubicutaRampFoot.x + 1.45)
  const verge = 1 - smoothRange(distanceFromRamp(point), 0.78, 2.15)
  return 0.98 * rise * apron * verge
}

export function onRubicutaRamp(point: Point) {
  return (
    point.x >= rubicutaRampTop.x - 1.55 &&
    point.x <= rubicutaRampFoot.x &&
    distanceFromRamp(point) < 0.72
  )
}
