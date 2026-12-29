import { sharedEndpoints, sharedStep } from '$lib/components/ship/routeLink'
import { isIsolation } from '$lib/components/ship/routeStatus'
import { isolateRoom, planTrip, type RouteAtlas } from '$lib/shipRoutes'
import { shipAtlas } from './shipRoutes'
import { routeScene } from './worldPositions'
import type { TimelineEvent } from './mapPayload'
import type { TourDirections } from '$lib/tour/shipDirections'

type EventRow = Omit<TimelineEvent, 'sourceId'> & { sourceId?: string | null }

type TourView = {
  cap: number | null
  event: EventRow
  events: readonly EventRow[]
  locations: { slug: string; id: string }[]
}

// Resolve the walk on the server again. A pasted URL cannot supply a path,
// a label, a permission to enter a room or the reader's chapter limit.
export async function tourDirections(url: URL, view: TourView): Promise<TourDirections | null> {
  const params = url.searchParams
  if (!params.has('routeFrom') || params.get('eventId') !== view.event.id) return null
  const allowedEvents = new Set(view.events.flatMap((e) => (e.sourceId ? [e.sourceId] : [])))
  const original = tourAtlas(view)
  const endpoints = sharedEndpoints(params, original, allowedEvents)
  if (!endpoints) return null
  const scene = await readScene(view, params.get('moment'), allowedEvents)
  if (params.get('moment') !== (scene?.moment ?? null)) return null
  const atlas = applyRestrictions(original, scene)
  return tourPath(atlas, endpoints, { eventId: view.event.id, moment: scene?.moment ?? null })
}

function tourAtlas(view: TourView) {
  return shipAtlas(view.locations, view.cap ?? undefined, false)
}
function applyRestrictions(original: RouteAtlas, scene: Awaited<ReturnType<typeof routeScene>>) {
  return scene?.transits.some(isIsolation)
    ? isolateRoom(original, 'tier-1-royal-residential-sector-room-1013')
    : original
}

function readScene(view: TourView, moment: string | null, allowedEvents: Set<string>) {
  return routeScene({
    locations: view.locations,
    selected: { ...view.event, sourceId: view.event.sourceId ?? undefined },
    allowedEvents,
    maxChapter: view.cap ?? Math.max(...view.events.map((e) => e.chapter.number)),
    moment,
  })
}

function tourPath(
  atlas: RouteAtlas,
  endpoints: NonNullable<ReturnType<typeof sharedEndpoints>>,
  scene: Pick<TourDirections, 'eventId' | 'moment'>,
) {
  const trip = planTrip(atlas, { ...endpoints, stops: endpoints.stops ?? [] })
  if (!trip?.path.length) return null
  const chosen = endpoints.alternate && trip.second ? trip.second : trip
  return {
    path: chosen.path.map((id) => {
      const { space, deck, name, nameFr } = atlas.places[Number(id)]
      return { space: space!, deck, name, nameFr }
    }),
    stops: chosen.stops,
    step: sharedStep(atlas, chosen.path, endpoints),
    alternate: chosen === trip.second,
    start: endpoints.start,
    ...scene,
  }
}
