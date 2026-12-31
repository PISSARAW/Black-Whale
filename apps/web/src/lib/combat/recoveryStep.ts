import { combatPattern, type Footwork } from '@black-whale/clash/combatPatterns'
import { stepPosition } from '@black-whale/clash/contactStep'
import type { FighterId } from '@black-whale/clash/types'
import type { FighterMove } from '@black-whale/clash/movesetTypes'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { resolveMovement, wallsNear } from '../tour/navigation'
import { distance, MIN_SEPARATION, type TickContext } from './fighter'
import { FRAME, LANE_METRE } from './moveChain'
import type { AttackIntent, CombatState, CombatSide, FighterState } from './types'

interface Contact {
  move: FighterMove
  intent: AttackIntent
  state: CombatState
  side: CombatSide
}
export interface RecoveryStep {
  axis: Vec2
  start: number
  duration: number
  footwork: Footwork
  metres: number
}

function stanceAfter(move: FighterMove) {
  if (move.slot !== 'standingLight' && move.slot !== 'standingHeavy') return
  if (move.tuning.recovery <= 0) return
  return combatPattern(move.id.split(':')[0] as FighterId)
}

// Store the attack axis at contact. Turning the camera or circling the fighter
// during recovery must not redirect an already planted step.
export function recoveryStep({ move, intent, state, side }: Contact): RecoveryStep | undefined {
  if (state.legacyFootwork || state.nenRules !== 'clash' || !intent.drive) return
  if (state[side].height > 0 || state.lastEvent?.impact === 'blocked') return
  const style = stanceAfter(move)
  if (!style) return
  return {
    axis: intent.drive.direction,
    start: state.clock + (move.tuning.active - 1) * FRAME,
    duration: move.tuning.recovery * FRAME,
    footwork: style.footwork,
    metres: style.distance * (move.kind === 'light' ? 0.54 : 1) * LANE_METRE,
  }
}

export function followThrough(
  fighter: FighterState,
  rival: FighterState,
  { state, dt }: TickContext,
) {
  const step = fighter.chain?.step
  if (!step || state.clock >= step.start + step.duration) return fighter
  if (fighter.condition !== 'ready' || fighter.intent || fighter.jump || fighter.bound > 0)
    return fighter
  const sample = (at: number) => stepPosition(step.footwork, (at - step.start) / step.duration)
  const travel = step.metres * (sample(state.clock + dt) - sample(state.clock))
  if (Math.abs(travel) < 1e-8) return fighter
  const [x, z] = fighter.position
  const target: Vec2 = [x + travel * step.axis[0], z + travel * step.axis[1]]
  const position = resolveMovement(fighter.position, target, {
    walls: wallsNear(state.terrain.walls, fighter.position, Math.abs(travel) + 1),
    radius: 0.45,
  })
  return distance(position, rival.position) < MIN_SEPARATION ? fighter : { ...fighter, position }
}
