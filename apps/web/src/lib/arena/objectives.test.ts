import { describe, expect, it } from 'vitest'
import { arenaSetup, buildCombatTerrain } from './terrain'
import {
  contracts,
  objectiveIds,
  objectiveId,
  recommendedExit,
  settleObjective,
  beaconDirection,
  type ObjectiveId,
} from './objectives'
import { briefing, conclusion, instruction } from './objectiveCopy'
import { applyArenaMatchRules, initialArenaMatchState } from './match'
import { DEFAULT_REPLAY_MATCH } from './replay/types'
import { ArenaRecorder } from './replay/recorder'
import { playReplay } from './replay/player'
import { parseReplay, serializeReplay } from './replay/codec'
import { replayFromUrl, replayShareUrl } from './replay/share'
import { roomAt } from './pursuitMap'
import { advanceArena } from './ai'
import { combatReducer } from '../combat/reducer'
import { initialCombatState, type CombatState } from '../combat/types'

const setup = {
  terrain: initialCombatState().terrain,
  playerAt: [0, 0] as const,
  opponentAt: [1.6, 0] as const,
}
function start(objective: ObjectiveId) {
  return initialArenaMatchState(setup, { ...DEFAULT_REPLAY_MATCH, objective })
}
function at(state: CombatState, clock: number) {
  return settleObjective({ ...state, clock })
}
function hit(state: CombatState, side: 'player' | 'opponent') {
  return settleObjective(combatReducer(state, { type: 'STRIKE', side, zone: 'head' }))
}
describe('alternative objectives', () => {
  it('ignores both duel score caps and checks the five-point limit first', () => {
    for (const id of objectiveIds) {
      const state = start(id)
      state.player.score = 9
      const next = hit(state, 'player')
      expect(next.player.score).toBeGreaterThanOrEqual(10)
      expect(
        applyArenaMatchRules(next, { ...DEFAULT_REPLAY_MATCH, objective: id }, {}).outcome,
      ).toBe('playing')
      next.opponent.score = 5
      expect(at(next, contracts[id].seconds)).toMatchObject({
        outcome: 'lost',
        objective: { reason: 'points' },
      })
      expect(briefing(id, true)).toContain('5 points')
      expect(briefing(id, false)).toContain('5 points')
    }
  })
  it('keeps the original timed duel intact and wins endurance even when behind', () => {
    const state = start('endurance')
    state.opponent.score = 4
    expect(at(state, 44.9).outcome).toBe('playing')
    expect(at(state, 45).outcome).toBe('won')
    const timed = { ...DEFAULT_REPLAY_MATCH, formatId: 'survival' as const }
    const classic = initialArenaMatchState(setup, timed)
    classic.opponent.score = 4
    expect(applyArenaMatchRules({ ...classic, clock: 90 }, timed, {}).outcome).toBe('lost')
  })
  it('counts uncontested time once per simulation tick and resumes after a return', () => {
    const state = start('protection')
    state.player.position = [6, 0]
    expect(beaconDirection(state)).toEqual([0, 0])
    expect(instruction(state, true)).toContain('Retour')
    const exposed = at(state, 2)
    expect(settleObjective(exposed).objective?.progress).toBe(2)
    const defended = at({ ...exposed, player: { ...state.player, position: [0, 0] } }, 10)
    expect(defended.objective?.progress).toBe(2)
    expect(at(defended, 35).outcome).toBe('won')
    const lost = at({ ...defended, player: state.player }, 12)
    expect(lost.outcome).toBe('lost')
    expect(conclusion(lost.objective!, false)).toBe('Beacon lost')
  })
  it('directs the AI to the beacon when the player leaves it', () => {
    const state = start('protection')
    state.opponent.position = [7, 0]
    state.player.position = [7, 5]
    state.clock = 0.44
    const next = advanceArena(state, 0.02)
    expect(next.opponent.movement).toEqual([-1, 0])
  })
  it('requires continuous close contact after a hit or restraint and rejects elimination', () => {
    const state = start('capture')
    expect(at(state, 3).objective?.progress).toBe(0)
    const tagged = hit(state, 'player')
    const close = { ...tagged, opponent: { ...tagged.opponent, position: setup.opponentAt } }
    const partial = at(close, 1.9)
    expect(partial.outcome).toBe('playing')
    expect(at(partial, 2).outcome).toBe('won')
    expect(
      at({ ...partial, opponent: { ...partial.opponent, position: [4, 0] } }, 2).objective
        ?.progress,
    ).toBe(0)
    expect(at({ ...partial, outcome: 'won' }, 2).outcome).toBe('lost')
    expect(at(state, 60).objective?.reason).toBe('timeout')
    state.opponent.bound = 3
    expect(at(state, 2).outcome).toBe('won')
  })
  it('resets capture on retaliation, expired contact or obstruction', () => {
    const state = hit(start('capture'), 'player')
    state.opponent.position = setup.opponentAt
    state.opponent.condition = 'ready'
    state.opponent.cooldown = 0
    expect(hit(at(state, 1), 'opponent').objective?.progress).toBe(0)
    expect(at(state, 6).objective?.progress).toBe(0)
    const walls = [{ spaceId: 'test', start: [1, -1] as const, end: [1, 1] as const }]
    expect(at({ ...state, terrain: { ...state.terrain, walls } }, 2).objective?.progress).toBe(0)
  })
  it('escapes through recommended doors with no points and authenticates a shared replay', () => {
    const setup = arenaSetup(buildCombatTerrain(contracts.escape.terrain))
    const match = {
      ...DEFAULT_REPLAY_MATCH,
      objective: 'escape' as const,
      opponentFighterId: 'hisoka' as const,
      fighterId: 'kurapika' as const,
    }
    let state = initialArenaMatchState(setup, match)
    const map = setup.terrain.pursuit!
    const recorder = new ArenaRecorder({
      setup,
      match,
      doctrine: 'counter',
      difficulty: 'initiate',
    })
    for (let i = 0; i < 6 && state.outcome === 'playing'; i++) {
      const destination = recommendedExit(map, roomAt(map, state.player.position))
      expect(destination).toBeTruthy()
      const action = { type: 'PURSUE', side: 'player', destination: destination! } as const
      recorder.record(action)
      state = applyArenaMatchRules(combatReducer(state, action), match, {})
      expect(state.pursuit?.destination).toBe(destination)
      for (
        let tick = 0;
        tick < 2000 && state.pursuit?.run.length && state.outcome === 'playing';
        tick++
      ) {
        state = applyArenaMatchRules(
          advanceArena(state, 1 / 60, { difficulty: 'initiate', fighterId: 'hisoka' }),
          match,
          {},
        )
        recorder.advance()
      }
    }
    expect(state.outcome).toBe('won')
    expect(state.player.score).toBe(0)
    const replay = recorder.finish(state)
    expect(playReplay(replay).checksum).toBe(replay.checksum)
    const link = replayShareUrl(replay, 'https://example.org/arena?objective=escape')
    expect(replayFromUrl(link)?.match.objective).toBe('escape')
    expect(() =>
      parseReplay(serializeReplay({ ...replay, match: { ...match, objective: 'capture' } })),
    ).toThrow()
  })
  it('rejects unknown modes and times out instead of awarding a stationary escape', () => {
    expect(objectiveId('constructor')).toBeUndefined()
    expect(at(start('escape'), 45)).toMatchObject({
      outcome: 'lost',
      objective: { reason: 'timeout' },
    })
  })
})
