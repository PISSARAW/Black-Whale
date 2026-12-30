import { readDataFile } from '$lib/server/data-files'
import type { Pin } from './atlas'
import type { Story } from './narrative'
import type { Place } from './places'
import type { Track } from './investigation'

type Stop = {
  location: string
  fromChapterId: string
  outsideDoorOf?: string
  certainty?: 'LAST_KNOWN' | 'PROBABLE'
}
type Actor = { id: string; factionId?: string; mapTrajectory?: Stop[] }

function locate(stop: Stop, rooms: Map<string | undefined, Place>, cap: number) {
  const match = /^ch-(\d+)(?:\.(\d+))?$/.exec(stop.fromChapterId)
  const place = rooms.get(stop.location)
  if (!match || !place || stop.outsideDoorOf || Number(match[1]) > cap) return
  return { place, chapter: Number(match[1]), scene: Number(match[2] ?? 0) }
}

// Keep the original step index even for rooms outside the deck coordinate system.
// A missing observation must break the route between its neighbours.
export async function shipTracks(story: Story, places: Place[], fr: boolean): Promise<Track[]> {
  const actors = await readDataFile<Actor[]>('characters/characters.json')
  const rooms = new Map(places.map((p) => [p.space, p]))
  const cast = new Map(actors.map((a) => [a.id, a]))
  const groups = new Set(story.factions.map((g) => g.id))
  return story.characters.flatMap(({ id, name }) => {
    const actor = cast.get(id)
    if (!actor?.mapTrajectory?.length) return []
    const faction = actor.factionId && groups.has(actor.factionId) ? actor.factionId : undefined
    const pins = actor.mapTrajectory.flatMap<Pin>((stop, step) => {
      const at = locate(stop, rooms, story.cap)
      if (!at) return []
      const { place, chapter, scene } = at
      const { x, y, deck, space } = place
      return [
        {
          x,
          y,
          deck,
          space,
          character: id,
          faction,
          chapter: story.cap,
          storyChapter: chapter,
          source: 'Ship · ' + stop.fromChapterId,
          ship: { step, scene, certainty: stop.certainty ?? 'CONFIRMED' },
          status: stop.certainty ? 'deduction' : 'confirmed',
          label: (fr ? place.nameFr : place.name).slice(0, 60),
          note: '',
          icon: 'person',
          color: 1,
        },
      ]
    })
    return pins.length
      ? [{ id, name, faction, pins, missing: actor.mapTrajectory.length - pins.length }]
      : []
  })
}
