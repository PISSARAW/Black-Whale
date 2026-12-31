import { describe, expect, it } from 'vitest'
import { initialCombatState, type BodyZone, type CombatEvent } from '../combat/types'
import { advanceArena } from './ai'
import { anticipate, learn, startTactics, tacticalDecision } from './tactics'
import { personality, profiles } from './personality'
import { arenaPov } from './pov'
import { ArenaRecorder } from './replay/recorder'
import { playReplay } from './replay/player'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'

const mind = { style: 'analyst', difficulty: 'fighter' } as const
function duel() {
  const state = initialCombatState()
  state.player.position = [0, 0]
  state.opponent.position = [1.6, 0]
  state.clock = 0.44
  return state
}
function hit(at: number, zone: BodyZone): CombatEvent {
  return { attacker: 'player', zone, at, technique: 'strike', impact: 'blocked', points: 0 }
}
describe('Arena tactical decisions', () => {
  it('assigns every fighter a profile and uses all eight styles', () => {
    const styles = new Set(FIGHTING_ROSTER.map((f) => personality(f.id, 'counter')))
    expect(styles).toEqual(new Set(Object.keys(profiles)))
  })
  it('scales pattern recognition, including alternation, without granting foresight', () => {
    expect(anticipate(['head', 'head'], 'initiate')).toBeNull()
    expect(anticipate(['head', 'head'], 'fighter')).toBe('head')
    expect(anticipate(['head', 'arms', 'head', 'arms'], 'fighter')).toBeNull()
    expect(anticipate(['head', 'arms', 'head', 'arms'], 'master')).toBe('head')
    expect(anticipate(['head', 'head', 'legs'], 'master')).toBeNull()
  })
  it('defends against repetition, accepts a wrong read and switches zones', () => {
    let state = duel()
    state.tactics = { ...startTactics('analyst'), recent: ['head'] }
    state.lastEvent = hit(0.43, 'head')
    state = advanceArena(state, 0.02)
    expect(state.opponent.ryuShift?.guard).toBe('head')
    expect(state.tactics?.plan).toBe('counter')
    expect(arenaPov(state, 'player').tactics).toBeUndefined()
    state = learn(state, hit(0.65, 'legs'), mind)
    expect(state.tactics).toMatchObject({ attempts: 1, correct: 0, pending: null })
    const follow = tacticalDecision(state, mind, 1.6)!
    expect(follow.tactics?.plan).toBeNull()
    state = learn(follow, hit(0.8, 'legs'), mind)
    state.clock = 0.9
    state.opponentMemory.observedEventAt = 0.8
    const defense = tacticalDecision(state, mind, 1.6)!
    expect(defense.opponent.ryuShift?.guard).toBe('legs')
    expect(learn(defense, hit(1.2, 'legs'), mind).tactics).toMatchObject({
      attempts: 2,
      correct: 1,
    })
  })
  it('cannot learn a hidden zone or infer it after enabling Gyo', () => {
    const state = duel()
    state.player.in = true
    state.lastEvent = hit(0.43, 'arms')
    const first = advanceArena(state, 0.02)
    expect(first.tactics).toBeUndefined()
    expect(advanceArena(first, 0.03).tactics).toBeUndefined()
  })
  it('responds to a visible feint then ignores repeated bait at master level', () => {
    const state = duel()
    state.clock = 0.29
    state.player.feint = 'head'
    state.player.cooldown = 0.2
    const first = advanceArena(state, 0.02, { difficulty: 'master' })
    expect(first.tactics).toMatchObject({ feints: 1, ignored: 0 })
    first.clock = 0.59
    first.player.feint = 'head'
    first.player.cooldown = 0.2
    const next = advanceArena(first, 0.02, { difficulty: 'master' })
    expect(next.tactics).toMatchObject({ feints: 2, ignored: 1 })
    expect(next.opponent.intent).not.toBeNull()
  })
  it('follows a setup with a concealed action on the next beat', () => {
    const state = duel()
    state.tactics = { ...startTactics('manipulator'), recent: ['arms'] }
    const first = advanceArena(state, 0.02, { doctrine: 'binder' })
    expect(first.tactics?.plan).toBe('conceal')
    const next = advanceArena(first, 0.45, { doctrine: 'binder' })
    expect(next.opponent.in).toBe(true)
    expect(next.opponent.intent).not.toBeNull()
    expect(next.tactics?.plan).toBeNull()
  })
  it('uses a lateral approach only after repeated visible ranged Hatsu', () => {
    let state = duel()
    state.opponent.position = [6, 0]
    for (const at of [0.1, 0.3])
      state = learn(state, { ...hit(at, 'head'), technique: 'hatsu' }, mind)
    const next = advanceArena(state, 0.02)
    expect(next.opponent.movement[0]).toBeCloseTo(0)
    expect(next.opponent.movement[1]).toBeGreaterThan(0)
    expect(next.tactics?.plan).toBe('press')
  })
  it.each([true, false])('replays deterministic decisions with legacy tactics %s', (legacy) => {
    let state = duel()
    if (legacy) state.legacyTactics = true
    state.lastEvent = hit(0.43, 'head')
    const recorder = new ArenaRecorder({
      initialState: state,
      setup: {
        playerAt: state.player.position,
        opponentAt: state.opponent.position,
        terrain: state.terrain,
      },
      doctrine: 'counter',
      difficulty: 'fighter',
    })
    for (let i = 0; i < 80; i++) {
      state = advanceArena(state, 1 / 60)
      recorder.advance()
    }
    const replay = recorder.finish(state)
    expect(playReplay(replay).checksum).toBe(replay.checksum)
    expect(Boolean(state.tactics)).toBe(!legacy)
  })
})
