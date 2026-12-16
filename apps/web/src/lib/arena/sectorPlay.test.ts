import { describe, it, expect } from 'vitest'
import { initialCombatState, combatReducer } from '../combat/reducer'
import { type CombatState } from '../combat/types'
import { sectorSound, seesAcrossSector, investigate, type Interaction } from '../combat/sector'
import { nearestCrate, HOLD, GATE } from '../combat/sectorGeometry'
import { lineOfSightClear } from '../combat/resolve'
import { canSeeNen } from '../combat/observation'
import { buildCombatTerrain } from './terrain'
import {
  createArenaSectorSnapshot,
  restoreArenaSector,
  captureArenaSector,
  serializeArenaSector,
  parseArenaSector,
} from './sectorPersistence'
import { arenaBlinkyWorld } from './blinkyWorld'
import { projectArenaSectorIntoTour } from './sectorTour'
import { EMPTY_WORLD } from '../tour/hatsu'
import { advanceArena } from './ai'
import { ArenaRecorder } from './replay/recorder'
import { replayShareUrl, replayFromUrl } from './replay/share'
import { playReplay } from './replay/player'
const t = buildCombatTerrain(HOLD)
const setup = {
  playerAt: t.spawns[0],
  opponentAt: t.spawns[1],
  terrain: { id: t.id, footprint: t.footprint, walls: t.walls },
}
function start() {
  return restoreArenaSector(initialCombatState(setup), createArenaSectorSnapshot())
}
function act(game: CombatState, kind: Interaction) {
  return combatReducer(game, { type: 'SECTOR', side: 'player', kind })
}
function ready(game: CombatState) {
  return { ...game, clock: game.clock + 0.5 }
}
describe('interactive cargo hold', () => {
  it('shuts and reopens the actual threshold without duplicating collision faces', () => {
    const initial = start(),
      closed = act(initial, 'door')
    expect(closed.terrain.walls).toContainEqual(GATE)
    expect(canSeeNen(initial, 'player')).toBe(true)
    expect(canSeeNen(closed, 'opponent')).toBe(false)
    expect(arenaBlinkyWorld(closed).shut).toEqual([HOLD])
    expect(act(closed, 'door')).toBe(closed)
    expect(act(ready(closed), 'door').terrain.walls).toEqual(initial.terrain.walls)
    initial.opponent.position = [21, 3.6]
    expect(act(initial, 'door')).toBe(initial)
  })
  it('walks into the corridor only once the passage is open', () => {
    const game = start()
    game.player.position = [21, 2.4]
    const closed = act(game, 'door')
    function walk(state: CombatState) {
      let next = combatReducer(state, { type: 'MOVE', side: 'player', vector: [0, 1] })
      for (let i = 0; i < 42; i++) next = combatReducer(next, { type: 'TICK', dt: 1 / 60 })
      return next.player.position[1]
    }
    expect(walk(closed)).toBeLessThan(3.5)
    expect(walk(act(ready(closed), 'door'))).toBeGreaterThan(3.5)
  })
  it('caps the trace history and ignores invalid scenery in older saves', () => {
    let game = start()
    for (let i = 0; i < 15; i++) game = act(ready(game), 'light')
    expect(game.environment.sector?.traces).toHaveLength(12)
    const snapshot = createArenaSectorSnapshot()
    const invalid = JSON.stringify({ ...snapshot, scenery: { broken: ['other-room'] } })
    expect(parseArenaSector(invalid).scenery).toBeUndefined()
    expect(
      restoreArenaSector(initialCombatState(setup), snapshot).environment.sector?.traces,
    ).toEqual([])
  })
  it('prevents use outside the sector or during a freeze', () => {
    const game = initialCombatState()
    expect(act(game, 'break')).toBe(game)
    const frozen = { ...start(), hitstop: 0.1 }
    expect(act(frozen, 'light')).toBe(frozen)
  })
  it('limits both observers in the dark and still respects cover with Gyo', () => {
    const dark = act(start(), 'light')
    expect(seesAcrossSector(dark, 'player')).toBe(false)
    expect(canSeeNen(dark, 'opponent')).toBe(false)
    dark.player.gyo = true
    expect(canSeeNen(dark, 'player')).toBe(true)
    expect(canSeeNen(act(ready(dark), 'door'), 'player')).toBe(false)
    expect(advanceArena(dark, 0.46).opponent.movement).toEqual([0, 0])
  })
  it('attenuates noise through the shutter and starts a guard countdown after two reports', () => {
    const quiet = sectorSound(act(start(), 'door'), 'player', 3)
    expect(quiet.environment.securityAlert).toBe(0)
    expect(quiet.environment.sector?.heard).toBeNull()
    const loud = sectorSound(start(), 'player', 3)
    expect(loud.environment).toMatchObject({ witnesses: 1, securityAlert: 1 })
    expect(sectorSound(loud, 'player', 3).environment).toMatchObject({
      witnesses: 1,
      securityAlert: 2,
      interventionIn: 8,
    })
  })
  it('investigates sound only until the trail expires', () => {
    const dark = sectorSound(act(start(), 'light'), 'player', 3)
    expect(investigate(dark)).toEqual([1, -3.5])
    dark.player.position = [0, -14]
    expect(investigate(dark)).toEqual([1, -3.5])
    expect(advanceArena(dark, 0.46).opponent.movement[1]).toBeLessThan(0)
    expect(investigate({ ...dark, clock: 3.1 })).toBeNull()
  })
  it('moves the rendered solid and its actual cover, with twice the displacement under Shu', () => {
    const game = start(),
      box = nearestCrate(game)!
    const moved = act(game, 'push')
    expect(moved.physicalObjects[box.id].position[0]).toBe(box.at[0] - 1)
    const coated = act(game, 'shu')
    expect(coated.player.shuObjectId).toBe(box.id)
    expect(act(ready(coated), 'break').environment.sector?.broken).toEqual([])
    const shifted = act(ready(coated), 'push')
    expect(arenaBlinkyWorld(shifted).solids[box.id].at).toEqual([box.at[0] - 2, box.at[1]])
    expect(lineOfSightClear(shifted.terrain.walls, [17.5, -7], [17.5, -3.1])).toBe(true)
    expect(lineOfSightClear(game.terrain.walls, [17.5, -7], [17.5, -3.1])).toBe(false)
  })
  it('does not push through a rival or manipulate a remote crate', () => {
    const game = start()
    game.opponent.position = [12, -4.5]
    expect(act(game, 'push')).toBe(game)
    game.player.position = [21, 7]
    expect(act(game, 'break')).toBe(game)
  })
  it('persists debris, gate, light and the last traces after a duel, including in Tour', () => {
    const game = start(),
      id = nearestCrate(game)!.id
    const broken = act(game, 'break')
    expect(broken.player.aura).toBe(game.player.aura - 8)
    expect(broken.terrain.walls.some((w) => w.structureId === id)).toBe(false)
    const end = act(ready(act(ready(broken), 'door')), 'light')
    const saved = parseArenaSector(
      serializeArenaSector(captureArenaSector(end, createArenaSectorSnapshot(), HOLD)),
    )
    const restored = restoreArenaSector(initialCombatState(setup), saved)
    expect(restored.environment.sector).toMatchObject({ closed: true, dark: true, broken: [id] })
    expect(restored.environment.sector?.traces.map((t) => t.kind)).toEqual([
      'break',
      'door',
      'light',
    ])
    expect(projectArenaSectorIntoTour(EMPTY_WORLD, saved).solids[id].gone).toBe(true)
    expect(arenaBlinkyWorld(restored).solids[id].gone).toBe(true)
    expect(restored.terrain.walls).toEqual(end.terrain.walls)
  })
  it('shares a deterministic multispace replay with altered geometry', () => {
    let game = start()
    const recorder = new ArenaRecorder({
      setup,
      initialState: game,
      doctrine: 'counter',
      difficulty: 'fighter',
    })
    for (const kind of ['push', 'door', 'light'] as const) {
      recorder.record({ type: 'SECTOR', side: 'player', kind })
      game = act(game, kind)
      for (let i = 0; i < 32; i++) {
        game = advanceArena(game, 1 / 60)
        recorder.advance()
      }
    }
    const replay = recorder.finish(game)
    expect(playReplay(replay).checksum).toBe(replay.checksum)
    expect(replayFromUrl(replayShareUrl(replay, 'https://example.org/arena'))?.checksum).toBe(
      replay.checksum,
    )
  })
})
