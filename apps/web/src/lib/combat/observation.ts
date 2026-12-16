import { seesAcrossSector } from './sector'
import { readAura } from './perception'
import { lineOfSightClear } from './resolve'
import { otherSide, type CombatSide, type CombatState } from './types'

export function canSeeNen(state: CombatState, side: CombatSide) {
  const observer = state[side]
  const target = state[otherSide(side)]
  return (
    seesAcrossSector(state, side) &&
    !readAura(observer, target).concealed &&
    lineOfSightClear(state.terrain.walls, observer.position, target.position)
  )
}

/** Identify the player's technique at activation only. A later Gyo cannot recover a missed cast. */
export function rememberPlayerCast(before: CombatState, after: CombatState) {
  if (before.legacySight) return after
  const id = after.lastHatsuBySide.player
  if (!id || before.lastHatsuBySide === after.lastHatsuBySide) return after
  if (!before.opponent.gyo || !canSeeNen(before, 'opponent')) return after
  const memory = after.opponentMemory
  const { knownHatsuIds } = memory.hypothesis
  if (knownHatsuIds.includes(id)) return after
  return {
    ...after,
    opponentMemory: {
      ...memory,
      hypothesis: { ...memory.hypothesis, knownHatsuIds: [...knownHatsuIds, id] },
    },
  }
}
