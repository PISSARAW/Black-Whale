import { inAiaiPromenade } from './aiaiPromenade'
import { inDoriasVista } from './doriasTrailDetails'
import { aiaiPromenadeGate, aspect, type Point } from './geography'
import { inCavePassage } from './relativeTerrain'
import { onRubicutaRamp } from './rubicutaApproach'
import { inSoufrabiCoast, soufrabiCoastView } from './soufrabiApproach'

export function trailViewAt(point: Point) {
  return (
    onRubicutaRamp(point) ||
    inDoriasVista(point) ||
    inAiaiPromenade(point) ||
    inSoufrabiCoast(point) ||
    inCavePassage(point)
  )
}

export function guidedTrailView(
  point: Point,
  view: { yaw: number; pitch: number; exteriorPitch: number },
) {
  if (inSoufrabiCoast(point) && point.y >= soufrabiCoastView.y - 1) {
    return {
      yaw: Math.atan2(270.8 - point.x, (354 - point.y) / aspect),
      pitch: view.exteriorPitch + 0.04,
    }
  }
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
