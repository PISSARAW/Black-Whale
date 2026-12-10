import { inAiaiPromenade } from './aiaiPromenade'
import { inDoriasVista } from './doriasTrailDetails'
import { aiaiPromenadeGate, aspect, type Point } from './geography'
import { onRubicutaRamp } from './rubicutaApproach'

export function trailViewAt(point: Point) {
  return onRubicutaRamp(point) || inDoriasVista(point) || inAiaiPromenade(point)
}

export function guidedTrailView(
  point: Point,
  view: { yaw: number; pitch: number; exteriorPitch: number },
) {
  if (inAiaiPromenade(point) && point.y > 507) {
    return {
      yaw: Math.atan2(aiaiPromenadeGate.x - point.x, (aiaiPromenadeGate.y - point.y) / aspect),
      pitch: view.exteriorPitch + 0.08,
    }
  }
  if (!inDoriasVista(point) || point.y < 475) return view
  return {
    yaw: Math.atan2(133.3 - point.x, (473 - point.y) / aspect),
    pitch: view.exteriorPitch - 0.56,
  }
}
