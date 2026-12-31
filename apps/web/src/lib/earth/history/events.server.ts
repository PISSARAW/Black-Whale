import raw from '../../../../../../data/events/events.json'
import { buildWorldTimeline, type WorldTimeEvent } from '@black-whale/world-model'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
export const lastChapter = Math.max(...raw.map((e) => e.chapter))
export function visibleEvents(cap: number) {
  const chapter = cap === Infinity ? lastChapter : cap
  if (!Number.isSafeInteger(chapter) || chapter < 1) return []
  const events = raw.filter((e) => e.chapter <= chapter && readableEvent(e.id, chapter))
  if (!events.length) return []
  const index = new Map(events.map((e) => [e.id, e]))
  const timeline = buildWorldTimeline(events as WorldTimeEvent[], {
    targetEventId: events[0]!.id,
    revealedThroughChapter: chapter,
  })
  return timeline.moments.map(({ eventId, time }) => {
    const e = index.get(eventId)!
    return { id: eventId, chapter: e.chapter, sequence: e.sequence, title: e.title, time }
  })
}
