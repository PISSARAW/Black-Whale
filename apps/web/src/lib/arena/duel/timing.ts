import type { BodyZone, CombatState, FighterState } from '$lib/combat/types'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { ease } from './curves'

// Read the same local axes for the stick and keyboard, independent of the camera orbit.
export function guardZone([right, back]: Vec2): BodyZone | null {
  if (Math.hypot(right, back) < 0.2) return null
  if (Math.abs(right) > Math.abs(back)) return right > 0 ? 'torso' : 'arms'
  return back > 0 ? 'legs' : 'head'
}

export function directionalGuard(
  player: FighterState,
  axis: Vec2,
  choose: (zone: BodyZone) => void,
) {
  if (player.condition !== 'ready' || player.jump || player.mode === 'zetsu') return
  const zone = guardZone(axis)
  if (zone && zone !== (player.ryuShift?.guard ?? player.guard)) choose(zone)
}

export const guardArrow = { head: '↑', arms: '←', torso: '→', legs: '↓' }

// Stretch the contact freeze. AI, replay actions and recovery still use fixed combat ticks.
export function contactTempo(game: CombatState, steady: boolean) {
  const event = game.lastEvent
  if (steady || !event || event.impact === 'miss') return 1
  const age = game.clock - event.at
  if (age < 0 || age > 0.18) return 1
  const floor = event.parried || event.impact === 'critical' ? 0.36 : 0.68
  return floor + (1 - floor) * ease(age / 0.18)
}

// The camera eases back to its normal radius during recovery even after a zero-freeze strike.
export function contactWeight(state: CombatState) {
  const event = state.lastEvent
  if (!event || event.impact === 'miss') return 0
  const hard = event.parried || event.points > 1
  return (hard ? 1.32 : 0.78) * (1 - ease((state.clock - event.at) / 0.25))
}
