import type { FieldProp } from '../cards/effects/state'
import type { Point } from '@black-whale/island-kit/geography'
import { streetWalker } from '../streetWalk'
import { distance } from '../terrain'
import { townResident } from '../townResidents'

export function townResidentMotion() {
  const walkers = new Map<number, ReturnType<typeof streetWalker>>()

  return {
    step(prop: FieldProp, position: Point, elapsed: number) {
      const resident = townResident(prop.id)
      if (!resident || (resident.phase === undefined && distance(position, prop.point) > 46)) return
      let walker = walkers.get(prop.key)
      if (!walker) {
        walker = streetWalker(resident.route, resident.look, {
          phase: resident.phase,
          validate: resident.phase === undefined,
        })
        walkers.set(prop.key, walker)
      }
      return walker(position, elapsed)
    },
    clear: () => walkers.clear(),
  }
}
