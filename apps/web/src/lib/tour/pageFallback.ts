import { deckOf, type Ship } from './blueprint'
import { withTimeline } from '$lib/reading/timelineLinks'
import { interiorPoint } from '@black-whale/scene-kit/tour/geometry-features'
import type { TourNavigationState } from './pageNavigationState.svelte'

export function tourFallback({
  ship,
  navigation,
  eventId,
  url,
}: {
  ship: Ship
  navigation: TourNavigationState
  eventId: string | null
  url: URL
}) {
  const space = ship.spaces.get(navigation.jumpTo ?? '') ?? navigation.currentSpace
  const tierId = space?.tierId ?? navigation.tierId
  return {
    tierId,
    spaceId: space?.id ?? null,
    position: space ? interiorPoint(space.footprint) : null,
    mapHref: withTimeline(
      shipMapHref({
        ship,
        tierId,
        location: space?.locationId ?? parentLocation(ship, tierId),
        eventId,
      }),
      url,
    ),
  }
}

function parentLocation(ship: Ship, tierId: string) {
  const parentId = ship.plans.get(tierId)?.tier.parentSpaceId
  return parentId ? ship.spaces.get(parentId)?.locationId : null
}

function shipMapHref({
  ship,
  tierId,
  location,
  eventId,
}: {
  ship: Ship
  tierId: string
  location?: string | null
  eventId: string | null
}) {
  const query = new URLSearchParams()
  const deck = deckOf(ship, tierId)
  if (deck) query.set('tier', deck.id)
  if (deck && location) query.set('location', location)
  if (eventId) query.set('eventId', eventId)
  return query.size ? `/ship?${query}` : '/ship'
}
