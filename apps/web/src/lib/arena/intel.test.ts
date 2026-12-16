import { describe, expect, it } from 'vitest'
import { combatReducer } from '../combat/reducer'
import { initialCombatState } from '../combat/types'
import { advanceArena } from './ai'
import { observeDecision, recordSighting, type Sighting } from './intel'
import { ArenaRecorder } from './replay/recorder'
import { parseReplay, serializeReplay } from './replay/codec'
import { playReplay } from './replay/player'
import { arenaPov } from './pov'

function duel() {
  const state = initialCombatState()
  state.player.position = [0, 0]
  state.opponent.position = [4, 0]
  state.clock = 3.14
  return state
}
const wall = { spaceId: 'divider', start: [2, -3], end: [2, 3] } as const
const bind = { type: 'HATSU', side: 'opponent', effect: 'bind', zone: 'arms' } as const
const ability = {
  type: 'HATSU',
  side: 'player',
  effect: 'enhance',
  zone: 'arms',
  hatsuId: 'test-ability',
} as const

describe('Arena observations', () => {
  it('preserves the original memory checksum on pre-sight recordings', () => {
    const initial = duel()
    initial.opponent.gyo = true
    const recorder = new ArenaRecorder({
      setup: {
        playerAt: initial.player.position,
        opponentAt: initial.opponent.position,
        terrain: initial.terrain,
      },
      doctrine: 'counter',
      difficulty: 'fighter',
      initialState: initial,
    })
    recorder.record(ability)
    const current = combatReducer(initial, ability)
    const replay = recorder.finish(current)
    expect(playReplay(replay).checksum).toBe(replay.checksum)
    const legacy = {
      ...current,
      legacySight: true as const,
      opponentMemory: initial.opponentMemory,
    }
    const prior = recorder.finish(legacy)
    expect(prior.sightRules).toBeUndefined()
    expect(prior.checksum).not.toBe(replay.checksum)
    expect(parseReplay(serializeReplay(prior))).toEqual(prior)
  })
  it.each(['counter', 'binder', 'artillery'] as const)(
    'records each visible %s cast without changing the simulation',
    (doctrine) => {
      const state = duel()
      const seen: Sighting[] = []
      const after = advanceArena(state, 0.02, { doctrine, onSighting: (note) => seen.push(note) })
      expect(after).toEqual(advanceArena(state, 0.02, { doctrine }))
      expect(seen).toHaveLength(1)
      expect(seen[0]).toMatchObject({
        nature: { counter: 'enhance', binder: 'bind', artillery: 'barrage' }[doctrine],
        gap: 4,
        cost: null,
        recovery: null,
      })
      expect(observeDecision(after, combatReducer(after, { type: 'TICK', dt: 0.01 }))).toBeNull()
    },
  )
  it('does not retarget behind a divider or reveal In switched on in the same decision', () => {
    const state = duel()
    const result = combatReducer(state, bind)
    result.opponent.in = true
    expect(observeDecision(state, result)).toBeNull()
    state.terrain = { ...state.terrain, walls: [wall] }
    const after = advanceArena(state, 0.02, { doctrine: 'binder' })
    expect(after.player.bound).toBe(0)
    expect(after.opponent.movement).toEqual([0, 0])
  })
  it('keeps En presence distinct from identification and blocks Gyo across walls', () => {
    const before = duel()
    before.player.en = 8
    before.opponent.in = true
    expect(observeDecision(before, combatReducer(before, bind))).toBeNull()
    before.player.gyo = true
    const focused = observeDecision(before, combatReducer(before, bind))!
    expect(focused).toMatchObject({ cost: 18, recovery: 1.1, duration: 1.6 })
    before.terrain = { ...before.terrain, walls: [wall] }
    expect(observeDecision(before, combatReducer(before, bind))).toBeNull()
  })
  it('keeps a focused sample and separates observed intervals from cooldown and misses from reach', () => {
    const before = duel()
    before.player.gyo = true
    const first = observeDecision(before, combatReducer(before, bind))!
    const notes = recordSighting([], first)
    const second = recordSighting(notes, {
      ...first,
      at: first.at + 6,
      gap: 9,
      hit: false,
      cost: null,
      recovery: null,
      duration: null,
      condition: null,
    })
    expect(notes[0].count).toBe(1)
    expect(second[0]).toMatchObject({
      condition: null,
      count: 2,
      cost: 18,
      recovery: 1.1,
      reach: 4,
      gap: 9,
    })
    expect(second[0].interval).toBeCloseTo(6)
  })
  it('ignores a failed cast and a later normal attack even if the previous id remains', () => {
    const state = duel()
    state.opponent.cooldown = 1
    expect(observeDecision(state, combatReducer(state, bind))).toBeNull()
    state.lastHatsuBySide.player = 'unseen'
    state.opponent.gyo = true
    const struck = combatReducer(state, { type: 'STRIKE', side: 'player', zone: 'arms' })
    expect(struck.lastEvent).not.toBeNull()
    expect(advanceArena(struck, 0.02).opponentMemory.hypothesis.knownHatsuIds).toEqual([])
  })
  it('learns an actual named cast only with Gyo and sight, including through In', () => {
    const before = duel()
    before.player.in = true
    expect(combatReducer(before, ability).opponentMemory.hypothesis.knownHatsuIds).toEqual([])
    before.opponent.gyo = true
    const after = combatReducer(before, ability)
    expect(after.opponentMemory.hypothesis.knownHatsuIds).toEqual(['test-ability'])
    before.terrain = { ...before.terrain, walls: [wall] }
    expect(combatReducer(before, ability).opponentMemory.hypothesis.knownHatsuIds).toEqual([])
  })
  it('does not expose historical ids or preparations in either rival view', () => {
    const state = duel()
    state.lastHatsuBySide = { player: 'one', opponent: 'two' }
    state.opponent.hatsuSequence = { id: 'secret', count: 3, lastAt: 1 }
    expect(arenaPov(state, 'player').opponent.hatsuSequence).toBeNull()
    expect(arenaPov(state, 'player').lastHatsuBySide).toEqual({ player: 'one', opponent: null })
    expect(arenaPov(state, 'opponent').lastHatsuBySide).toEqual({ player: null, opponent: 'two' })
    expect(state.opponent.hatsuSequence.id).toBe('secret')
  })
})
