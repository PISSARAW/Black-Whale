import { inAiaiPromenade } from './aiaiPromenade'
import { inBunzenApproach } from './bunzenApproach'
import { inDoriasVista } from './doriasTrailDetails'
import {
  aiaiPromenadeGate,
  aspect,
  bunzenGateCenter,
  type Point,
} from '@black-whale/island-kit/geography'
import { inLimeiroApproach, inLimeiroWestApproach } from './limeiroApproach'
import { inMasadoraApproach } from './masadoraApproach'
import { inCavePassage } from '@black-whale/island-kit/relativeTerrain'
import { onRubicutaRamp } from './rubicutaApproach'
import { inSoufrabiCoast, soufrabiCoastView } from './soufrabiApproach'

const approachViews = [
  {
    contains: inBunzenApproach,
    entering: (point: Point) => point.y >= 243,
    target: bunzenGateCenter,
    pitchOffset: -0.06,
  },
  {
    contains: inMasadoraApproach,
    entering: (point: Point) => point.x <= 121.35,
    target: { x: 136.7, y: 330 },
    pitchOffset: -0.14,
  },
  {
    contains: inLimeiroWestApproach,
    entering: (point: Point) => point.x < 161,
    target: { x: 208, y: 182 },
    pitchOffset: -0.07,
  },
  {
    contains: inLimeiroApproach,
    entering: (point: Point) => point.y >= 212,
    target: { x: 216, y: 184 },
    pitchOffset: -0.11,
  },
  {
    contains: inSoufrabiCoast,
    entering: (point: Point) => point.y >= soufrabiCoastView.y - 1,
    target: { x: 270.8, y: 354 },
    pitchOffset: 0.04,
  },
  {
    contains: inAiaiPromenade,
    entering: (point: Point) => point.y > 507,
    target: aiaiPromenadeGate,
    pitchOffset: 0.08,
  },
  {
    contains: inDoriasVista,
    entering: (point: Point) => point.y >= 475,
    target: { x: 133.3, y: 473 },
    pitchOffset: -0.56,
  },
]

export function trailViewAt(point: Point) {
  return (
    onRubicutaRamp(point) ||
    inCavePassage(point) ||
    approachViews.some(({ contains }) => contains(point))
  )
}

export function guidedTrailView(
  point: Point,
  view: { yaw: number; pitch: number; exteriorPitch: number },
) {
  const approach = approachViews.find(
    ({ contains, entering }) => contains(point) && entering(point),
  )
  if (!approach) return view
  return {
    yaw: Math.atan2(approach.target.x - point.x, (approach.target.y - point.y) / aspect),
    pitch: view.exteriorPitch + approach.pitchOffset,
  }
}
