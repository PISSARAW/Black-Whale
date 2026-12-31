import { canSpeak } from './saiyuSenses'
import { projectionPreparing } from './hanzoProjection'
import { paperOwnerListening } from './kallutoSpeech'
import { activePaperOwner } from './kallutoPaperOwners'
import type { ArcadeFighter, FightSide, FightState } from './types'

export function paperListening(state: FightState, owner: FightSide): boolean {
  return paperOwnerListening(state, activePaperOwner(state, owner))
}

export function voiceAvailable(state: FightState, speaker: FightSide): boolean {
  const fighter = state[speaker]
  return (
    state.phase === 'fighting' &&
    !state.catsName &&
    canSpeak(fighter) &&
    !projectionPreparing(fighter) &&
    !fighter.arsenalSleep &&
    !fighter.needlePuppet &&
    !fighter.blackVoiceControl?.active &&
    voluntarySpeechMind(fighter)
  )
}

function voluntarySpeechMind(fighter: ArcadeFighter): boolean {
  return (
    !speechBlackout(fighter) &&
    ![
      fighter.hatsuEffects.manipulatedFrames,
      fighter.hatsuEffects.possessedFrames,
      fighter.hatsuEffects.momozeFrames,
    ].some((frames) => frames > 0)
  )
}

function speechBlackout(fighter: ArcadeFighter): boolean {
  return Boolean(fighter.kurapika?.blackoutFrames || fighter.dolphinLoan?.blackoutFrames)
}
