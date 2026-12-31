import { describe, expect, it } from 'vitest'
import { SurfaceWalker } from '../tour/SurfaceWalker'
import type { TierPlan } from '../tour/blueprint'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { buildArena, huntShip, HUNT_TERRAINS } from './arena'
import { buildNavGraph } from './navmesh'
import { distance, roomAnchor, walkableRoute } from './walkable'

function followsRoute(plan: TierPlan, from: Vec2, path: Vec2[]): boolean {
  const walker = new SurfaceWalker()
  walker.reset(plan, from)
  let at = from
  for (const point of path) {
    for (let frame = 0; frame < 1000 && distance(at, point) > 0.013; frame++) {
      const ratio = Math.min(1, 0.035 / distance(at, point))
      const to: Vec2 = [at[0] + (point[0] - at[0]) * ratio, at[1] + (point[1] - at[1]) * ratio]
      at = walker.move(plan, { from: at, to, extras: [], ghost: false })
    }
    if (distance(at, point) > 0.013) return false
  }
  return true
}

describe('walkable hunt terrain', () => {
  const ship = huntShip()

  it.each(HUNT_TERRAINS)(
    'connects every pair of attested rooms in $id through scene collision',
    ({ id }) => {
      const arena = buildArena(id)
      const plan = ship.plans.get(arena.tierId)!
      const { centers } = buildNavGraph(arena)
      for (const [source, preferred] of centers) {
        const from = roomAnchor(arena, source, preferred)
        for (const [targetRoom, to] of centers) {
          if (source === targetRoom) continue
          const path = walkableRoute(arena, { from, to, targetRoom, barriers: [] })
          expect(path && followsRoute(plan, from, path), source + ' → ' + targetRoom).toBe(true)
        }
      }
    },
  )
})
