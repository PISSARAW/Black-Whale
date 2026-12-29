import type { GameId, Library } from './library'
import type { Game } from './catalog'

export interface Player {
  avatar?: GameId
  sharing?: boolean
  tagline?: string
  code: string
  alias: string
  xp: number
  online: boolean
  playing: GameId | null
}
export interface Contact extends Player {
  state: 'friend' | 'sent' | 'received' | 'blocked'
  unread: number
}
export interface Room {
  id: string
  name: string
  owner: string
  members: string[]
}
export interface Post {
  id: string
  author: string
  alias: string
  sent: string
  body: string
  invite: GameId | null
}
export interface Review {
  id: string
  alias: string
  code: string
  rating: number
  body: string
  chapter: number
  updated: string
}
export interface Reviews {
  items: Review[]
  own: Review | null
  count: number
  average: number | null
}
export interface Account {
  id: string
  alias: string
}
export interface Ranking {
  code: string
  alias: string
  xp: number
}
export interface Dashboard {
  circle: (import('./badges').Stamp & { code: string })[]
  me: Player & { seconds: number; presence: boolean; listed: boolean; joined: string }
  friends: Contact[]
  rooms: Room[]
  invitations: Post[]
  activity: { game: GameId; seconds: number; xp: number }[]
  week: {
    start: string
    end: string
    targets: GameId[]
    done: GameId[]
    participants: number
    completed: number
  }
  trophies: number
  backup: { updated: string; revision: number } | null
}
export interface Boards {
  season: string
  monthly: Ranking[]
  global: Ranking[]
  ratings: Partial<Record<GameId, { average: number; count: number }>>
}
export type Command = { action: string; [key: string]: unknown }
export type Thread = { peer: string } | { room: string }

const rotation: GameId[][] = [
  ['clash', 'infiltration', 'free'],
  ['island', 'arena', 'strategy'],
  ['investigation', 'hunt', 'meteor'],
  ['reconstruction', 'clash', 'island'],
]

export function weekAt(now: Date) {
  const monday = new Date(now)
  monday.setUTCDate(now.getUTCDate() - ((now.getUTCDay() + 6) % 7))
  monday.setUTCHours(0, 0, 0, 0)
  const week = Math.floor(monday.getTime() / 604800000)
  return {
    start: monday.toISOString().slice(0, 10),
    end: new Date(monday.getTime() + 604800000).toISOString().slice(0, 10),
    targets: rotation[week % rotation.length],
  }
}
export function eventProgress(rows: { game: string; seconds: number }[], targets: GameId[]) {
  return targets.filter(
    (game) => rows.filter((r) => r.game === game).reduce((sum, r) => sum + r.seconds, 0) >= 60,
  )
}
export const level = (xp: number) => 1 + Math.floor(xp / 250)
export const dayPoints = (seconds: number) => Math.min(5, Math.floor(seconds / 60)) * 10

export function suggestions(games: Game[], library: Library, ratings: Boards['ratings']) {
  const interests = [...library.favorites, ...library.favorites, ...library.recent.slice(0, 5)]
  const genres = interests.map((id) => games.find((g) => g.id === id)?.genre)
  const score = (g: Game) =>
    genres.filter((v) => v === g.genre).length * 3 + (ratings[g.id]?.average ?? 0)
  if (!genres.some(Boolean)) return []
  return games
    .filter((g) => !interests.includes(g.id))
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3)
}
