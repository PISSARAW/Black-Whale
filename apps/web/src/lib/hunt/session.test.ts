import { describe, expect, it } from 'vitest'
import { huntContractById } from './contracts/registry'
import { record } from './telemetry'
import { initialHuntState } from './state'
import {
  advanceContract,
  completeContract,
  contractIsComplete,
  seedForAttempt,
  targetForStage,
} from './session'
import { initialDuelState } from './duel/state'
import { HUNT_DT } from './loop'
import { buildArena } from './arena'
import { buildNavGraph } from './navmesh'

describe('hunt page sessions', () => {
  it('uses different reproducible seeds for successive attempts', () => {
    expect(seedForAttempt(7, 0)).toBe(seedForAttempt(7, 0))
    expect(seedForAttempt(7, 1)).not.toBe(seedForAttempt(7, 0))
  })

  it('does not let a non-reach contract win by walking into the far room', () => {
    const contract = huntContractById('blackout-siege')!
    expect(targetForStage(contract, 0, 'far-room')).toBeNull()
  })

  it('completes the blackout contract from survival and actual false trails', () => {
    const contract = huntContractById('blackout-siege')!
    let state = initialHuntState({
      playerAt: { position: [0, 0], spaceId: 'room' },
      hunterAt: { position: [10, 0], spaceId: 'other' },
      targetSpaceId: null,
    })
    state = {
      ...state,
      clock: 360,
      log: record(record([], 10, { actor: 'hunter', kind: 'lostTheTrail' }), 20, {
        actor: 'hunter',
        kind: 'lostTheTrail',
      }),
    }
    expect(contractIsComplete(contract, 'tubeppa', state)).toBe(false)
    expect(
      contractIsComplete(contract, 'tubeppa', { ...state, misdirections: ['first', 'second'] }),
    ).toBe(true)
  })

  it('closes and carries a duel when a survival objective matures during contact', () => {
    const state = initialHuntState({
      playerAt: { position: [0, 0], spaceId: 'room' },
      hunterAt: { position: [1, 0], spaceId: 'room' },
      targetSpaceId: null,
    })
    const won = completeContract({
      ...state,
      duel: initialDuelState({ player: state.ledger.pool, hunter: state.hunter.pool }),
    })
    expect(won.outcome).toBe('reached')
    expect(won.duel).toBeNull()
    expect(won.log.at(-1)?.kind).toBe('duelClosed')
  })
})

it('accepts completed objectives on the last tick and preserves earlier stage progress', () => {
  const arena = buildArena('tubeppa')
  const graph = buildNavGraph(arena)
  const [player, hunter] = arena.spaces
  const contract = {
    ...huntContractById('blackout-siege')!,
    terrainSequence: ['tserriednich', 'tubeppa'] as const,
    durationSeconds: 60,
    objectives: [
      { kind: 'reach' as const, terrain: 'tserriednich' as const },
      { kind: 'survive' as const, seconds: 60 },
    ],
  }
  const state = initialHuntState({
    playerAt: { position: graph.centers.get(player.id)!, spaceId: player.id },
    hunterAt: { position: graph.centers.get(hunter.id)!, spaceId: hunter.id },
    targetSpaceId: null,
  })
  const before = { ...state, clock: 60 - HUNT_DT, objectivesAcquired: [0] }
  const after = advanceContract(before, {
    contract: { ...contract, terrainSequence: [...contract.terrainSequence] },
    stage: 1,
    world: { arena, graph, dt: HUNT_DT, durationSeconds: 60 },
  })
  expect(after.outcome).toBe('reached')
  expect(after.objectivesAcquired).toEqual([0, 1])
})

it('requires a stationary Zetsu observation before the marked exit opens', () => {
  const contract = huntContractById('royal-apartments')!
  const arena = buildArena('tserriednich')
  const graph = buildNavGraph(arena)
  const observation = contract.objectives[0]
  if (observation.kind !== 'reach' || !observation.spaceId) throw new Error('Missing observation')
  const exit = targetForStage(contract, 0, 'fallback')!
  const seed = initialHuntState({
    playerAt: { position: graph.centers.get(exit)!, spaceId: exit },
    hunterAt: { position: graph.centers.get(exit)!, spaceId: exit },
    targetSpaceId: exit,
  })
  const frame = { contract, stage: 0, world: { arena, graph, dt: 1 } }
  let state = advanceContract({ ...seed, hunter: { ...seed.hunter, neutralized: true } }, frame)
  expect(state.outcome).toBe('playing')
  const player = {
    ...state.player,
    position: graph.centers.get(observation.spaceId)!,
    spaceId: observation.spaceId,
  }
  state = advanceContract({ ...state, player }, frame)
  expect(state.observations?.[0] ?? 0).toBe(0)
  state = advanceContract({ ...state, player: { ...player, nen: 'zetsu' } }, frame)
  expect(state.observations?.[0]).toBe(1)
  state = advanceContract({ ...state, player: { ...state.player, atRest: false } }, frame)
  expect(state.observations?.[0]).toBe(1)
  for (let second = 0; second < 11; second++)
    state = advanceContract({ ...state, player: { ...state.player, atRest: true } }, frame)
  expect(state.objectivesAcquired).toContain(0)
})
