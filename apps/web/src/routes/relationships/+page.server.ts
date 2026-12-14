import { localizedLoad } from '$lib/server/localized-load'
import { isVisibleAtSpoilerLimit } from '$lib/server/character-profile'
import { readDataFile, type CatalogCharacter, type CatalogFaction } from '$lib/server/data-files'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

import { relations } from '$lib/server/warRelations'

export const load: PageServerLoad = localizedLoad(
  async ({ cookies }: Parameters<PageServerLoad>[0]) => {
    const [factions, allCharacters] = await Promise.all([
      readDataFile<CatalogFaction[]>('factions/factions.json'),
      readDataFile<CatalogCharacter[]>('characters/characters.json'),
    ])

    const spoilerLimit = readSpoilerLimit(cookies)
    const characters = allCharacters.filter((character) =>
      isVisibleAtSpoilerLimit(character, spoilerLimit),
    )

    // `!== undefined`, not truthiness: a cap of 0 means "nothing revealed yet"
    // and must filter everything, where a falsy 0 would disable the filter.
    return {
      factions,
      characters,
      relations:
        spoilerLimit !== undefined
          ? relations.filter((relation) => relation.chapter <= spoilerLimit)
          : relations,
      spoilerLimit,
    }
  },
)
