import { routeBetween, type Passage } from './routes.js'
import type { WorldTimeline } from './temporal.js'

export interface TravelWindow {
  leastSeconds: number
  mostSeconds: number | null
}

function upperSeconds(hours: number | null) {
  return hours === null ? null : Math.ceil(hours * 3600)
}

/** Use narrative order, including flashbacks, never the gap between chapter numbers. */
export function travelWindows(timeline: WorldTimeline): Map<string, TravelWindow> {
  const windows = new Map<string, TravelWindow>()
  const end = timeline.target.time
  if (!end) return windows
  for (const moment of timeline.moments) {
    if (moment.eventId === timeline.target.eventId) break
    const start = moment.time
    if (!start) continue
    if (moment.chapter > timeline.revealedThroughChapter) continue
    const least = start.latest === null ? 0 : Math.max(0, end.earliest - start.latest)
    const most = end.latest === null ? null : end.latest - start.earliest
    if (most !== null && most < least) continue
    windows.set(moment.eventId, {
      leastSeconds: Math.floor(least * 3600),
      mostSeconds: upperSeconds(most),
    })
  }
  return windows
}

/** The ship plan is partial. A missing route can never prove a character's absence. */
export function inspectJourney(
  passages: readonly Passage[],
  endpoints: { from: string; to: string },
  window?: TravelWindow,
) {
  const { from, to } = endpoints
  // Restrict necessity to the drawn network. Never publish EXCLUDED from it.
  const drawn = routeBetween(passages, { from, to, complete: true })
  if (!drawn.path.length) return { ...drawn, status: 'UNKNOWN' as const }
  if (!window) return drawn
  const timed = routeBetween(passages, { from, to, availableSeconds: window.leastSeconds })
  if (timed.status === 'FEASIBLE') return { ...timed, required: drawn.required }
  const candidate = routeBetween(passages, {
    from,
    to,
    availableSeconds: window.mostSeconds ?? undefined,
  })
  return {
    ...candidate,
    required: candidate.path.length ? drawn.required : [],
    status: 'UNKNOWN' as const,
  }
}
