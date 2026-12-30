import { describe, expect, it } from 'vitest'
import { initialCombatState, type CombatState } from './types'
import { combatReducer } from './reducer'
import { followThrough } from './recoveryStep'
import { ArenaRecorder } from '../arena/replay/recorder'
import { playReplay } from '../arena/replay/player'
import { DEFAULT_REPLAY_MATCH } from '../arena/replay/types'

const setup = {
  playerAt: [0, 0] as const,
  opponentAt: [1.5, 0] as const,
  terrain: initialCombatState().terrain,
}
const jab = {
  side: 'player',
  type: 'FIGHTING_MOVE',
  fighterId: 'kurapika',
  slot: 'standingLight',
  targetAt: setup.opponentAt,
} as const
function contact() {
  let state: CombatState = { ...initialCombatState(setup), nenRules: 'clash' }
  state = combatReducer(state, jab)
  for (let n = 0; n < 30 && !state.lastEvent; n++)
    state = combatReducer(state, { type: 'TICK', dt: 1 / 60 })
  return state
}

describe('contact movement in the ship', () => {
  it('plants the jab, checks forward and retreats along the original axis', () => {
    const s = contact()
    const step = s.player.chain!.step!
    const fighter = s.player
    const rival = { ...s.opponent, position: [0, -2] as const }
    const frame = { ...s, clock: step.start }
    const forward = followThrough(fighter, rival, { dt: step.duration / 3, state: frame })
    expect(forward.position[0]).toBeGreaterThan(fighter.position[0])
    expect(forward.position[1]).toBe(0)
    const settled = followThrough(fighter, rival, { dt: step.duration, state: frame })
    expect(settled.position[0]).toBeLessThan(fighter.position[0])
    expect(settled.position[1]).toBe(0)
  })
  it('stops at a bulkhead and yields to a cancelled attack', () => {
    const s = contact()
    const step = s.player.chain!.step!
    const x = s.player.position[0]
    const wall = { spaceId: 'ring', start: [x - 0.475, -3] as const, end: [x - 0.475, 3] as const }
    const ctx = {
      dt: step.duration,
      state: { ...s, clock: step.start, terrain: { ...s.terrain, walls: [wall] } },
    }
    expect(followThrough(s.player, s.opponent, ctx).position[0]).toBeGreaterThanOrEqual(x - 0.0251)
    const cancelled = { ...s.player, chain: null }
    expect(followThrough(cancelled, s.opponent, ctx)).toBe(cancelled)
  })
  it('keeps the original recovery when reopening a recording without footwork rules', () => {
    const recorder = new ArenaRecorder({
      setup,
      match: DEFAULT_REPLAY_MATCH,
      doctrine: 'counter',
      difficulty: 'initiate',
    })
    recorder.record(jab)
    for (let i = 0; i < 30; i++) recorder.advance()
    const clip = recorder.finish(contact())
    const classic = playReplay({ ...clip, footworkRules: undefined })
    const current = playReplay(clip)
    expect(clip.footworkRules).toBe(true)
    expect(classic.state.player.position[0]).toBeCloseTo(0.04, 4)
    expect(current.state.player.position[0]).toBeCloseTo(-0.0518, 4)
  })
})
