import type { Scene } from './navigation'
import type { Comparison, Person } from './tracks'
import { atStop } from './scenePresence'

type Route = Pick<Comparison, 'lanes' | 'encounters'> & { tracks: Person[] }

// Only the last place with evidence for this person belongs on their track.
function knownPlace(through: Scene[], person?: Person) {
  for (const scene of through.slice().reverse()) {
    const place = person ? atStop(scene.event, person.id) : scene.event.place
    if (place)
      return place === scene.event.place ? scene : { ...scene, event: { ...scene.event, place } }
  }
}

export function journeyStops(items: Scene[], route: Route | Comparison['lanes'], cursor: number) {
  const lanes = route instanceof Map ? route : route.lanes
  const tracks = route instanceof Map ? [] : route.tracks
  function meetings(scene: Scene) {
    if (!(route instanceof Map)) return route.encounters.get(scene.event.id) ?? []
    const group = lanes.get(scene.event.id) ?? []
    return group.length > 1 ? [group] : []
  }
  function forPerson(lane: number) {
    const includes = (scene: Scene) => lanes.get(scene.event.id)?.includes(lane) ?? false
    const through = items.slice(0, cursor + 1).filter(includes)
    const previous = items.slice(0, cursor).filter(includes).at(-1)
    const next = items.slice(cursor + 1).find(includes)
    const together = (s: Scene) => meetings(s).find((group) => group.includes(lane))
    const meeting = items.slice(cursor + 1).find(together)
    return {
      previous,
      next,
      latest: through.at(-1),
      place: knownPlace(through, tracks[lane]),
      number: through.length,
      meeting,
      companions: meeting ? together(meeting) : undefined,
    }
  }
  return forPerson
}
export type Stops = ReturnType<ReturnType<typeof journeyStops>>
