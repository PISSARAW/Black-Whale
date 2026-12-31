import { provideShipWalk } from './shipWalk.svelte'
import { getContext, setContext } from 'svelte'
import { deckOf, type Ship } from './blueprint'
import type { TourNavigationState } from './pageNavigationState.svelte'
import { writePosition, readPosition } from './mapPosition'
import { blocksTheFloor, pointInPolygon, structureFootprint } from './geometry'
import type { Space } from '@black-whale/scene-kit/tour/types'

const key = Symbol('walk-position')
export function provideMapReturn(ship: Ship, navigation: TourNavigationState) {
  const guide = provideShipWalk(navigation)
  setContext(key, (eventId: string) => {
    if (guide.href && guide.route?.eventId === eventId) return guide.href
    const params = new URLSearchParams({ eventId })
    const space = navigation.currentSpace
    const deck = deckOf(ship, navigation.tierId)
    if (deck) params.set('tier', deck.id)
    if (deck && space?.locationId) {
      params.set('location', space.locationId)
      writePosition(params, {
        space: space.id,
        at: navigation.position,
        heading: navigation.heading,
        pitch: navigation.lookPitch,
      })
    }
    return '/ship?' + params
  })
}
export function mapReturn() {
  return getContext<((eventId: string) => string) | undefined>(key)
}

export function arrivalFromMap(url: URL, space: Space | null, ship: Ship) {
  const request = readPosition(url, space)
  if (!request || !space) return null
  const plan = ship.plans.get(space.tierId)
  if (!plan) return null
  const blocked = plan.structures.some(
    (s) =>
      s.spaceId === space.id &&
      s.kind !== 'platform' &&
      blocksTheFloor(s) &&
      pointInPolygon(request.at, structureFootprint(s)),
  )
  return blocked ? null : request
}
