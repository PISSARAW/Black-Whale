import { readDataFile, type CatalogCharacter, type CatalogFaction } from '$lib/server/data-files'
import { isVisibleAtSpoilerLimit, readFirstAppearanceChapter } from '$lib/server/character-profile'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import type { CuratedEvent } from '$lib/server/eventSources'
import { pageTranslations } from '$lib/server/localized-load'
import { publicText } from '$lib/i18n/publicText'
import type { Locale } from '$lib/i18n/config'
import type { Story } from './narrative'

export async function storyCatalogue(
  filter: { limit: number | null; chapters: { last: number } | null },
  locale: Locale,
): Promise<Story> {
  const last = filter.chapters?.last ?? 0
  const cap = Math.min(filter.limit ?? last, last)
  if (!cap) return { characters: [], factions: [], events: [], cap, first: 0 }
  const [cast, groups, scenes, chapters] = await Promise.all([
    readDataFile<CatalogCharacter[]>('characters/characters.json'),
    readDataFile<CatalogFaction[]>('factions/factions.json'),
    readDataFile<CuratedEvent[]>('events/events.json'),
    readDataFile<{ number: number }[]>('chapters/chapters.json'),
  ])
  const first = Math.min(...chapters.map((c) => c.number))
  const characters = cast
    .filter((c) => isVisibleAtSpoilerLimit(c, cap))
    .map((c) => ({
      id: c.id,
      name: c.canonicalName,
      chapter: Math.max(
        readFirstAppearanceChapter(c) ?? 0,
        Number(c.identityRevealedInChapterId?.replace('ch-', '')) || 0,
      ),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale))
  const visible = scenes.filter((e) => e.chapter <= cap && readableEvent(e.id, cap))
  // The faction catalogue has no reveal dates. Use the same rule as Characters.
  const allowed = cap === last ? groups : []
  const dict = pageTranslations(
    [...visible.map((e) => e.title), ...allowed.map((g) => g.name)],
    locale,
  )
  const events = visible.map((e) => ({
    id: e.id,
    chapter: e.chapter,
    name: publicText(e.title, locale, dict),
  }))
  const factions = allowed.map((g) => ({ id: g.id, name: publicText(g.name, locale, dict) }))
  return { characters, factions, events, cap, first, fullAtlas: cap === last }
}
