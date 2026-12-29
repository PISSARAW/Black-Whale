import type { RouteAtlas } from '$lib/shipRoutes'
import type { Journey } from './shipSession.svelte'

export const routeKeys = [
  'routeFrom',
  'routeTo',
  'routeVia',
  'routeStep',
  'routeStart',
  'routeStop',
  'routeVisit',
]

export function routeLink(
  base: URL,
  journey: Journey,
  options: {
    alternate: boolean
    start: string
    eventId?: string | null
    moment?: string | null
  },
) {
  const url = new URL(base.pathname, base.origin)
  const params = url.searchParams
  if (options.eventId) params.set('eventId', options.eventId)
  if (options.moment) params.set('moment', options.moment)
  params.set('tier', journey.path[journey.step].deck)
  appendRoute(params, journey, options)
  return url.href
}

export function appendRoute(
  params: URLSearchParams,
  journey: { path: { space?: string }[]; step: number; stops?: number[] },
  options: { alternate: boolean; start: string },
) {
  for (const i of journey.stops ?? []) params.append('routeStop', journey.path[i].space!)
  params.set('routeFrom', journey.path[0].space!)
  params.set('routeTo', journey.path.at(-1)!.space!)
  if (options.alternate) params.set('routeVia', 'alternate')
  if (journey.step) params.set('routeStep', journey.path[journey.step].space!)
  if (options.start) params.set('routeStart', options.start)
  const visit = journey.path
    .slice(0, journey.step)
    .filter((p) => p.space === journey.path[journey.step].space).length
  if (visit) params.set('routeVisit', String(visit))
}

// A link never supplies a name, coordinates, a path or a reading limit.
// Resolve identifiers against the recipient's filtered plan and scene.
export function sharedEndpoints(
  params: URLSearchParams | null,
  atlas: RouteAtlas,
  starts: Set<string>,
) {
  if (!params) return null
  const index = (space: string | null) =>
    atlas.places.findIndex((p) => !p.transit && p.space === space)
  const from = index(params.get('routeFrom')),
    to = index(params.get('routeTo'))
  const stops = params.getAll('routeStop').map(index)
  const ids = [from, ...stops, to]
  if (stops.length > maxStops || ids.includes(-1) || new Set(ids).size !== ids.length) return null
  const visit = Number(params.get('routeVisit'))
  const start = params.get('routeStart') ?? ''
  return {
    ...(stops.length && { stops: stops.map(String) }),
    ...(Number.isSafeInteger(visit) && visit > 0 && { visit }),
    from: String(from),
    to: String(to),
    start: starts.has(start) ? start : '',
    alternate: params.get('routeVia') === 'alternate',
    step: params.get('routeStep'),
  }
}

export const maxStops = 5
export function sharedStep(
  atlas: RouteAtlas,
  path: string[],
  request?: string | null | { step: string | null; visit?: number },
) {
  const space = typeof request === 'object' ? request?.step : request
  const visit = typeof request === 'object' ? (request?.visit ?? 0) : 0
  const matches = path.flatMap((id, i) => (atlas.places[Number(id)].space === space ? [i] : []))
  return matches[visit] ?? 0
}

export function mergeRoute(params: URLSearchParams, query: string) {
  for (const key of routeKeys) params.delete(key)
  for (const [key, value] of new URLSearchParams(query)) params.append(key, value)
}
