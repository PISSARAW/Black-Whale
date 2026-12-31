import type { CatalogCharacter } from './data-files'
import { readDataFile } from './data-files'
import {
  isVisibleAtSpoilerLimit,
  type AbilityRecord,
  type CatalogCharacterRecord,
} from './character-profile'
import type { CatalogTimelineCharacter, CatalogChapter, LocationRecord } from './character-timeline'

type Person = CatalogCharacter & CatalogCharacterRecord & CatalogTimelineCharacter
type Place = LocationRecord & { deck: number | null }

/** The directory and individual records must agree on which identities can be named. */
export async function characterCatalogue(limit?: number) {
  const [people, chapters, locations, abilities] = await Promise.all([
    readDataFile<Person[]>('characters/characters.json'),
    readDataFile<CatalogChapter[]>('chapters/chapters.json'),
    readDataFile<Place[]>('locations/locations.json'),
    readDataFile<AbilityRecord[]>('abilities/abilities.json'),
  ])
  const characters = people.filter((person) => isVisibleAtSpoilerLimit(person, limit))
  return { characters, chapters, locations, abilities }
}
