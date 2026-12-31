import { followThrough } from './recoveryStep'
import { resolveMovement, wallsNear } from '../tour/navigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { clashAuraFlow, usesClashNen } from './clashNen'
import { advanceIntentDrive } from './intentDrive'
import { advanceAirMovement } from './airMovement'
import type { BodyZone, CombatAction, CombatSide, CombatState, FighterState, Impact } from './types'

/** What a fighter needs to know about the world for one frame of the clock. */
export interface TickContext {
  dt: number
  state: CombatState
}

/**
 * The rules that apply to one fighter at a time: how aura is spent and
 * recovered, how a body moves, how a blow displaces it.
 *
 * They are separated from `reducer.ts` because they answer a different
 * question. The reducer decides *which* rule an action triggers; these are the
 * rules. Keeping them together made one file that had to be read end to end to
 * follow either.
 */

export const REN_PER_SECOND = 1.5
export const GYO_PER_SECOND = 4
export const IN_PER_SECOND = 4
export const KEN_PER_SECOND = 6
export const EN_PER_METRE_SECOND = 0.35
export const SHU_PER_SECOND = 2
export const ZETSU_RECOVERY = 7
export const KO_COST = 18
export const KO_WINDUP = 0.8
export const RYU_SHIFT_TIME = 0.22
export const GUARD_WINDOW = 0.38
export const FEINT_COST = 3
export const STRIKE_WINDUP = 0.62
export const HATSU_COST = 18
export const EVADE_COST = 4
export const EVADE_DISTANCE = 1.4
export const MOVE_SPEED = 3.6
export const MIN_SEPARATION = 1
export const SCORE_TO_WIN = 10

export function advanceFighter(
  fighter: FighterState,
  rival: FighterState,
  context: TickContext,
): FighterState {
  const recovered = recoverCondition(fighter, context.dt)
  const charged = usesClashNen(context.state)
    ? chargeClashAura(recovered, context.dt)
    : chargeContinuous(recovered, context.dt)
  const shifted = settleRyu(charged, context.dt)
  const driven = advanceIntentDrive({
    fighter: followThrough(shifted, rival, context),
    rival,
    walls: context.state.terrain.walls,
    dt: context.dt,
  })
  const airborne = advanceAirMovement({
    fighter: driven,
    rival,
    walls: context.state.terrain.walls,
    dt: context.dt,
  })
  const moved = move(airborne, rival, context)
  return {
    ...moved,
    ...advanceNenObligations(moved, context.dt),
    cooldown: Math.max(0, moved.cooldown - context.dt),
    guardWindow: Math.max(0, moved.guardWindow - context.dt),
    recoveryWindow: Math.max(0, moved.recoveryWindow - context.dt),
    bound: Math.max(0, moved.bound - context.dt),
    empowered: Math.max(0, moved.empowered - context.dt),
    feint: moved.cooldown - context.dt <= 0 ? null : moved.feint,
    intent: moved.intent
      ? { ...moved.intent, remaining: moved.intent.remaining - context.dt }
      : null,
    ko: moved.ko ? { ...moved.ko, remaining: moved.ko.remaining - context.dt } : null,
  }
}

export function settleRyu(fighter: FighterState, dt: number): FighterState {
  if (!fighter.ryuShift) return fighter
  const remaining = fighter.ryuShift.remaining - dt
  if (remaining > 0) return { ...fighter, ryuShift: { ...fighter.ryuShift, remaining } }
  const allocation = fighter.ryuShift.restore ?? fighter.ryuShift
  return {
    ...fighter,
    attackShare: allocation.attackShare,
    guard: allocation.guard,
    ryuShift: null,
  }
}

export function recoverCondition(fighter: FighterState, dt: number): FighterState {
  if (fighter.condition === 'ready' || fighter.condition === 'ko') return fighter
  const recovery = Math.max(0, fighter.recovery - dt)
  return recovery === 0 ? { ...fighter, recovery, condition: 'ready' } : { ...fighter, recovery }
}

export function chargeContinuous(fighter: FighterState, dt: number): FighterState {
  if (fighter.mode === 'zetsu') {
    return {
      ...fighter,
      aura: Math.min(fighter.capacity, fighter.aura + ZETSU_RECOVERY * dt),
      gyo: false,
      in: false,
      ken: false,
      en: null,
      shuObjectId: null,
      ko: null,
    }
  }

  const rate =
    (fighter.mode === 'ren' ? REN_PER_SECOND : 0) +
    (fighter.gyo ? GYO_PER_SECOND : 0) +
    (fighter.in ? IN_PER_SECOND : 0) +
    (fighter.ken ? KEN_PER_SECOND : 0) +
    (fighter.en ? fighter.en * EN_PER_METRE_SECOND : 0) +
    (fighter.shuObjectId ? SHU_PER_SECOND : 0)
  const cost = rate * dt
  if (cost <= fighter.aura) return { ...fighter, aura: fighter.aura - cost }
  return exhausted(fighter)
}

/** Clash's flow: Ten breathes aura back, Zetsu recovers fastest and closes every technique. */
export function chargeClashAura(fighter: FighterState, dt: number): FighterState {
  const aura = fighter.aura + clashAuraFlow(fighter) * dt
  if (fighter.mode === 'zetsu')
    return { ...chargeContinuous(fighter, 0), aura: Math.min(fighter.capacity, aura) }
  return aura < 0 ? exhausted(fighter) : { ...fighter, aura: Math.min(fighter.capacity, aura) }
}

function exhausted(fighter: FighterState): FighterState {
  return {
    ...fighter,
    aura: 0,
    mode: 'ten',
    gyo: false,
    in: false,
    ken: false,
    en: null,
    shuObjectId: null,
    ko: null,
  }
}

export function move(
  fighter: FighterState,
  rival: FighterState,
  context: TickContext,
): FighterState {
  // Arena's Ko is a stance being gathered; Clash's is aura engaged on a limb, and the body still walks.
  const gathering = fighter.ko && !usesClashNen(context.state)
  if (fighter.condition !== 'ready' || gathering || fighter.intent || fighter.bound > 0)
    return { ...fighter, movement: [0, 0] }
  const resolved =
    fighter.movement[0] || fighter.movement[1]
      ? resolveMovement(
          fighter.position,
          [
            fighter.position[0] + fighter.movement[0] * MOVE_SPEED * context.dt,
            fighter.position[1] + fighter.movement[1] * MOVE_SPEED * context.dt,
          ],
          {
            walls: wallsNear(
              context.state.terrain.walls,
              fighter.position,
              MOVE_SPEED * context.dt + 2,
            ),
            radius: 0.45,
          },
        )
      : fighter.position
  if (distance(resolved, rival.position) < MIN_SEPARATION) {
    return { ...fighter, movement: [0, 0] }
  }
  return { ...fighter, position: resolved }
}

function advanceNenObligations(fighter: FighterState, dt: number) {
  const drain = Math.min(fighter.emperorSeconds ?? 0, dt)
  return {
    ...(fighter.forcedZetsu ? { forcedZetsu: Math.max(0, fighter.forcedZetsu - dt) } : {}),
    ...(drain > 0
      ? {
          emperorSeconds: (fighter.emperorSeconds ?? 0) - drain,
          lifespanSpentHours: (fighter.lifespanSpentHours ?? 0) + drain,
        }
      : {}),
  }
}

export function setMode(fighter: FighterState, mode: FighterState['mode']): FighterState {
  if (fighter.forcedZetsu) return fighter
  if (mode === 'zetsu') {
    return {
      ...fighter,
      mode,
      gyo: false,
      in: false,
      ken: false,
      en: null,
      shuObjectId: null,
      hatsuSequence:
        fighter.hatsuSequence?.id === 'ripper-cyclotron' ? null : fighter.hatsuSequence,
      ko: null,
    }
  }
  return {
    ...fighter,
    mode,
    hatsuPreparation:
      fighter.hatsuPreparation?.id === 'parallel-future' ? null : fighter.hatsuPreparation,
  }
}

export function setKen(fighter: FighterState, on: boolean): FighterState {
  if (fighter.mode === 'zetsu') return fighter
  return { ...fighter, ken: on, ko: on ? null : fighter.ko }
}

export function setRyu(
  fighter: FighterState,
  action: Extract<CombatAction, { type: 'RYU' }>,
): FighterState {
  const attackShare = clamp(action.attackShare ?? fighter.attackShare, 0.1, 0.9)
  const guard = action.guard ?? fighter.guard
  if (attackShare === fighter.attackShare && guard === fighter.guard) return fighter
  return { ...fighter, ryuShift: { attackShare, guard, remaining: RYU_SHIFT_TIME }, ko: null }
}

export function activeGuard(fighter: FighterState): FighterState {
  if (fighter.condition !== 'ready' || fighter.mode === 'zetsu' || fighter.jump) return fighter
  return { ...fighter, guardWindow: GUARD_WINDOW, ko: null }
}

export function feint(fighter: FighterState, zone: BodyZone): FighterState {
  if (fighter.condition !== 'ready' || fighter.cooldown > 0 || fighter.aura < FEINT_COST)
    return fighter
  return { ...fighter, aura: fighter.aura - FEINT_COST, feint: zone, cooldown: 0.28 }
}

export interface Push {
  attacker: FighterState
  defender: FighterState
  impact: Impact
  walls: CombatState['terrain']['walls']
}

export function applyPush({ attacker, defender, impact, walls }: Push): FighterState {
  const distance = impact === 'knockdown' ? 1.6 : impact === 'critical' ? 0.75 : 0
  if (distance === 0) return defender
  const direction = normalise([
    defender.position[0] - attacker.position[0],
    defender.position[1] - attacker.position[1],
  ])
  const proposed: Vec2 = [
    defender.position[0] + direction[0] * distance,
    defender.position[1] + direction[1] * distance,
  ]
  return {
    ...defender,
    position: resolveMovement(defender.position, proposed, {
      walls: wallsNear(walls, defender.position, distance + 1),
      radius: 0.45,
    }),
  }
}

export function exchangeRecovery(technique: 'strike' | 'ko' | 'hatsu'): number {
  return technique === 'ko' ? 1.35 : 0.9
}

export function setMovement(fighter: FighterState, vector: Vec2): FighterState {
  return fighter.condition === 'ready' ? { ...fighter, movement: normalise(vector) } : fighter
}

export function syncPosition(fighter: FighterState, position: Vec2): FighterState {
  if (fighter.condition !== 'ready' || fighter.bound > 0 || fighter.intent || fighter.jump)
    return fighter
  return { ...fighter, position, movement: [0, 0] }
}

export function toggle(fighter: FighterState, key: 'gyo' | 'in', on: boolean): FighterState {
  if (fighter.mode === 'zetsu') return fighter
  return { ...fighter, [key]: on }
}

export function replace(state: CombatState, side: CombatSide, fighter: FighterState): CombatState {
  return { ...state, [side]: fighter }
}

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value))
}

export function normalise(vector: Vec2): Vec2 {
  const length = Math.hypot(vector[0], vector[1])
  return length > 1 ? [vector[0] / length, vector[1] / length] : vector
}

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}
