import { allowedSpaces } from '$lib/reconstruction/film/chart'
import type { PageData } from './$types'
import { Player } from '$lib/reconstruction/film/player.svelte'
import type { TimelineItem } from '$lib/reconstruction/film/model'

export function identitiesFor(data: PageData) {
  const ids = new Map(data.sceneCharacters.map((person) => [person.bodyId, person.characterId]))
  for (const row of data.presences)
    if (row.body?.character) ids.set(row.entityId, row.body.character.id)
  return ids
}

export function createPlayer(
  data: PageData,
  entries: TimelineItem[],
  options: { index: number; query: URLSearchParams },
) {
  const identities = identitiesFor(data)
  return new Player(entries, {
    ...options,
    scope: String(data.spoilerLimit ?? 'all'),
    allow: {
      spaces: allowedSpaces(data.locations, data.spoilerLimit !== undefined),
      actors: new Set([...identities.keys(), ...data.presences.map((row) => row.entityId)]),
      observers: new Set(identities.values()),
      events: new Set(entries.map((row) => row.event.id)),
    },
  })
}
