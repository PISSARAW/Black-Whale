import { recordFightDeath } from './deathRecord'
import { resolveFightOutcome } from './fightOutcome'
import type { FightSide, FightState } from './types'

/** A Nen condition kills by its rule, independent of score format or remaining HP. */
export function chainRuleDeath(state: FightState, side: FightSide): FightState {
  const body = state[side]
  const fighter = {
    ...body,
    health: 0,
    attack: null,
    bufferedAttack: null,
    blocking: false,
    kurapika:
      body.kurapika && !body.judgmentChain ? { ...body.kurapika, vowBroken: true } : body.kurapika,
  }
  return resolveFightOutcome(
    recordFightDeath(
      { ...state, [side]: fighter },
      {
        victimSide: side,
        killerSide: state[side].judgmentChain?.owner ?? null,
        cause: state[side].judgmentChain ? 'judgment' : 'vow',
      },
    ),
  )
}
