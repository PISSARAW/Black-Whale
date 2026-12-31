import { REPLAY_RULESET } from '@black-whale/clash/fightReplayTypes'
import type { FightState } from '@black-whale/clash/types'
import { createMatchPractice } from './practice'
import type { CareerMatch } from '@black-whale/clash/career/types'
import { isCareerDuel } from '@black-whale/clash/career/eligibility'

export function createCareerTracker(record: (match: CareerMatch) => void, now = Date.now) {
  let id = '',
    initial: FightState | null = null,
    done = false
  let practice = createMatchPractice()
  return {
    begin(state: FightState | null) {
      initial = state && isCareerDuel(state) ? state : null
      id = crypto.randomUUID()
      done = false
      practice = createMatchPractice()
    },
    observe(before: FightState, after: FightState) {
      if (!initial || done || !isCareerDuel(after)) return
      practice.observe(before, after)
      if (!after.matchWinner || after.phase !== 'finished') return
      done = true
      record({
        id,
        at: now(),
        source: initial.mode as CareerMatch['source'],
        player: initial.player.id,
        opponent: initial.opponent.id,
        stage: initial.environment.stageId,
        format: initial.formatId,
        winner: after.matchWinner,
        rounds: { ...after.roundsWon },
        practice: practice.snapshot(),
        ruleset: REPLAY_RULESET,
        intel: after.opponentIntel
          ? {
              auraObserved: after.opponentIntel.player.auraObserved,
              kameoRevealed: after.opponentIntel.player.kameoRevealed,
              revealedConditions: [...after.opponentIntel.player.revealedConditions],
            }
          : undefined,
      })
    },
  }
}
export type CareerTracker = ReturnType<typeof createCareerTracker>
