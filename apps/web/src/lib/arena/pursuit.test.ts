import { applyArenaMatchRules } from './match'
import { PRE_CLASH_REPLAY_MATCH } from './replay/types'
import { distance } from './sceneGeometry'
import { it, expect, describe } from 'vitest'
import { initialCombatState, combatReducer } from '../combat/reducer'
import { arenaPhysics, buildCombatTerrain, VIP_CASINO_ID } from './terrain'
import { CASINO_CHASE, roomAt, route, onTerrain } from './pursuitMap'
import { advanceArena } from './ai'
import { arenaRushStep } from './rush'
import { ArenaRecorder } from './replay/recorder'
import { replayShareUrl, replayFromUrl } from './replay/share'
import { playReplay } from './replay/player'
import { ringOut } from '../combat/exchange'
import { pursue } from './pursuit'
import { lineOfSightClear } from '../combat/resolve'
import type { CombatState } from '../combat/types'

const terrain = buildCombatTerrain(CASINO_CHASE)
const map = terrain.pursuit!
const setup = {
  terrain: arenaPhysics(terrain),
  playerAt: terrain.spawns[0],
  opponentAt: terrain.spawns[1],
}
const port = 'tier-1-c-port-corridor',
  aft = 'tier-1-c-aft-passage',
  central = 'tier-1-queens-void'
function start() {
  return initialCombatState(setup)
}
function run(state: CombatState, destination: string) {
  return combatReducer(state, { type: 'PURSUE', side: 'player', destination })
}
describe('casino pursuit', () => {
  it('opens the actual connected deck without expanding the classic duel', () => {
    expect(map.rooms).toHaveLength(7)
    const classic = arenaPhysics(buildCombatTerrain(VIP_CASINO_ID))
    expect(onTerrain(classic, [-39.4, 6])).toBe(false)
    expect(onTerrain(setup.terrain, [-39.4, 6])).toBe(true)
    expect(onTerrain(setup.terrain, [0, 20])).toBe(false)
    expect(lineOfSightClear(terrain.walls, setup.playerAt, setup.opponentAt)).toBe(true)
    expect(arenaRushStep(start(), 1 / 60)).not.toBeNull()
  })
  it('keeps every threshold walkable in both directions', () => {
    for (const d of map.passages) {
      expect(roomAt(map, d.entry)).toBe(d.from)
      expect(roomAt(map, d.exit)).toBe(d.to)
      expect(route(setup.terrain, d.entry, d.exit), d.from + ' to ' + d.to).toEqual([d.exit])
    }
  })
  it('routes from the casino to every room including the emergency stair lobby', () => {
    for (const door of map.passages)
      expect(route(setup.terrain, setup.playerAt, door.exit).length, door.to).toBeGreaterThan(0)
    const goal = 'tier-1-vip-casino-emergency-room'
    let game = run(start(), goal)
    game.opponent.position = [52, 32]
    for (let i = 0; i < 1100 && game.pursuit?.run.length; i++) game = advanceArena(game, 1 / 60)
    expect(roomAt(map, game.player.position)).toBe(goal)
  })
  it('refuses remote destinations, stops on request and keeps commands out of classic Arena', () => {
    const s = start()
    expect(run(s, aft)).toBe(s)
    const active = advanceArena(run(s, port), 1 / 60)
    expect(active.player.movement[0]).toBeGreaterThan(0)
    expect(
      combatReducer(active, { type: 'PURSUE', side: 'player', destination: null }).player.movement,
    ).toEqual([0, 0])
    const normal = initialCombatState()
    expect(run(normal, port)).toBe(normal)
  })
  it('travels through three connected rooms with a pursuing rival and replays the same chase', () => {
    let game = start()
    game.player.score = 2
    const rec = new ArenaRecorder({
      setup,
      initialState: game,
      match: PRE_CLASH_REPLAY_MATCH,
      doctrine: 'counter',
      difficulty: 'fighter',
    })
    for (const destination of [port, central, aft]) {
      game = run(game, destination)
      rec.record({ type: 'PURSUE', side: 'player', destination })
      expect(game.pursuit?.destination, destination).toBe(destination)
      for (let tick = 0; tick < 1300 && game.pursuit?.run.length; tick++) {
        game = advanceArena(game, 1 / 60)
        rec.advance()
      }
      expect(game.outcome).toBe('playing')
      expect(
        roomAt(map, game.player.position),
        JSON.stringify([game.player.position, game.opponent.position, game.pursuit]),
      ).toBe(destination)
    }
    expect(game.pursuit?.visited).toEqual([VIP_CASINO_ID, port, central, aft])
    expect(game.player.score).toBe(2)
    expect(roomAt(map, game.opponent.position)).toBe(central)
    for (let i = 0; i < 240 && distance(game.player.position, game.opponent.position) > 2.1; i++) {
      game = advanceArena(game, 1 / 60)
      rec.advance()
    }
    const finalHit = { type: 'STRIKE', side: 'player', zone: 'head' } as const
    rec.record(finalHit)
    game = applyArenaMatchRules(combatReducer(game, finalHit), PRE_CLASH_REPLAY_MATCH, {
      STRIKE: 1,
    })
    expect(game.outcome).toBe('won')
    expect(roomAt(map, game.player.position)).toBe(aft)
    const replay = rec.finish(game)
    expect(playReplay(replay).checksum).toBe(replay.checksum)
    expect(replayFromUrl(replayShareUrl(replay, 'https://example.org/arena'))?.checksum).toBe(
      replay.checksum,
    )
  })
  it('cannot track silent movement through a wall or award an exit through a void', () => {
    const game = start()
    game.player.position = [-39.4, 12]
    game.player.mode = 'zetsu'
    expect(pursue(game).pursuit?.trail).toEqual([])
    game.player.position = [0, 12]
    expect(ringOut(game).outcome).toBe('lost')
  })
})
