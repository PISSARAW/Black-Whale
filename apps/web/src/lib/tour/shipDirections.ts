import { appendRoute, routeKeys } from '$lib/components/ship/routeLink'
export interface TourDirections {
  path: { space: string; deck: string; name: string; nameFr: string }[]
  stops: number[]
  step: number
  eventId: string
  moment: string | null
  alternate: boolean
  start: string
}

// Returning to a corridor on the far side of a stop must not rewind to
// its first occurrence. An excursion off the path keeps the last step.
export function progress(route: TourDirections, step: number, space?: string) {
  if (!space || route.path[step]?.space === space) return step
  const limit = route.stops.find((i) => i > step) ?? route.path.length - 1
  const next = route.path.findIndex((p, i) => i > step && i <= limit && p.space === space)
  return next < 0 ? step : next
}

export function resumeHref(route: TourDirections, step: number) {
  const params = new URLSearchParams({ eventId: route.eventId, tier: route.path[step].deck })
  if (route.moment) params.set('moment', route.moment)
  appendRoute(params, { ...route, step }, route)
  return '/ship?' + params
}

// Keep the walk's mode and scene parameters. A position and heading from
// the previous room are no longer meaningful after a crossing.
export function walkUrl(base: URL, route: TourDirections, step: number) {
  const next = new URL(base)
  const params = next.searchParams
  for (const key of [...routeKeys, 'at', 'heading', 'pitch']) params.delete(key)
  params.set('space', route.path[step].space)
  appendRoute(params, { ...route, step }, route)
  return next
}
