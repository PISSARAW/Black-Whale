import type { RouteAtlas } from '$lib/shipRoutes'
import type { Journey } from './shipSession.svelte'

export const routeKeys = ['routeFrom', 'routeTo', 'routeVia', 'routeStep', 'routeStart']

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
  params.set('routeFrom', journey.path[0].space!)
  params.set('routeTo', journey.path.at(-1)!.space!)
  if (options.alternate) params.set('routeVia', 'alternate')
  if (journey.step) params.set('routeStep', journey.path[journey.step].space!)
  if (options.start) params.set('routeStart', options.start)
  return url.href
}

// A link never supplies a name, coordinates, a path or a reading limit.
// Resolve identifiers against the recipient's filtered plan and scene.
export function sharedEndpoints(
  params: URLSearchParams | null,
  atlas: RouteAtlas,
  starts: Set<string>,
) {
  if (!params) return null
  const index = (name: string) =>
    atlas.places.findIndex((p) => !p.transit && p.space === params.get(name))
  const from = index('routeFrom'),
    to = index('routeTo')
  if (from < 0 || to < 0 || from === to) return null
  const start = params.get('routeStart') ?? ''
  return {
    from: String(from),
    to: String(to),
    start: starts.has(start) ? start : '',
    alternate: params.get('routeVia') === 'alternate',
    step: params.get('routeStep'),
  }
}

export function sharedStep(atlas: RouteAtlas, path: string[], space?: string | null) {
  return Math.max(
    0,
    path.findIndex((id) => atlas.places[Number(id)].space === space),
  )
}
