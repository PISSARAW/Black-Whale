import { routeOnDeck } from '../map/journey'
import { accessUncertain } from '$lib/shipRouting'
import type { Journey, Point } from './shipSession.svelte'

function metres(points: Point[]) {
  return points
    .slice(1)
    .reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y) * 0.35, 0)
}

// Match the visible line, including entrances and landings. Never join
// coordinate systems across decks or measure a projected interior pin.
export function routeMetrics(journey: Journey) {
  const { path } = journey
  let distance = 0,
    measured = 0
  for (const deck of new Set(path.map((p) => p.deck))) {
    for (const { i, vertices } of routeOnDeck(journey, deck).segments) {
      if (path[i - 1].shape?.level !== deck || path[i].shape?.level !== deck) continue
      distance += metres(vertices)
      measured++
    }
  }
  const changes = path.slice(1).filter((p, i) => p.deck !== path[i].deck).length
  const access = path.slice(1, -1).filter(accessUncertain)
  return {
    metres: distance > 0 ? Math.max(1, Math.round(distance)) : null,
    partial: measured < path.length - 1,
    changes,
    access,
    inferred: journey.reconstructed?.filter(Boolean).length ?? 0,
    count: path.length - 1,
  }
}

export function via(journey: Journey, other: Journey | null) {
  const common = new Set(other?.path)
  return journey.path.slice(1, -1).find((p) => !common.has(p)) ?? journey.path[1]
}
