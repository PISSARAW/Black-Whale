import { smooth } from '../urban/approach'

type View = { rise: number; lag: number; pitch: number; yaw: number }

// Orbit the existing sight line. The extra setback and the pitch correction
// keep the same point on the ground in the centre throughout the turn.
export function flyby(view: View, level: number, remaining: number) {
  const { rise, lag, pitch, yaw } = view
  const overRoofs = smooth(65, 155, rise) * smooth(25, 40, level)
  if (!overRoofs || pitch <= 0 || pitch >= Math.PI / 2) return { ...view, roll: 0, offset: 0 }
  const angle = 0.32 * overRoofs
  const distance = rise / Math.tan(pitch)
  const reach = distance + Math.min(95, rise * 0.35) * overRoofs
  const back = reach * Math.cos(angle) - distance + lag
  const side = reach * Math.sin(angle)
  return {
    rise,
    lag: Math.hypot(back, side),
    yaw: yaw + angle,
    pitch: Math.atan2(rise, reach),
    roll: -0.052 * overRoofs * Math.tanh(remaining / 2),
    offset: Math.atan2(side, back) - angle,
  }
}
