import {
  bracket,
  curatedChronology,
  hasVoyageTime,
  type CuratedOrder,
  type DeclaredTime,
  type VoyageTime,
} from '@black-whale/domain'
import type { WorldContext } from './contracts.js'

/** Raw catalogue event. Never use a bound computed over the entire story as an anchor. */
export interface WorldTimeEvent extends CuratedOrder {
  id: string
  isFlashback?: boolean
  occurredAt?: DeclaredTime
  /** Set when a clock reading depends on evidence published after the scene. */
  timeRevealedAtChapter?: number
}

export interface WorldMoment {
  eventId: string
  chapter: number
  time: VoyageTime | undefined
}

export interface WorldTimeline {
  revealedThroughChapter: number
  target: WorldMoment
  moments: readonly WorldMoment[]
}

function assertChapter(chapter: number) {
  if (!Number.isSafeInteger(chapter) || chapter < 1) throw new RangeError('Invalid chapter')
}

/** Namespace caches per catalogue revision. Within a revision, both axes matter. */
export function worldCacheKey(context: WorldContext): string {
  assertChapter(context.revealedThroughChapter)
  return JSON.stringify([context.targetEventId, context.revealedThroughChapter])
}

function visibleAnchor(event: WorldTimeEvent, limit: number) {
  const revealed = event.timeRevealedAtChapter ?? event.chapter
  assertChapter(revealed)
  return {
    onVoyage: hasVoyageTime(event),
    occurredAt: revealed <= limit ? event.occurredAt : undefined,
  }
}

/**
 * Filter before ordering and bracketing: even a hidden flashback could tighten
 * an earlier bound. Return only the allowed projection, never raw event rows.
 */
export function buildWorldTimeline(
  events: readonly WorldTimeEvent[],
  context: WorldContext,
): WorldTimeline {
  const limit = context.revealedThroughChapter
  assertChapter(limit)
  const visible = events.filter((event) => event.chapter <= limit)
  const ordered = curatedChronology(visible)
  if (
    ordered.length !== visible.length ||
    new Set(visible.map((e) => e.id)).size !== visible.length
  )
    throw new RangeError('Ambiguous timeline event')
  const times = bracket(ordered.map((event) => visibleAnchor(event, limit)))
  const moments = ordered.map(({ id, chapter }, index) => {
    const time = times[index]
    if (time && time.latest !== null && time.earliest > time.latest)
      throw new RangeError('Inconsistent voyage bounds')
    return { eventId: id, chapter, time }
  })
  const target = moments.find((moment) => moment.eventId === context.targetEventId)
  if (!target) throw new RangeError('Target unavailable')
  return { target, moments, revealedThroughChapter: limit }
}
