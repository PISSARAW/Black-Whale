import type { FightSide, FightState } from './types'

export type FightDeathCause =
  | 'strike'
  | 'projectile'
  | 'heat'
  | 'transfer'
  | 'judgment'
  | 'vow'
  | 'blood'
  | 'asphyxia'
  | 'toxin'

export interface FightDeath {
  victimSide: FightSide
  killerSide: FightSide | null
  cause: FightDeathCause
  shotId?: number
  fatalCondition?: boolean
}

/** Record the actual fatal source before judging; never infer a murderer from score or position. */
export function recordFightDeath(state: FightState, death: FightDeath): FightState {
  if (state[death.victimSide].health > 0) return state
  if (state.deaths?.some((pending) => pending.victimSide === death.victimSide)) return state
  return { ...state, deaths: [...(state.deaths ?? []), death] }
}

export function explicitDeath(death: FightDeath): boolean {
  return death.cause === 'judgment' || death.cause === 'vow' || death.fatalCondition === true
}
