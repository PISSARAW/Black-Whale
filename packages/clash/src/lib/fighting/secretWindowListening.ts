import { attackPhase } from './frameData'
import { secretWindowNenActive } from './secretWindowAccess'
import { recordDolphinEffects } from './kurapikaDolphin'
import type { ArcadeFighter, FightSide, FightState } from './types'

export interface SecretWindowListening {
  activatedAt: number
  heard?: { frame: number; text: string }
  /** Private journal of overheard words, consultable by the owner only. */
  log?: readonly { frame: number; text: string }[]
}
declare module './types' {
  interface ArcadeFighter {
    secretWindowListening?: SecretWindowListening
  }
}

export function windowListeningMoveId(actor: ArcadeFighter): string | null {
  if (actor.id === 'musse') return 'musse:downSpecial'
  return actor.id === 'benjamin' ? 'benjamin:backSpecial' : null
}

export function secretWindowListeningAttack(actor: ArcadeFighter): boolean {
  return (
    actor.attack?.moveId === 'musse:downSpecial' || actor.attack?.moveId === 'benjamin:backSpecial'
  )
}

/** The shoulder owl listens without placing a contact bird or inventing a third function. */
export function startSecretWindowListening(state: FightState, side: FightSide): FightState {
  const actor = state[side]
  if (!secretWindowListeningAttack(actor) || !secretWindowNenActive(actor)) return state
  if (attackPhase(actor) !== 'active' || actor.attack?.impacted) return state
  const next = {
    ...state,
    [side]: {
      ...actor,
      attack: { ...actor.attack!, impacted: true },
      secretWindowListening: { activatedAt: state.frame },
    },
  }
  return recordDolphinEffects(state, next, side)
}

export { captureShoulderWindowSpeech } from './secretWindowCapture'
