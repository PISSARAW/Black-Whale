import { behaviorAvailable, behaviorOf } from './opponentBehavior'
import { arenaObjects } from './arenaActions'
import { canMove } from './fightActorState'
import { EMPTY_INPUT, type FightState, type FightInput, type MoveSlot } from './types'

/** After two defended attempts, sell a short approach, draw back, then change level.
 * The decision belongs to the last observed contact. A missed read costs actual time. */
export function probeWindow(state: FightState, gap: number) {
  const actor = state.opponent
  if (!behaviorAvailable(state) || !canMove(actor) || actor.y > 0 || gap > 12 || gap < 4) return
  return readProbe(state)
}
function recentBlocks(state: FightState) {
  const pair = state.opponent.observedHabits?.exchanges?.slice(-2)
  if (!pair || pair.length !== 2 || !pair.every((e) => e.blocked)) return
  const [first, last] = pair
  if (last.at - first.at <= 180 && last.at >= first.at) return { first, last }
}
function readProbe(state: FightState) {
  const pair = recentBlocks(state)
  if (!pair) return
  const { first, last } = pair
  const age = state.frame - last.at
  if (age < 12 || age > 39) return
  if (!triesFeint(state, last.sequence + first.at)) return
  if (age < 18) return 'approach'
  if (age < 24) return 'withdraw'
  return last.zone === 'feet' ? 'high' : 'low'
}

export function probeFollowUp(state: FightState, gap: number): MoveSlot[] | null {
  const phase = probeWindow(state, gap)
  if (!phase) return null
  if (phase === 'high') return ['forwardLight', 'standingLight']
  if (phase === 'low') return ['lowLight', 'forwardLight']
  return []
}

export function tacticalFootwork(state: FightState): FightInput | null {
  const actor = state.opponent
  if (!behaviorAvailable(state) || !canMove(actor) || actor.y > 0 || actor.hanzoProjection)
    return null
  const dx = state.player.x - actor.x
  const gap = Math.abs(dx)
  const toward = Math.sign(dx)
  const cover = coverStep(state, dx)
  if (cover) return cover
  const phase = probeWindow(state, gap)
  if (phase === 'approach') return step(toward)
  if (phase === 'withdraw' && actor.x > 10 && actor.x < 90) return step(-toward)
  return null
}

function step(direction: number, jump = false) {
  return { ...EMPTY_INPUT, left: direction < 0, right: direction > 0, jump }
}
function coverStep(state: FightState, dx: number) {
  if (!state.environment.immersive || !state.arena) return
  const actor = state.opponent
  const sign = Math.sign(dx)
  const near = arenaObjects(state).find((e) => {
    const distance = (e.x - actor.x) * sign
    return (
      e.kind === 'crate' &&
      distance > 0 &&
      distance < Math.abs(dx) &&
      distance <= e.arena!.width + 4
    )
  })
  if (!near) return
  const recent = actor.observedHabits?.sightings.slice(-3) ?? []
  const threats = recent.filter((s) => s.kind === 'projectile' && state.frame - s.at <= 180)
  const hurt = actor.health < actor.maxHealth * 0.35
  if ((hurt || threats.length >= 2) && state.frame % 90 < 32)
    return { ...EMPTY_INPUT, down: true, guard: true }
  return step(sign, true)
}

function triesFeint(state: FightState, seed: number) {
  const role = behaviorOf(state.opponent.id)
  return ['adaptive', 'analyst', 'manipulator', 'unpredictable'].includes(role) && seed % 4 !== 0
}
