import {
  buildWorldTimeline,
  nenTransits,
  positionAt,
  type NenCatalogue,
} from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { synchronizedPositions } from './synchronizedPositions'
import type { PositionCatalogue, RouteRecord } from './worldObservations'

export type Person = RouteRecord & { aliases: string[]; sources: { chapterId: string }[] }

export const characters = await readDataFile<Person[]>('characters/characters.json')

export const events = await readDataFile<PositionCatalogue['events']>('events/events.json')

export const chapters = await readDataFile<PositionCatalogue['chapters']>('chapters/chapters.json')

export const abilities = await readDataFile<NenCatalogue['abilities']>('abilities/abilities.json')

export const locations = (await readDataFile<{ id: string }[]>('locations/locations.json')).map(
  ({ id }) => ({ id, slug: id }),
)

export const target = events.find((e) => e.chapter === 420 && e.sequence === 4)!

export function sync(limit: number) {
  const base = buildWorldTimeline(events, {
    targetEventId: limit < 420 ? events[0]!.id : target.id,
    revealedThroughChapter: limit,
  })
  return synchronizedPositions(
    { events, characters, chapters, transits: nenTransits({ abilities, chapters }, limit) },
    base,
  )
}

export const { timeline, index, deckNotes, deckEvent } = sync(420)

export const at = (id: string) => positionAt(timeline, index.get(id) ?? [])
