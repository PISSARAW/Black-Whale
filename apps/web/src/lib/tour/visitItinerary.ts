import type { Ship } from './blueprint'
import { MANGA_VIEWS } from './mangaViews'

export function visitItinerary(ship: Ship, limit: number | null) {
  const seen = new Set<string>()
  return MANGA_VIEWS.filter((v) => v.chapter <= (limit ?? Infinity) && ship.spaces.has(v.spaceId))
    .sort((a, b) => a.chapter - b.chapter)
    .filter((v) => {
      if (seen.has(v.spaceId)) return false
      seen.add(v.spaceId)
      return true
    })
}
export function adjacentStop(index: number, direction: number, count: number) {
  const from = index < 0 && direction < 0 ? 0 : index
  return (from + direction + count) % count
}
