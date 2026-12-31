import { describe, expect, it } from 'vitest'
import { pointInPolygon } from '../tour/geometry'
import { SPRINT_SPEED, WALK_SPEED } from '../tour/navigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { buildArena } from './arena'
import { huntContractById } from './contracts/registry'
import {
  ROYAL_AURA_RESERVE,
  TUBEPPA_DINING,
  TUBEPPA_EXIT,
  TUBEPPA_SALON,
  TUBEPPA_VESTIBULE,
} from './hunter/royalTactics'
import { buildNavGraph, farthestRooms } from './navmesh'
import { advanceContract, readObjectives } from './session'
import { huntReducer, initialHuntState, type HuntState } from './state'
import { updateHunter } from './hunter/patrol'
import { diversionConfirmed } from './royalCrossing'
import { initialHatsu } from './hatsu'
import { presentHatsu } from './hatsuPresentation'
import { distance, walkableRoute } from './walkable'

const arena = buildArena('tubeppa')
const graph = buildNavGraph(arena)
const contract = huntContractById('royal-apartments')!
const stage = 1
const dt = 1 / 30
const world = { arena, graph, dt, durationSeconds: contract.durationSeconds }
const center = (room: string) => graph.centers.get(room)!
const opening = farthestRooms(arena, graph)
const routes = new Map<string, Vec2[]>()

function start(seed: number, room = opening.from.id): HuntState {
  return huntReducer(
    initialHuntState({
      playerAt: { position: center(room), spaceId: room },
      hunterAt: { position: center(TUBEPPA_EXIT), spaceId: TUBEPPA_EXIT },
      targetSpaceId: TUBEPPA_EXIT,
      terrain: 'tubeppa',
      hunterProfile: (['methodical', 'cautious', 'aggressive'] as const)[seed % 3],
      seed,
    }),
    { type: 'ZETSU' },
  )
}

function tick(state: HuntState) {
  return advanceContract(state, { contract, stage, world })
}

function wait(state: HuntState, seconds: number, ready = (_state: HuntState) => false) {
  let game = huntReducer(state, { type: 'WALKED', player: { atRest: true } })
  for (let frame = 0; frame < seconds / dt && game.outcome === 'playing'; frame++) {
    game = tick(game)
    if (ready(game)) break
  }
  return game
}

function routeFrom(state: HuntState, room: string) {
  const from = state.player.position
  const to = center(room)
  const key = from.join(',') + '/' + room
  const points =
    routes.get(key) ?? walkableRoute(arena, { from, to, targetRoom: room, barriers: [] })!
  routes.set(key, points)
  return points
}

function move(state: HuntState, room: string, speed = WALK_SPEED) {
  let game = state
  for (const point of routeFrom(state, room)) {
    while (game.outcome === 'playing' && distance(game.player.position, point) > 1e-8) {
      const [x, z] = game.player.position
      const ratio = Math.min(1, (speed * dt) / distance(game.player.position, point))
      const position: Vec2 = [x + (point[0] - x) * ratio, z + (point[1] - z) * ratio]
      const spaceId =
        arena.spaces.find(({ footprint }) => pointInPolygon(position, footprint))?.id ??
        game.player.spaceId
      game = tick(
        huntReducer(game, {
          type: 'WALKED',
          player: { position, spaceId, atRest: false, running: speed === SPRINT_SPEED },
        }),
      )
    }
  }
  return game
}

function quietCrossing(seed: number) {
  const arrived = move(wait(start(seed), seed / 5), TUBEPPA_SALON)
  const opening = wait(arrived, 45, ({ feedback }) => feedback.footsteps?.receding === true)
  return move(opening, TUBEPPA_EXIT)
}

function preparedCrossing(seed: number) {
  // Stage at the vestibule and create a real noise, then use the other door.
  const entrance = move(wait(start(seed), seed / 5), TUBEPPA_VESTIBULE)
  const ready = wait(entrance, dt)
  return move(huntReducer(ready, { type: 'DIVERT' }), TUBEPPA_EXIT)
}

describe('Tubeppa’s royal patrol', () => {
  it('guards the exit until the player reaches the back of the kitchen with a clear way out', () => {
    const together = tick(start(0, TUBEPPA_EXIT))
    expect(together.outcome).toBe('playing')
    expect(
      readObjectives(contract, { id: 'tubeppa', stage }, together).objectives[2].complete,
    ).toBe(false)
    expect(tick({ ...together, hunter: { ...together.hunter, held: 5 } }).outcome).toBe('reached')
  })

  it('puts a floor under the hunter’s exploration aura during a long wait', () => {
    const after = wait(start(0), 180)
    expect(after.hunter.pool.available).toBeGreaterThanOrEqual(ROYAL_AURA_RESERVE)
    expect(after.outcome).toBe('playing')
    expect(
      after.log.filter((event) => event.actor === 'hunter' && event.kind === 'enteredRoom'),
    ).toContainEqual(expect.objectContaining({ where: TUBEPPA_DINING }))
  })

  it('abandons a repeating clue and responds to independent evidence', () => {
    const percept = {
      kind: 'sound' as const,
      at: center(TUBEPPA_VESTIBULE),
      spaceId: TUBEPPA_VESTIBULE,
      sharp: true,
      trailId: 'original-noise',
    }
    const search = { ...world, royalPatrol: true as const, percept }
    let hunter = start(0).hunter
    hunter = updateHunter(hunter, search).hunter
    expect(hunter.mode).toBe('search')
    for (let frame = 0; frame < 12 / dt; frame++) hunter = updateHunter(hunter, search).hunter
    expect(hunter.mode).not.toBe('search')
    expect(hunter.pool.available).toBeGreaterThanOrEqual(75)

    const repeat = updateHunter(hunter, search).hunter
    expect(repeat.mode).not.toBe('search')
    const newCue = updateHunter(repeat, {
      ...search,
      percept: { ...percept, trailId: 'independent-noise' },
    })
    expect(newCue.hunter.mode).toBe('search')
  })

  it('buys a crossing with a real Bungee Gum placement', () => {
    const arrival = huntReducer(start(0, TUBEPPA_DINING), {
      type: 'WALKED',
      player: { position: [6, -5.95] },
    })
    const waiting = wait(arrival, 0.1)
    const ten = huntReducer(waiting, { type: 'ZETSU' })
    const prepared = huntReducer(huntReducer(ten, { type: 'LAY' }), { type: 'ZETSU' })
    const sprung = wait(prepared, 15, ({ hunter }) => hunter.held > 0)

    expect(sprung.hunter.held).toBeGreaterThan(5)
    expect(sprung.auraSpent?.player).toBe(25)
    expect(move(sprung, TUBEPPA_EXIT).outcome).toBe('reached')
  })

  it('gives Parallel Future the next move and keeps Dowsing on residual evidence', () => {
    const waiting = wait(start(0), 0.5)
    const sight = huntReducer(
      { ...waiting, hatsu: initialHatsu('parallel-future') },
      { type: 'HATSU' },
    )
    expect(sight.hatsu.forecastSpaceId).toBe(TUBEPPA_DINING)
    expect(sight.hatsu.forecastAt).toBeGreaterThan(sight.clock)

    const dowsing = huntReducer(
      { ...waiting, hatsu: initialHatsu('dowsing-chain') },
      { type: 'ZETSU' },
    )
    const afterFootstep = wait(dowsing, 12, ({ traces }) =>
      traces.some(({ actor }) => actor === 'hunter'),
    )
    const clue = huntReducer(afterFootstep, { type: 'HATSU' })
    expect(clue.hatsu.probableBearing).not.toBeNull()
    expect(presentHatsu(clue).world.dowsing).toBeNull()
  })

  it('keeps quiet and prepared paths viable across 12 start timings and three profiles', () => {
    const plays = Array.from({ length: 12 }, (_, seed) => {
      const quiet = quietCrossing(seed)
      const diversion = preparedCrossing(seed)
      const sprint = move(wait(start(seed), seed / 5), TUBEPPA_EXIT, SPRINT_SPEED)
      const camp = wait(start(seed), 36 + seed / 5)
      return { quiet, diversion, sprint, camp }
    })
    expect(plays.filter(({ quiet }) => quiet.outcome === 'reached').length).toBeGreaterThanOrEqual(
      9,
    )
    expect(plays.every(({ quiet }) => (quiet.auraSpent?.player ?? 0) === 0)).toBe(true)
    expect(plays.every(({ diversion }) => diversion.outcome === 'reached')).toBe(true)
    expect(
      plays.filter(({ diversion }) => diversionConfirmed(diversion)).length,
    ).toBeGreaterThanOrEqual(9)
    expect(plays.filter(({ sprint }) => sprint.outcome === 'reached').length).toBeLessThan(6)
    expect(plays.every(({ camp }) => camp.hunter.pool.available >= ROYAL_AURA_RESERVE)).toBe(true)
  }, 30_000)
})
