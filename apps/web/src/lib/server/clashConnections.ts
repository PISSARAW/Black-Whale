import { fighterDefinition } from '@black-whale/clash/roster'
import type { FighterId } from '@black-whale/clash/types'
import { characterPicks } from '$lib/cinema/social.server'
import { NEN_ARCHIVE_ENTRIES } from '$lib/nen/archive'
import { readDataFile } from './data-files'
import type { AbilityDetailRecord } from './ability-detail-safety'
import type { CatalogCharacterRecord } from './character-profile'
import { clashPath } from './clashIndex'

export async function clashConnections(id: FighterId, limit: number | null) {
  const slug = fighterDefinition(id).modelId
  const people = await readDataFile<CatalogCharacterRecord[]>('characters/characters.json')
  const person = people.find((p) => p.id === slug)
  if (!person || !clashPath(person, limit)) return null
  // Ownership is undated even for abilities with a known first use.
  const catalogue =
    limit === null ? await readDataFile<AbilityDetailRecord[]>('abilities/abilities.json') : []
  const abilities = catalogue
    .filter((a) => a.ownerId === slug)
    .map(({ id, name }) => ({ id, name }))
  const entry = NEN_ARCHIVE_ENTRIES.find((entry) => abilities.some((a) => a.id === entry.id))
  return {
    slug,
    abilities,
    entry: entry?.id,
    social: { items: characterPicks(slug, limit), limit },
  }
}
