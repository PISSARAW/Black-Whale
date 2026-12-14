import { TOUR_MODE_PATHS } from '$lib/tour/modePaths'
import type { SearchResult } from './types'

export const sections = {
  all: ['All', 'Tout'],
  character: ['Characters', 'Personnages'],
  ability: ['Nen', 'Nen'],
  event: ['Events', 'Événements'],
  chapter: ['Chapters', 'Chapitres'],
  place: ['Places', 'Lieux'],
  faction: ['Factions', 'Factions'],
  film: ['Cinema', 'Cinéma'],
  game: ['Games', 'Jeux'],
  page: ['Tools', 'Outils'],
} as const
export type Section = keyof typeof sections
export const tabs = Object.keys(sections) as Section[]
const games = new Set<string>([
  ...Object.values(TOUR_MODE_PATHS),
  '/arena/pvp',
  '/hunt/editor',
  '/tour/modes',
])

export function sectionOf(item: SearchResult): Section {
  if (item.kind !== 'page') return item.kind
  if (item.href.startsWith('/cinema')) return 'film'
  if (item.id.startsWith('chapter:')) return 'chapter'
  return item.href.startsWith('/fighting/') || games.has(item.href) ? 'game' : 'page'
}
