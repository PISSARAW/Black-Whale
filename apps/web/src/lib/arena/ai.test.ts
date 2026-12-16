import { describe, expect, it } from 'vitest'
import { combatReducer, MIN_SEPARATION } from '../combat/reducer'
import { initialCombatState } from '../combat/types'
import { advanceArena } from './ai'

describe('the arena opponent', () => {
  it('closes distance without walking through the other fighter', () => {
    let state = initialCombatState()
    for (let elapsed = 0; elapsed < 5 && state.outcome === 'playing'; elapsed += 1 / 60) {
      state = advanceArena(state, 1 / 60)
    }

    expect(
      Math.hypot(
        state.player.position[0] - state.opponent.position[0],
        state.player.position[1] - state.opponent.position[1],
      ),
    ).toBeGreaterThanOrEqual(MIN_SEPARATION)
  })

  it('obeys the referee while the other fighter is down', () => {
    let state = initialCombatState()
    state = {
      ...state,
      clock: 0.44,
      player: { ...state.player, condition: 'down', recovery: 1 },
      opponent: { ...state.opponent, movement: [-1, 0] },
    }

    state = advanceArena(state, 0.02)
    expect(state.opponent.movement).toEqual([0, 0])
    expect(state.lastEvent).toBeNull()
  })

  it('gives each doctrine a distinct Hatsu decision', () => {
    const base = initialCombatState()
    const ready = {
      ...base,
      clock: 3.14,
      player: { ...base.player, position: [0, 0] as [number, number] },
      opponent: { ...base.opponent, position: [4, 0] as [number, number] },
    }
    const bound = advanceArena(ready, 0.02, { doctrine: 'binder' })
    expect(bound.player.bound).toBeGreaterThan(0)

    const distant = {
      ...ready,
      opponent: { ...ready.opponent, position: [7, 0] as [number, number] },
    }
    const shelled = advanceArena(distant, 0.02, { doctrine: 'artillery' })
    expect(shelled.lastEvent?.technique).toBe('hatsu')
  })

  it('does not read the player guard for Hatsu targeting without Gyo', () => {
    const base = initialCombatState()
    const state = {
      ...base,
      clock: 3.14,
      player: { ...base.player, position: [0, 0] as [number, number], guard: 'head' as const },
      opponent: {
        ...base.opponent,
        position: [7, 0] as [number, number],
        gyo: false,
      },
    }
    const blind = advanceArena(state, 0.02, { doctrine: 'artillery' })
    const seeing = advanceArena({ ...state, opponent: { ...state.opponent, gyo: true } }, 0.02, {
      doctrine: 'artillery',
    })
    expect(blind.lastEvent?.zone).toBe('legs')
    expect(seeing.lastEvent?.zone).toBe('arms')
  })

  it('cannot react to a feint hidden with In without Gyo', () => {
    const base = initialCombatState()
    const state = {
      ...base,
      clock: 0.44,
      player: {
        ...base.player,
        position: [0, 0] as [number, number],
        in: true,
        feint: 'head' as const,
      },
      opponent: { ...base.opponent, position: [1.5, 0] as [number, number], gyo: false },
    }
    const next = advanceArena(state, 0.02)
    expect(next.opponent.guard).toBe('torso')
    expect(next.opponent.guardWindow).toBe(0)
  })

  it('makes the deceiver prepare attacks under In', () => {
    let state = initialCombatState()
    state = {
      ...state,
      clock: 0.44,
      player: { ...state.player, position: [0, 0] },
      opponent: { ...state.opponent, position: [1.5, 0] },
    }
    state = advanceArena(state, 0.02, { doctrine: 'deceiver' })
    expect(state.opponent.in).toBe(true)
    expect(state.opponent.intent ?? state.opponent.feint).not.toBeNull()
  })

  it('projects the selected roster moveset onto close-range AI attacks', () => {
    const base = initialCombatState()
    const state = {
      ...base,
      clock: 0.44,
      player: { ...base.player, position: [0, 0] as [number, number] },
      opponent: { ...base.opponent, position: [1.5, 0] as [number, number] },
    }

    const next = advanceArena(state, 0.02, { fighterId: 'hisoka' })

    expect(next.opponent.intent).toMatchObject({ technique: 'strike' })
    expect(next.opponent.intent?.remaining).toBeGreaterThan(0)
  })

  it('builds hypotheses from visible attacks without learning concealed zones', () => {
    let state = initialCombatState()
    state = {
      ...state,
      player: { ...state.player, position: [0, 0], in: true },
      opponent: { ...state.opponent, position: [1.5, 0], gyo: false },
    }
    state = combatReducer(state, { type: 'STRIKE', side: 'player', zone: 'head' })
    state = advanceArena(state, 0.01)
    expect(state.opponentMemory.hypothesis.concealedAttacks).toBe(1)
    expect(state.opponentMemory.hypothesis.preferredZone).toBeNull()

    state = { ...state, player: { ...state.player, in: false, cooldown: 0 } }
    state = combatReducer(state, { type: 'STRIKE', side: 'player', zone: 'arms' })
    state = advanceArena(state, 0.01)
    expect(state.opponentMemory.hypothesis).toMatchObject({
      preferredZone: 'arms',
      confidence: 1,
    })
  })
})

it('uses the opponent’s individual special and preserves old doctrine recordings', () => {
  const state = initialCombatState()
  const ready = {
    ...state,
    clock: 3.14,
    player: { ...state.player, position: [0, 0] as const },
    opponent: { ...state.opponent, position: [4, 0] as const },
  }
  const options = { doctrine: 'binder', fighterId: 'hisoka' } as const
  const named = advanceArena(ready, 0.02, options)
  expect(named.lastHatsuBySide.opponent).toBe('bungee-gum')
  expect(named.tethers[0]).toMatchObject({ owner: 'opponent', subject: 'player' })
  const old = advanceArena({ ...ready, legacyHatsu: true }, 0.02, options)
  expect(old.player.bound).toBeGreaterThan(0)
  expect(old.tethers).toHaveLength(0)
})
