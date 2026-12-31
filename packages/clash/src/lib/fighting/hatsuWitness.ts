import { witnessedHatsuState } from './nenWitness'
import { voluntaryNenAvailable } from './nenAccess'
import { preparationCheck } from './preparationRequirements'
import { chainAbilitySealed } from './chainOwnership'
import type { FightSide, FightState, FighterId } from './types'

export interface HatsuActivation {
  state: FightState
  side: FightSide
  source: FighterId
  moveId?: string
  concealed?: boolean
}

export function activationReady({ state, side, moveId }: HatsuActivation): boolean {
  return (
    voluntaryNenAvailable(state[side]) &&
    !chainAbilitySealed(state[side], moveId) &&
    preparationCheck(state, side, moveId).ready
  )
}

export function witnessHatsu(options: HatsuActivation): FightState {
  const { state, side, source, moveId } = options
  const witnessSide = side === 'player' ? 'opponent' : 'player'
  const witness = state[witnessSide]
  return {
    ...state,
    [witnessSide]: {
      ...witness,
      hatsuEffects: {
        ...witness.hatsuEffects,
        ...witnessedHatsuState(state, { side, source, moveId, concealed: options.concealed }),
      },
    },
  }
}

// These techniques execute in their own action handlers. Their registry onTrigger is the identity.
export const PREPARED_HATSU_SOURCES = [
  'bonolenov',
  'hinrigh',
  'kurapika',
  'phinks',
  'tserriednich',
  'voconte',
] as const

type ManualSource = (typeof PREPARED_HATSU_SOURCES)[number]

export function witnessPreparedHatsu(
  options: HatsuActivation & { source: ManualSource },
): FightState {
  return activationReady(options) ? witnessHatsu(options) : options.state
}
