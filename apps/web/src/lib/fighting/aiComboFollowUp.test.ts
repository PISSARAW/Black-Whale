import { combatPattern } from '@black-whale/clash/combatPatterns'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { ROSTER_COMBAT_ROUTES } from '@black-whale/clash/rosterCombatRoutes'
import { describe, expect, it } from 'vitest'
import { AI_CONFIRM_RATE, aiComboFollowUp } from '@black-whale/clash/aiComboFollowUp'
import { cancelGrammarFor } from '@black-whale/clash/duelComboProfiles'
import { beginFight, createFight, performMove, tickFight } from '@black-whale/clash/engine'
import { FIXED_STEP } from '@black-whale/clash/fightClock'
import { moveById } from '@black-whale/clash/movesets'
import { EMPTY_INPUT, type FightState, type FighterId } from '@black-whale/clash/types'

/** First RNG state whose next roll satisfies `accept` (the AI rolls once per contact). */
function seedWhere(accept: (chance: number) => boolean): number {
  for (let seed = 1; seed < 100_000; seed++) {
    const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    if (accept(next / 0x100000000)) return seed
  }
  throw new Error('No seed')
}

/** The AI (opponent side) lands or gets blocked by its jab, right after hitstop. */
function confirmed(fighter: FighterId, options: { blocked: boolean; seed: number }): FightState {
  let state = beginFight(createFight('bill', fighter, { mode: 'versus-ai' }))
  state = {
    ...state,
    rng: options.seed,
    player: { ...state.player, x: 44, facing: 1 },
    opponent: { ...state.opponent, x: 49, facing: -1 },
  }
  const guard = { ...EMPTY_INPUT, guard: options.blocked }
  for (let i = 0; i < 20; i++)
    state = tickFight(state, guard, { dt: FIXED_STEP, opponentInput: EMPTY_INPUT, ai: false })
  state = performMove({ state, side: 'opponent', action: 'light', input: EMPTY_INPUT })
  for (let i = 0; i < 40; i++) {
    const attack = state.opponent.attack
    if (attack && (attack.confirmedHit || attack.confirmedBlock) && state.hitstop === 0) break
    state = tickFight(state, guard, { dt: FIXED_STEP, opponentInput: EMPTY_INPUT, ai: false })
  }
  return { ...state, rng: options.seed }
}

const slot = (state: FightState) => state.opponent.attack?.moveId?.split(':')[1]

describe('AI combo follow-up', () => {
  it.each(['kurapika', 'hisoka', 'machi'] as const)(
    '%s confirms a hit with an authorized cancel',
    (fighter) => {
      const state = confirmed(fighter, { blocked: false, seed: seedWhere((c) => c < 0.1) })
      expect(state.opponent.attack?.confirmedHit).toBe(true)
      const jab = moveById(state.opponent.attack!.moveId)!
      const next = aiComboFollowUp(state)!
      expect(slot(next)).not.toBe('standingLight')
      expect(jab.cancelInto).toContain(next.opponent.attack!.moveId)
      expect(aiComboFollowUp(next)).toBeNull()
    },
  )

  it('drops the combo when its confirmation roll fails, without a second roll', () => {
    const seed = seedWhere((chance) => chance >= AI_CONFIRM_RATE)
    const state = confirmed('kurapika', { blocked: false, seed })
    const dropped = aiComboFollowUp(state)!
    expect(slot(dropped)).toBe('standingLight')
    expect(dropped.opponent.attack?.aiFollowUpRolled).toBe(true)
    expect(aiComboFollowUp(dropped)).toBeNull()
  })

  it.each(['kurapika', 'benjamin', 'feitan', 'machi'] as const)(
    '%s never spends an ender or a paid technique on block, whatever the roll',
    (fighter) => {
      const grammar = cancelGrammarFor(fighter)!
      for (const seed of [seedWhere((c) => c < 0.05), seedWhere((c) => c > 0.95)]) {
        const state = confirmed(fighter, { blocked: true, seed })
        expect(state.opponent.attack?.confirmedBlock).toBe(true)
        const next = aiComboFollowUp(state)!
        const chosen = slot(next) as never
        expect(grammar.specials).not.toContain(chosen)
        expect(grammar.supers).not.toContain(chosen)
      }
    },
  )

  it('leaves fighters outside the grammar to the ordinary cadence', () => {
    const state = confirmed('phinks', { blocked: false, seed: seedWhere((c) => c < 0.1) })
    const outsideGrammar = {
      ...state,
      opponent: { ...state.opponent, id: 'morena' as const },
    }
    expect(aiComboFollowUp(outsideGrammar)).toBeNull()
  })

  it('lands real multi-hit combos in a versus-AI match against an idle player', () => {
    let best = 0
    for (const fighter of ['kurapika', 'feitan', 'hisoka'] as const) {
      let state = beginFight(createFight('bill', fighter, { mode: 'versus-ai' }))
      state = {
        ...state,
        player: { ...state.player, x: 44 },
        opponent: { ...state.opponent, x: 50 },
      }
      for (let i = 0; i < 900 && state.phase === 'fighting'; i++) {
        state = tickFight(state, EMPTY_INPUT, { dt: FIXED_STEP, ai: true })
        best = Math.max(best, state.player.comboHits)
      }
    }
    expect(best).toBeGreaterThanOrEqual(3)
  })
})

it.each(Object.keys(ROSTER_COMBAT_ROUTES))(
  '%s follows its own Academy confirm on two successful reads',
  (id) => {
    const fighter = id as keyof typeof ROSTER_COMBAT_ROUTES
    const seed = seedWhere((c) => c < 0.1)
    let state = confirmed(fighter, { blocked: false, seed })
    for (const target of ROSTER_COMBAT_ROUTES[fighter][0].slice(1)) {
      state = aiComboFollowUp({ ...state, rng: seed })!
      expect(state.opponent.attack?.moveId).toBe(fighter + ':' + target)
      for (let i = 0; i < 60; i++) {
        if (state.opponent.attack?.confirmedHit && !state.hitstop) break
        state = tickFight(state, EMPTY_INPUT, {
          dt: FIXED_STEP,
          opponentInput: EMPTY_INPUT,
          ai: false,
        })
      }
      expect(state.opponent.attack?.confirmedHit).toBe(true)
    }
  },
)

it.each(FIGHTING_ROSTER.map(({ id }) => id))(
  '%s can play its neutral string through ordinary opponent inputs',
  (fighter) => {
    const seed = seedWhere((chance) => chance >= 0.5 && chance < AI_CONFIRM_RATE)
    const start = confirmed(fighter, { blocked: false, seed })
    let state = aiComboFollowUp(start)!
    const style = combatPattern(fighter)!
    expect(slot(state)).toBe(style.link)
    for (let frame = 0; frame < 60; frame++) {
      if (state.opponent.attack?.confirmedHit && !state.hitstop) break
      state = tickFight(state, EMPTY_INPUT, {
        dt: FIXED_STEP,
        ai: false,
        opponentInput: EMPTY_INPUT,
      })
    }
    expect(aiComboFollowUp({ ...state, rng: seed })?.opponent.attack?.directionalChain).toBe(
      style.light,
    )
  },
)
