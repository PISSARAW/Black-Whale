import { physicalBodyKey } from './fightBodyIdentity'
import { nenAccessFailure } from './nenAccess'
import { matchingResuscitationBody, viableAsphyxia } from './gumResuscitationRules'
import type { FightDeath } from './fightDeaths'
import type { FightState } from './types'

export function beginGumResuscitation(state: FightState, death: FightDeath): FightState | null {
  const side = death.victimSide,
    body = state[side]
  const certificate = body.asphyxiaCertificate
  if (state.gumResuscitation || death.cause !== 'asphyxia' || !death.fatalCondition) return null
  if (body.health > 0 || !viableAsphyxia(certificate)) return null
  const key = physicalBodyKey(state, side)
  if (
    !matchingResuscitationBody({
      body,
      key,
      program: body.gumResuscitationProgram,
      certificate,
    })
  )
    return null
  const failure = nenAccessFailure(
    { ...body, health: 1, auraExhausted: false },
    { allowVoluntaryZetsu: true },
  )
  // The prior order is paid while alive; post-mortem Nen does not require a living reserve.
  if (failure) return null
  return {
    ...state,
    player: { ...state.player, gumResuscitationPaused: true },
    opponent: { ...state.opponent, gumResuscitationPaused: true },
    gumResuscitation: {
      victimSide: side,
      bodyKey: key,
      frame: 0,
      traumaHealth: certificate!.traumaHealth,
    },
    deaths: state.deaths?.filter((entry) => entry.victimSide !== side),
    hitstop: 0,
    [side]: {
      ...body,
      gumResuscitationProgram: undefined,
      gumResuscitationFrame: 0,
      attack: null,
      bufferedAttack: null,
      blocking: false,
      pose: 'ko',
      gumResuscitationPaused: true,
    },
  }
}
