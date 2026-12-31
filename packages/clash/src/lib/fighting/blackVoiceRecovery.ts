import { mapPhysicalBodies } from './physicalBodyMap'
import type { ArcadeFighter, FightState } from './types'

export function advanceVoiceRecovery(state: FightState): FightState {
  return mapPhysicalBodies(state, (actor) => {
    const recovery = actor.blackVoiceAftermath
    if (!recovery) return actor
    const remainingFrames = Math.max(0, recovery.remainingFrames - 1)
    return {
      ...actor,
      blackVoiceAftermath: remainingFrames ? { ...recovery, remainingFrames } : undefined,
    }
  })
}

export function voiceOutputFactor(actor: ArcadeFighter): number {
  if (actor.blackVoiceAutopilot) return 1.75
  return actor.blackVoiceAftermath ? 0.65 : 1
}

export function voiceSpeedFactor(actor: ArcadeFighter): number {
  if (actor.blackVoiceAutopilot) return 2
  return actor.blackVoiceAftermath ? 0.6 : 1
}

/** A referee's timer or a round button is not a way to cancel a still-unfinished Nen mission. */
export function carryVoiceAutopilot(body: ArcadeFighter, previous: ArcadeFighter): ArcadeFighter {
  const recovering = { ...body, blackVoiceAftermath: previous.blackVoiceAftermath }
  if (!previous.blackVoiceAutopilot) return recovering
  return {
    ...recovering,
    blackVoiceAutopilot: previous.blackVoiceAutopilot,
    blackVoiceControl: previous.blackVoiceControl,
    chrolloBook: previous.chrolloBook,
    aura: previous.aura,
    auraExhausted: previous.auraExhausted,
  }
}
