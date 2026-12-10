import { inDoriasVista } from './doriasTrailDetails'
import { aspect, type Point } from './geography'
import { onRubicutaRamp } from './rubicutaApproach'

export function trailViewAt(point: Point) {
  return onRubicutaRamp(point) || inDoriasVista(point)
}

export function guidedTrailView(
  point: Point,
  view: { yaw: number; pitch: number; exteriorPitch: number },
) {
  if (!inDoriasVista(point) || point.y < 475) return view
  return {
    yaw: Math.atan2(133.3 - point.x, (473 - point.y) / aspect),
    pitch: view.exteriorPitch - 0.56,
  }
}
