import type { FightSide, FightState } from './types'
import { enContains } from './en/access'

/** Only unbroken scenery intersecting the line from eye to body blocks sight. */
export function blockedSight(state: FightState, eye: { x: number; y: number }, side: FightSide) {
  const target = state[side]
  const dx = target.x - eye.x
  if (!state.environment?.immersive || !dx) return false
  const height = target.y + (target.crouching ? 4 : 9)
  return Boolean(
    state.battlefield?.entities.some((entry) => {
      if (!entry.arena || !entry.present || entry.health <= 0) return false
      const t = (entry.x - eye.x) / dx
      const y = eye.y + t * (height - eye.y)
      return t > 0 && t < 1 && y >= entry.y && y <= entry.y + entry.arena.height
    }),
  )
}

export function hiddenByTerrain(state: FightState, viewer: FightSide) {
  if (!state.environment?.immersive) return false
  const other = viewer === 'player' ? 'opponent' : 'player'
  const observer = state[viewer]
  if (!state[other].crouching || enContains(observer, state[other])) return false
  return blockedSight(state, { x: observer.x, y: observer.y + 9 }, other)
}

export function terrainWind(state: FightState) {
  if (!state.environment?.immersive) return 0
  const stage = state.environment.stageId
  if (stage !== 'observation-deck' && stage !== 'shiso-prairie') return 0
  const phase = state.frame % 360
  if (phase % 180 >= 120) return 0
  return (phase < 180 ? 1 : -1) * (stage === 'observation-deck' ? 5 : 3)
}
