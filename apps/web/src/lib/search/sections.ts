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
const normalizedPath = (href: string) => href.split(/[?#]/)[0].replace(/\/+$/, '')
const games = new Set([
  ...Object.values(TOUR_MODE_PATHS).map(normalizedPath),
  '/tour/modes',
  '/greed-island',
  '/clash',
  '/nen-simulator',
])
function gamePath(href: string) {
  const path = normalizedPath(href)
  const root = '/' + path.split('/')[1]
  return games.has(path) || (root !== '/tour' && games.has(root))
}

export function sectionOf(item: SearchResult): Section {
  if (item.kind !== 'page') return item.kind
  if (item.href.startsWith('/cinema')) return 'film'
  if (item.id.startsWith('chapter:')) return 'chapter'
  return gamePath(item.href) ? 'game' : 'page'
}
