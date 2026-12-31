import type { FightDeath } from './deathRecord'
import { beginGumResuscitation } from './gumResuscitationStart'
import { resolveDeathHatsu } from './postMortemHatsu'
import { resolveGumHeart } from './hisokaHeart'
import type { FightState } from './types'

/** All casualties of a batch are known before post-mortem Nen is asked to act. */
export function resolvePostMortemDeaths(state: FightState): FightState {
  for (const death of state.deaths ?? []) {
    const pumping = beginGumResuscitation(state, death)
    if (pumping) return pumping
    // The older one-shot gum order: a restart at 1 HP after asphyxia, once.
    const restarted = resolveGumHeart(state, death)
    if (restarted)
      return {
        ...restarted,
        deaths: restarted.deaths?.filter((entry) => entry.victimSide !== death.victimSide),
      }
    if (!hasLivingKiller(state, death)) continue
    const triggered = resolveDeathHatsu(state, death.killerSide!, death.victimSide)
    if (triggered) return { ...triggered, deaths: undefined }
  }
  return state
}

function hasLivingKiller(state: FightState, death: FightDeath): boolean {
  return (
    death.killerSide !== null &&
    death.killerSide !== death.victimSide &&
    state[death.victimSide].health <= 0 &&
    state[death.killerSide].health > 0
  )
}

export {
  type FightDeathCause,
  type FightDeath,
  recordFightDeath,
  explicitDeath,
} from './deathRecord'
