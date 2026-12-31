import { activationReady, witnessHatsu, type HatsuActivation } from './hatsuWitness'
import { voluntaryNenAvailable } from './nenAccess'
import { preparationCheck } from './preparationRequirements'
import { scaleNenControl } from './nenHatsuEffects'
import { withDolphinIdentity } from './kurapikaDolphin'
import { chainAbilitySealed } from './chainOwnership'
import { canActivateLsdf } from './lsdf'
import type { FightSide, FightState, FighterId } from './types'
export { advanceHatsuFrames, hatsuFor } from './hatsu/registry'
import { hatsuFor } from './hatsu/registry'

/** Activating a Hatsu also shows it to the other fighter (Skill Hunter's first condition). */
export function triggerHatsu(state: FightState, side: FightSide, source: FighterId): FightState {
  return triggerHatsuAction({ state, side, source, moveId: state[side].attack?.moveId })
}

export function triggerHatsuAction(options: HatsuActivation): FightState {
  const { state, side, source } = options
  if (!activationReady(options)) return state
  if (source === 'bill') return state
  if (source === 'yokotani' && !canActivateLsdf(state, side)) return state
  // Secret Window's private owl cannot satisfy Skill Hunter's visual witnessing condition.
  if (source === 'musse') return hatsuFor(source).onTrigger({ state, side, source })
  const seen = witnessHatsu(options)
  return hatsuFor(source).onTrigger({ state: seen, side, source })
}

export function resolveHatsuImpact(options: {
  defenderMoveId?: string
  state: FightState
  side: FightSide
  defenderSide: FightSide
  source: FighterId
  moveId?: string
  blocked: boolean
  concealed: boolean
}): FightState {
  const { side, source, moveId } = options
  return withDolphinIdentity(
    options.state,
    (state) => {
      if (!voluntaryNenAvailable(state[side]) || chainAbilitySealed(state[side], moveId))
        return state
      if (!preparationCheck(state, side, moveId).ready) return state
      return scaleNenControl(state, hatsuFor(source).onImpact({ ...options, state }), side)
    },
    source,
  )
}

export { FIGHT_HATSU_AURA_COST, canUseFightHatsu, hatsuSourceFor } from './hatsuAvailability'

export { resolveDeathHatsu } from './postMortemHatsu'

export {
  hatsuDamageFactor,
  hatsuDefenceFactor,
  hatsuAvoidsImpact,
  consumeHatsuAvoidance,
} from './hatsuModifiers'
