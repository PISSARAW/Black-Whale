import type { Expedition } from './island'
import { distance, type Point } from './terrain'
import { worldSites } from '@black-whale/island-kit/worldPassages'

export function nearbyExpeditionSite(position: Point) {
  let closest: string | undefined
  let range = 2.45
  for (const [id, point] of worldSites) {
    if (id === '85') continue
    const gap = distance(position, point)
    if (gap >= range) continue
    closest = id
    range = gap
  }
  return closest
}

export function hasExpeditionProgress(expedition: Expedition, departure: Point) {
  const { book, found, position } = expedition
  return (
    found.length > 0 ||
    book.serial > 0 ||
    book.outside ||
    position.x !== departure.x ||
    position.y !== departure.y
  )
}
