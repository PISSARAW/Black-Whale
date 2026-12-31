import { performTrainingAction } from '@black-whale/clash/trainingAction'
import type { FightState } from '@black-whale/clash/types'
import type { SoloRun } from '@black-whale/clash/solo/types'
import { soloEncounter } from '@black-whale/clash/solo/catalogue'
export function driveSoloOpponent(state: FightState, run: SoloRun): FightState {
  if (soloEncounter(run).script !== 'fire' || state.parallelFuture || state.catsName) return state
  const age = state.frame - run.objective.start
  if (age % 150 !== 0) return state
  return performTrainingAction({ state, side: 'opponent', action: 'ranged' })
}
