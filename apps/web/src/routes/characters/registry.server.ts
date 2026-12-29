import type { Cookies } from '@sveltejs/kit'
import { archiveLimit } from '$lib/server/theories/connections'
import { characterAnswers } from '$lib/server/characterAnswers'
import { parsePathname, type Locale } from '$lib/i18n/config'
import { visibleLineage, type BeyondLineage } from '$lib/beyondLineage'
import {
  isVisibleAtSpoilerLimit,
  type AbilityRecord,
  type NenRecord,
} from '$lib/server/character-profile'
import { readDataFile, type CatalogCharacter } from '$lib/server/data-files'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { relations } from '$lib/server/warRelations'
import type { CatalogChapter } from '$lib/server/character-timeline'
import { registryDecks } from './locations'
import { connections } from './connections.server'

type Entry = CatalogCharacter & { nen?: NenRecord }
export type Card = CatalogCharacter & {
  nenType?: string
  tier?: number
  position?: string
  role?: string
  powers?: string[]
}
type Visibility = {
  spoilerLimit?: number
  restricted: boolean
  decks: ReturnType<typeof registryDecks>
  abilities: AbilityRecord[]
  locale: Locale
}

function localLineage(mark: BeyondLineage | undefined, view: Visibility) {
  const lineage = visibleLineage(mark, view.spoilerLimit)
  if (!lineage || view.locale !== 'fr') return lineage
  const evidence =
    lineage.status === 'confirmed'
      ? 'Beyond a marqué Furykov à sa naissance. Après la cérémonie de l’urne, Furykov découvre la marque et interroge Beyond sur la malédiction sacrificielle.'
      : 'Longhi demande à Kurapika de vérifier si Beyond est le père de l’un des quatorze princes.'
  return { ...lineage, evidence }
}

function directoryCard(p: Entry, view: Visibility): Card {
  const lineage = localLineage(p.beyondLineage, view)
  const place = view.decks.get(p.id)
  const base = {
    id: p.id,
    canonicalName: p.canonicalName,
    firstAppearanceChapterId: p.firstAppearanceChapterId,
    identityRevealedInChapterId: p.identityRevealedInChapterId,
    canonStatus: p.canonStatus,
    position: place?.location,
    tier: place?.tier,
    ...(lineage ? { beyondLineage: lineage } : {}),
  }
  // Withhold all undated prose and classifications before serialization.
  if (view.restricted) return base
  return {
    ...base,
    aliases: p.aliases,
    description: p.description,
    factionId: p.factionId,
    nenType: p.nen?.type,
    tier: base.tier ?? p.shipLocation?.tier,
    role: p.shipLocation?.role ?? undefined,
    powers: view.abilities
      .filter((a) => a.ownerId === p.id || a.userIds?.includes(p.id))
      .flatMap((a) => (a.name ? [a.name] : [])),
  }
}

export async function registry(cookies: Cookies, url: URL) {
  const [catalog, chapters, places, abilities] = await Promise.all([
    readDataFile<Entry[]>('characters/characters.json'),
    readDataFile<CatalogChapter[]>('chapters/chapters.json'),
    readDataFile<{ name: string; deck: number | null }[]>('locations/locations.json'),
    readDataFile<AbilityRecord[]>('abilities/abilities.json'),
  ])
  const { locale } = parsePathname(url.pathname)
  const spoilerLimit = archiveLimit(readSpoilerLimit(cookies), url)
  const latestChapter = Math.max(...chapters.map((c) => c.number))
  const restricted = spoilerLimit !== undefined && spoilerLimit < latestChapter
  const decks = registryDecks(chapters, places, spoilerLimit ?? Infinity)
  const characters = catalog
    .filter((p) => isVisibleAtSpoilerLimit(p, spoilerLimit))
    .map((p) => directoryCard(p, { spoilerLimit, restricted, decks, locale, abilities }))
  const visible = new Set(characters.map((p) => p.id))
  const dated = relations(locale).filter((r) => r.chapter <= (spoilerLimit ?? Infinity))
  return {
    characters,
    datedContacts: dated.filter((r) => visible.has(r.from) && visible.has(r.to)),
    spoilerLimit,
    restricted,
    answers: characterAnswers(locale, spoilerLimit),
    contacts: restricted ? [] : connections(locale, characters),
    alliances: restricted ? [] : dated,
  }
}
