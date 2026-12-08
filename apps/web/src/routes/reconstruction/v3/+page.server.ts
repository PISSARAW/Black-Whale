import { localizedLoad } from '$lib/server/localized-load'
import { listCanonicalEvents } from '@black-whale/canon-engine'
import { prisma } from '$lib/server/db'
import { nenRuntime } from '$lib/server/nen'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { publicCharacterWhere } from '$lib/server/character-visibility'
import { locationSpoilerWhere } from '$lib/reconstruction/serverProjection'
import { loadAbilityVisibility } from '$lib/server/ability-visibility'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = localizedLoad(
  async ({ cookies }: Parameters<PageServerLoad>[0]) => {
    const spoilerLimit = readSpoilerLimit(cookies)
    const [events, locations, characters, abilityVisibility] = await Promise.all([
      listCanonicalEvents(prisma, spoilerLimit),
      prisma.location.findMany({
        where: locationSpoilerWhere(spoilerLimit),
        orderBy: { name: 'asc' },
        select: { id: true, name: true },
      }),
      publicCharacterWhere(spoilerLimit).then((where) =>
        prisma.character.findMany({
          where,
          orderBy: { canonicalName: 'asc' },
          select: {
            id: true,
            slug: true,
            canonicalName: true,
            originalBody: { select: { id: true } },
          },
        }),
      ),
      loadAbilityVisibility(),
    ])

    return {
      events: events.map((event) => ({
        id: event.id,
        title: event.title,
        chapter: event.chapter.number,
        sequence: event.sequence,
      })),
      locations,
      characters: characters.flatMap((character) =>
        character.originalBody
          ? [
              {
                id: character.id,
                canonicalName: character.canonicalName,
                bodyId: character.originalBody.id,
              },
            ]
          : [],
      ),
      abilities: nenRuntime
        .listRunnableAbilities()
        .filter(({ id }) => abilityVisibility.isVisible(id, spoilerLimit))
        .map(({ id, name, owner }) => ({
          id,
          name,
          ownerCharacterId:
            characters.find((character) => character.slug === owner || character.id === owner)
              ?.id ?? null,
        }))
        .sort((left, right) => left.name.localeCompare(right.name)),
      spoilerLimit: spoilerLimit ?? null,
    }
  },
)
