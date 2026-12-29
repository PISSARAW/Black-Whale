import type { Locale, Messages } from '$lib/i18n'
import { gamePaths, type GameId } from '$lib/games/library'
import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'

const genres = {
  island: 'explore',
  arena: 'fight',
  infiltration: 'action',
  meteor: 'explore',
  free: 'explore',
  strategy: 'think',
  investigation: 'think',
  hunt: 'action',
  clash: 'fight',
  morena: 'think',
  reconstruction: 'explore',
} as const satisfies Record<GameId, string>

export const filters = {
  all: { fr: 'Tous', en: 'All' },
  fight: { fr: 'Combat', en: 'Fighting' },
  explore: { fr: 'Exploration', en: 'Exploration' },
  action: { fr: 'Action', en: 'Action' },
  think: { fr: 'Réflexion', en: 'Puzzle & strategy' },
}
export type Genre = keyof typeof filters
export type Game = {
  id: GameId
  href: string
  title: string
  tag: string
  description: string
  online: boolean
  genre: Genre
}

export function catalogue(
  modes: Messages['tour']['modes'],
  locale: Locale,
  limit: number | null,
): Game[] {
  const fr = locale === 'fr'
  const island = {
    title: 'Greed Island',
    tag: fr ? 'Aventure · Démo' : 'Adventure · French demo',
    description: fr
      ? 'Explore Antokiba et Masadora, participe aux concours et collectionne les cartes de sort.'
      : 'Explore Antokiba and Masadora, enter contests and collect spell cards. This demo is in French.',
  }
  return (Object.keys(genres) as GameId[])
    .filter((id) => id !== 'morena' || limit === null || limit >= MORENA_MODE_CHAPTER)
    .map((id) => {
      const copy = id === 'island' ? island : modes[id]
      return {
        id,
        href: gamePaths[id],
        ...copy,
        ...(id === 'clash' && {
          tag: fr ? 'Combat en temps réel' : 'Real-time fighting',
          description: fr
            ? 'Affronte l’IA ou défie un ami en local ou en ligne dans un duel de Nen.'
            : 'Master Nen and challenge your rivals in real-time duels, solo, locally or online.',
        }),
        genre: genres[id],
        online: id === 'clash' || id === 'arena',
      }
    })
}

export function collection(games: Game[], ids: GameId[]) {
  return ids.flatMap((id) => games.filter((game) => game.id === id))
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim()
}

export function matches(game: Game, query: string, genre: Genre) {
  if (genre !== 'all' && game.genre !== genre) return false
  const group = filters[game.genre]
  const terms = [
    game.title,
    game.tag,
    group.fr,
    group.en,
    game.online ? 'en ligne online pvp multijoueur multiplayer' : '',
  ]
  return normalize(terms.join(' ')).includes(normalize(query))
}

export const sections = {
  discover: { fr: 'Découvrir', en: 'Discover' },
  library: { fr: 'Bibliothèque', en: 'Library' },
  online: { fr: 'En ligne', en: 'Online' },
  community: { fr: 'Club', en: 'Club' },
  achievements: { fr: 'Succès', en: 'Achievements' },
}
export type Section = keyof typeof sections
export function sectionOf(view: string | null): Section {
  return view === 'community' || view === 'library' || view === 'online' || view === 'achievements'
    ? view
    : 'discover'
}
