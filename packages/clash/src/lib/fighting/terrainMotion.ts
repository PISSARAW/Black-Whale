import { canMove } from './fightActorState'
import { updateEntity } from './preparationWorld'
import { FIXED_STEP } from './fightClock'
import { terrainWind } from './terrainSight'
import type { PreparedEntity } from './preparationTypes'
import type { FightState, FightInput, FightSide } from './types'

function crates(state: FightState) {
  return (state.battlefield?.entities ?? []).filter((e) => e.arena && e.present && e.health > 0)
}

function pushDirection(state: FightState, side: FightSide, input?: FightInput) {
  const actor = state[side]
  if (!input || actor.y > 0 || actor.hanzoProjection || actor.blocking || !canMove(actor)) return 0
  return Number(input.right) - Number(input.left)
}

function pressure(actor: FightState['player'], crate: PreparedEntity, direction: number) {
  const gap = (crate.x - actor.x) * direction
  return gap > 0 && gap <= crate.arena!.width + 2.55 ? direction : 0
}

function clearDestination(state: FightState, crate: PreparedEntity, x: number) {
  const radius = crate.arena!.width
  if (x - radius < 7 || x + radius > 93) return false
  const rival = x > crate.x ? 1 : -1
  for (const actor of [state.player, state.opponent]) {
    if ((actor.x - crate.x) * rival > 0 && Math.abs(actor.x - x) < radius + 2.5) return false
  }
  return !crates(state).some(
    (other) => other.id !== crate.id && Math.abs(other.x - x) < radius + other.arena!.width,
  )
}

function pushCrates(state: FightState, inputs: { player: FightInput; opponent?: FightInput }) {
  const left = pushDirection(state, 'player', inputs.player)
  const right = pushDirection(state, 'opponent', inputs.opponent)
  if (!left && !right) return state
  for (const crate of crates(state)) {
    if (crate.kind !== 'crate' || crate.y !== 0) continue
    const force = pressure(state.player, crate, left) + pressure(state.opponent, crate, right)
    const x = crate.x + Math.sign(force) * 6 * FIXED_STEP
    if (force && clearDestination(state, crate, x)) state = updateEntity(state, crate.id, { x })
  }
  return state
}

function airDrift(state: FightState, side: FightSide) {
  const fighter = state[side]
  if (fighter.y <= 0 || fighter.hanzoProjection || fighter.hitStun || !fighter.motion) return state
  const direction = Math.sign(fighter.motion.velocityX)
  const vault = crates(state).some(
    (e) => fighter.y >= e.y + e.arena!.height && Math.abs(e.x - fighter.x) <= e.arena!.width + 3,
  )
  const speed = terrainWind(state) + (vault ? direction * 22 : 0)
  if (!speed) return state
  const x = Math.min(93, Math.max(7, fighter.x + speed * FIXED_STEP))
  return { ...state, [side]: { ...fighter, x } }
}

/** Once per simulated frame, before the existing swept collision pass. */
export function terrainMotion(
  state: FightState,
  inputs: { player: FightInput; opponent?: FightInput },
) {
  if (!state.environment.immersive || !state.arena) return state
  const pushed = pushCrates(state, inputs)
  return airDrift(airDrift(pushed, 'player'), 'opponent')
}
