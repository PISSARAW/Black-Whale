import { privatePvpState } from '@black-whale/clash/pvp/view'
import { it, expect, vi } from 'vitest'
import { render } from 'svelte/server'
import FightArenaSetup from '../components/fighting/FightArenaSetup.svelte'
import { beginFight, createFight, tickFight, performMove } from '@black-whale/clash/engine'
import { EMPTY_INPUT } from '@black-whale/clash/types'
import { arenaObjects } from '@black-whale/clash/arenaActions'
import { damageArenaObject } from '@black-whale/clash/arenaSimulation'
import { terrainMotion } from '@black-whale/clash/terrainMotion'
import { hiddenByTerrain, terrainWind } from '@black-whale/clash/terrainSight'
import { advanceFightWitnesses } from '@black-whale/clash/fightWitnesses'
import { resolveOpponentHudView } from './perception/opponentHudView'
import { advanceOpponentIntel } from '@black-whale/clash/perception/opponentIntel'
import { parsePvpSetup } from './pvp/protocol'
import { createReplayRecorder } from './fightReplayRecorder'
import { decodeFightReplay } from './fightReplayCodec'
import { executeReplayPacket, initialReplayState } from './fightReplayCommands'
import { packReplayInput } from '@black-whale/clash/fightReplayInput'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'
import type { ReplayPacket } from '@black-whale/clash/fightReplayTypes'
vi.mock('$app/stores', async () => {
  const { readable } = await import('svelte/store')
  return { page: readable({ url: new URL('http://localhost/fr/fighting'), data: {} }) }
})
function duel(immersive = true) {
  return beginFight(
    createFight('hinrigh', 'bill', {
      mode: 'versus-local',
      environment: { stageId: 'observation-deck', arenaInteractions: true, immersive },
    }),
  )
}
const right = { ...EMPTY_INPUT, right: true }
const left = { ...EMPTY_INPUT, left: true }
const step = { dt: 1 / 60, ai: false, opponentInput: EMPTY_INPUT }
it('keeps competitive and standard interactive games unchanged', () => {
  const plain = createFight('bill', 'gel')
  expect(arenaObjects(plain)).toHaveLength(0)
  const state = duel(false)
  state.player.x = 28.5
  expect(terrainMotion(state, { player: right })).toBe(state)
  expect(terrainWind(state)).toBe(0)
  expect(state.fightWitnesses).toBeUndefined()
})
it('moves solid cover by walking against it and preserves its identity', () => {
  const state = duel()
  state.player.x = 28.5
  const after = tickFight(state, right, step)
  expect(arenaObjects(after)[0].x).toBeCloseTo(34.1)
  expect(arenaObjects(after)[0].id).toBe(arenaObjects(state)[0].id)
  expect(after.player.x).toBeLessThanOrEqual(28.6)
  expect(arenaObjects(state)[0].x).toBe(34)
})
it('opposing pressure cancels and cannot crush the other body', () => {
  const state = duel()
  state.player.x = 28.5
  state.opponent.x = 39.5
  expect(terrainMotion(state, { player: right, opponent: left })).toBe(state)
  expect(terrainMotion(state, { player: right })).toBe(state)
  expect(terrainMotion(state, { player: EMPTY_INPUT, opponent: left })).toBe(state)
})
it('vaults a crate from its edge with a held directional jump', () => {
  let state = duel()
  state.player.x = 28.5
  for (let i = 0; i < 48; i++) state = tickFight(state, { ...right, jump: i < 34 }, step)
  expect(state.player.x).toBeGreaterThan(39)
})
it('cycles through gusts and calm on exposed stages only', () => {
  const state = duel()
  expect([0, 120, 180, 300, 360].map((frame) => terrainWind({ ...state, frame }))).toEqual([
    5, 0, -5, 0, 5,
  ])
  state.environment.stageId = 'whale-hold'
  expect(terrainWind(state)).toBe(0)
})
it('blocks sight and new intel through cover until the observer jumps, En reaches or the crate breaks', () => {
  const state = duel()
  state.player.x = 28
  state.opponent.x = 40
  state.player.nen.gyo = true
  state.player.nen.mode = 'ren'
  state.opponent.crouching = true
  state.opponent.nen.mode = 'ren'
  expect(hiddenByTerrain(state, 'player')).toBe(true)
  expect(resolveOpponentHudView({ state, observerSide: 'player' }).aura.exact).toBeNull()
  expect(advanceOpponentIntel(state).opponentIntel?.player.auraObserved).toBe(false)
  expect(hiddenByTerrain({ ...state, player: { ...state.player, y: 10 } }, 'player')).toBe(false)
  expect(hiddenByTerrain(damageArenaObject(state, arenaObjects(state)[0].id, 100), 'player')).toBe(
    false,
  )
  state.player.nen.en = { radius: 20 }
  expect(hiddenByTerrain(state, 'player')).toBe(false)
})
it('only records an aggression from a witness with a clear line of sight', () => {
  const state = performMove({ state: duel(), side: 'player', action: 'light' })
  state.player.attack = { ...state.player.attack!, frame: 1 }
  state.player.x = 50
  expect(advanceFightWitnesses(state).securityAlert).toBeUndefined()
  state.player.x = 22
  expect(advanceFightWitnesses(state).securityAlert?.witnesses).toEqual(['terrain-7'])
})
it('validates online terrain and rejects contradictory or malformed settings', () => {
  const environment = duel().environment
  const setup = { player: 'bill', opponent: 'gel', formatId: 'knockout', environment }
  expect(parsePvpSetup(setup)?.environment.immersive).toBe(true)
  expect(parsePvpSetup({ ...setup, environment: { ...environment, immersive: 1 } })).toBeNull()
  expect(
    parsePvpSetup({ ...setup, environment: { ...environment, arenaInteractions: false } }),
  ).toBeNull()
})
it('replays the exact terrain displacement', () => {
  const state = duel()
  state.player.x = 28.5
  const recorder = createReplayRecorder(state)!
  const packet: ReplayPacket = [1 / 60, packReplayInput(right), 0, []]
  const after = executeReplayPacket(state, packet)
  recorder.append(state, packet, after)
  const data = decodeFightReplay(JSON.stringify(recorder.snapshot()))
  expect(data.setup.environment.immersive).toBe(true)
  expect(
    fightReplayHash(executeReplayPacket(initialReplayState(data.setup), data.packets[0])),
  ).toEqual(fightReplayHash(after))
})
it('shows wind advice only on exposed immersive stages', () => {
  const props = {
    environment: duel().environment,
    language: 'fr' as const,
    onEnvironment: () => {},
  }
  expect(render(FightArenaSetup, { props }).body).toContain('rafales')
  expect(render(FightArenaSetup, { props: { ...props, language: 'en' } }).body).toContain('Gusts')
  expect(
    render(FightArenaSetup, { props: { ...props, environment: duel(false).environment } }).body,
  ).not.toContain('rafales')
})

it('removes covered aura from online snapshots for both seats without mutating the referee', () => {
  const state = duel()
  state.player.x = 28
  state.opponent.x = 40
  state.player.crouching = state.opponent.crouching = true
  state.player.nen.gyo = state.opponent.nen.gyo = true
  for (const side of ['player', 'opponent'] as const) {
    const view = privatePvpState(state, side)
    expect(view.opponent.aura).toBe(-1)
    expect(view.player.aura).toBeGreaterThan(0)
    expect(state[side].aura).toBeGreaterThan(0)
  }
})
it('drifts in opposite directions during exposed jumps and stays still indoors', () => {
  const state = duel()
  state.player.x = 50
  state.player.y = 5
  const airborne = tickFight(state, EMPTY_INPUT, step)
  const reverse = tickFight({ ...state, frame: 180 }, EMPTY_INPUT, step)
  expect(airborne.player.x).toBeGreaterThan(50)
  expect(reverse.player.x).toBeLessThan(50)
  state.environment.stageId = 'whale-hold'
  expect(tickFight(state, EMPTY_INPUT, step).player.x).toBe(50)
})
