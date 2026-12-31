import { hiddenByTerrain } from '@black-whale/clash/terrainSight'
import { canPracticeReplay } from './fightReplayPractice'
import { gyoSight } from '@black-whale/clash/nenPerception'
import { seesCombatBody } from '@black-whale/clash/fightCounterplay'
import { attackPhase, otherSide } from '@black-whale/clash/frameData'
import { moveById } from '@black-whale/clash/movesets'
import { trainingCanAct } from '@black-whale/clash/trainingMeasurement'
import type { ArcadeFighter, FightSide, FightState } from '@black-whale/clash/types'

export function coachSupported(state: FightState): boolean {
  return !state.pvpSeat && !state.spectatorView && !state.teamMatch && !state.forecastSimulation
}
/** Never infer an unseen attack from an enemy book, buffer or private analysis. */
export function visibleRecovery(state: FightState, side: FightSide): boolean {
  if (!learningMoment(state) || hiddenByTerrain(state, side)) return false
  const owner = state[side],
    enemy = state[otherSide(side)]
  if (!readyObserver(owner) || enemy.y > 0) return false
  if (enemy.attack?.concealed && !gyoSight(owner)) return false
  return ordinaryRecovery(enemy)
}
function readyObserver(owner: ArcadeFighter) {
  return seesCombatBody(owner) && trainingCanAct(owner) && owner.y === 0
}
function ordinaryRecovery(enemy: ArcadeFighter) {
  const move = moveById(enemy.attack?.moveId)
  if (!move || (move.category !== 'normal' && move.category !== 'command')) return false
  return attackPhase(enemy) === 'recovery'
}
function learningMoment(state: FightState) {
  return canPracticeReplay(state) && !state.parallelFuture && !state.catsName && !state.hitstop
}
export function coachTransitionSupported(before: FightState, after: FightState) {
  return (
    coachSupported(before) &&
    coachSupported(after) &&
    !before.parallelFuture &&
    !after.parallelFuture &&
    !before.catsName &&
    !after.catsName
  )
}
