import { stages, type Stage } from './voyageStages'
export { stages } from './voyageStages'
import links from './positionScenes.json'
import type { CanonScene } from './co-presence'
import type {
  WorldTimeEvent,
  WorldTimeline,
  WorldMoment,
  PositionObservation,
} from '@black-whale/world-model'

interface Link {
  scene: string
  location?: string
  only?: string[]
  hint?: boolean
  endpoint?: boolean
}
const reviewed: Record<string, Link[]> = links

export function linkedScenes(event: WorldTimeEvent, scenes: CanonScene[]) {
  return (reviewed[event.id] ?? []).flatMap((link) => {
    const matches = scenes.filter((s) => s.eventId === link.scene || s.event === link.scene)
    if (matches.length !== 1) return []
    const scene = matches[0]!
    return [
      {
        ...scene,
        charactersInvolved: scene.charactersInvolved?.filter(
          (id) => !link.only || link.only.includes(id),
        ),
        locationId: link.location ?? scene.locationId,
        certainty: link.hint ? 'PROBABLE' : scene.certainty,
        movement: link.endpoint ? undefined : scene.movement,
        source: scene.eventId ?? 'scene-' + event.chapter + '-' + scenes.indexOf(scene),
      },
    ]
  })
}

export function visiblePlace(place: string | null, limit: number) {
  return place === 'tier-2-heilly-secret-hideout' && limit < 400 ? null : place
}

export function withStages(timeline: WorldTimeline, index: Map<string, PositionObservation[]>) {
  const details = new Map<string, Stage>()
  const moments = timeline.moments.flatMap((moment) => {
    const before: WorldMoment[] = []
    const after: WorldMoment[] = []
    if (!moment.time) return [moment]
    for (const [i, step] of (stages[moment.eventId] ?? []).entries()) {
      const eventId = moment.eventId + '#' + i
      details.set(eventId, step)
      const group = step.after ? after : before
      group.push({
        eventId,
        chapter: moment.chapter,
        time: { basis: 'bracketed', earliest: step.after ? moment.time.earliest : 0, latest: null },
      })
      for (const person of step.people) {
        const list = index.get(person) ?? []
        const locationId = visiblePlace(step.place, timeline.revealedThroughChapter)
        list.push({
          eventId,
          locationId,
          kind: locationId ? 'sighting' : 'break',
          sourceId: step.source,
          revealedAtChapter: moment.chapter,
        })
        index.set(person, list)
      }
    }
    return [...before, moment, ...after]
  })
  return { ...timeline, moments, details }
}
