import type { Blueprint, Vec2 } from './types'

// Functional reconstruction in the receiving deck's coordinate system.
// Never replace a documented landing or introduce a new connection.
const arrivals = new Map<string, Vec2>([
  ['tier-3-bulkhead-access/tier-2-bulkhead', [0, 69]],
  ['tier-3-aft-corridor/tier-4-forward-corridor', [-35, -80.5]],
  ['tier-4-recycling-sewage-facilities/tier-5-technical-recycling', [0, -61]],
])

export function withDeckLandings(plan: Blueprint): Blueprint {
  return {
    ...plan,
    links: plan.links.map((link) => {
      const atTo = arrivals.get(link.from + '/' + link.to)
      return atTo && !link.atTo ? { ...link, atTo } : link
    }),
  }
}
