import { aspect, type Point } from '@black-whale/island-kit/geography'
import type { FieldProp } from '../../cards/effects/state'
import { exchangeSite } from '../../cards/locations'
import { streetWalker } from '../../streetWalk'
import type { IslandActorPose } from '../islandActors'

type Clear = (from: Point, to: Point) => boolean

function toIsland(point: Point) {
  return { x: point.x, y: point.y * aspect }
}

function toSector(point: Point) {
  return { x: point.x, y: point.y / aspect }
}

export function exchangeTraffic(entry: string, clear: Clear) {
  const walkers = new Map<number, ReturnType<typeof streetWalker>>()
  const still = new Map<number, IslandActorPose>()
  const localClear = (point: Point) => {
    const here = toSector(point)
    return (
      clear(here, { x: here.x + 0.08, y: here.y }) && clear(here, { x: here.x, y: here.y - 0.08 })
    )
  }
  return (props: FieldProp[], focus: Point, elapsed: number) => {
    if (entry !== exchangeSite) return { props, poses: still }
    const poses = new Map<number, IslandActorPose>()
    const updated = props.map((prop) => {
      if (!prop.actor) return prop
      let step = walkers.get(prop.key)
      if (!step) {
        const { x, y } = prop.point
        const side = Math.sign(x)
        const route = [
          prop.point,
          { x: x + side * 0.35, y: y - 1.15 },
          { x: x + side * 0.28, y: y - 2.7 },
          { x: x - side * 0.2, y: y - 3.5 },
        ]
        step = streetWalker(route.map(toIsland), Math.abs(prop.key), {
          rival: true,
          stand: localClear,
        })
        walkers.set(prop.key, step)
      }
      const { point, pose } = step(toIsland(focus), elapsed)
      poses.set(prop.key, { ...pose, kind: 'rival' })
      return { ...prop, point: toSector(point) }
    })
    for (const key of walkers.keys()) if (!poses.has(key)) walkers.delete(key)
    return { props: updated, poses }
  }
}
