import type { Scene } from './navigation'
import type { Comparison } from './tracks'

// Only consider the scenes in the selected order and spoiler window. A gap is
// not evidence that a character stayed in the last room where they were seen.
export function journeyStops(items: Scene[], lanes: Comparison['lanes'], cursor: number) {
  function forPerson(lane: number) {
    const includes = (scene: Scene) => lanes.get(scene.event.id)?.includes(lane) ?? false
    const through = items.slice(0, cursor + 1).filter(includes)
    const previous = items.slice(0, cursor).filter(includes).at(-1)
    const next = items.slice(cursor + 1).find(includes)
    const together = (s: Scene) => includes(s) && lanes.get(s.event.id)!.length > 1
    const meeting = items.slice(cursor + 1).find(together)
    return {
      previous,
      next,
      latest: through.at(-1),
      place: through.filter((s) => s.event.place).at(-1),
      number: through.length,
      meeting,
    }
  }
  return forPerson
}
export type Stops = ReturnType<ReturnType<typeof journeyStops>>
