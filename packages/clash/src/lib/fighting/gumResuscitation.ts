import { advancePredatorClock } from './predatorSeal'
import { advanceEmperorClock } from './emperorClock'
import { advanceRetrospectiveHitstop } from './retrospectiveClocks'
import { advanceVoiceRecovery } from './blackVoiceRecovery'
import { reconcileBlackVoice } from './blackVoice'
import { resolveFightOutcome } from './fightOutcome'
import { physicalBodyKey } from './fightBodyIdentity'
import { GUM_RESUSCITATION_FRAMES } from './gumResuscitationRules'
import type { FightState } from './types'
export function advanceGumResuscitation(state: FightState): FightState {
  const sequence = state.gumResuscitation
  if (!sequence) return state
  if (physicalBodyKey(state, sequence.victimSide) !== sequence.bodyKey)
    return resolveFightOutcome({
      ...state,
      gumResuscitation: undefined,
      player: { ...state.player, gumResuscitationPaused: undefined },
      opponent: { ...state.opponent, gumResuscitationPaused: undefined },
    })
  const frame = sequence.frame + 1
  const next = {
    ...state,
    frame: state.frame + 1,
    hitstop: 0,
    gumResuscitation: { ...sequence, frame },
    [sequence.victimSide]: { ...state[sequence.victimSide], gumResuscitationFrame: frame },
  }
  if (frame < GUM_RESUSCITATION_FRAMES) return next
  const side = sequence.victimSide,
    body = next[side]
  return resolveFightOutcome({
    ...next,
    player: { ...next.player, gumResuscitationPaused: undefined },
    opponent: { ...next.opponent, gumResuscitationPaused: undefined },
    gumResuscitation: undefined,
    [side]: {
      ...body,
      health: Math.min(body.maxHealth, sequence.traumaHealth),
      asphyxiaCertificate: undefined,
      gumResuscitationCompleted: true,
      gumResuscitationFrame: undefined,
      gumResuscitationPaused: undefined,
      hitStun: 0,
      blockStun: 0,
      knockdownFrames: 0,
      wakeupInvulnerableFrames: 0,
      arenaRecovery: 0,
      pose: 'down',
    },
  })
}

/** The ordinary engine and direct frame simulations use exactly the same elapsed clocks. */
export function stepGumResuscitation(state: FightState): FightState {
  const clocked = advanceEmperorClock(advancePredatorClock(state))
  return reconcileBlackVoice(
    advanceVoiceRecovery(advanceRetrospectiveHitstop(advanceGumResuscitation(clocked))),
  )
}

export { beginGumResuscitation } from './gumResuscitationStart'
