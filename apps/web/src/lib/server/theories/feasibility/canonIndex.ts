import { indexMeasurements, type Sample } from './evaluate'
import { measurements } from './measurements'

// Chapter passages that have no matching scene in the event catalogue.
// In particular, Benjamin's reasoning is not the burial event in ch. 413.
// Only record the stated clue, not an inferred identity or a review verdict.
const passages: Sample[] = [
  { chapter: 341, values: { beyondBanEnd: 'IsaacDeath' } },
  { chapter: 408, values: { contagionLevel: 100, newCarrierCanFoundGroup: true } },
  { chapter: 413, values: { benjaminSwapClue: 'rumblingAndPrecedents' } },
]
const eventsLedger: Readonly<Record<string, Sample>> = {
  ...measurements,
  'ch-368-momoze-is-assassinated': { chapter: 368, values: { momozeVitalState: 'dead' } },
  'ch-368-emperor-time-runs-out-on-kurapika': {
    chapter: 368,
    values: {
      // Rounded figures in the same scene, used for consistency only.
      emperorElapsedSecondsAtCollapse: 3 * 3600,
      lifeHoursLost: 450 * 24,
    },
  },
}
type Catalogue = {
  events: Parameters<typeof indexMeasurements>[0]
  chapters: readonly { number: number }[]
}
export function canonIndex(data: Catalogue, chapter: number) {
  const index = indexMeasurements(data.events, chapter, eventsLedger)
  for (const passage of passages) {
    if (passage.chapter > chapter || !data.chapters.some((c) => c.number === passage.chapter))
      continue
    for (const [key, value] of Object.entries(passage.values)) {
      const rows = index.get(key) ?? []
      rows.push({ eventId: 'chapter:' + passage.chapter, chapter: passage.chapter, value })
      index.set(key, rows)
    }
  }
  return index
}
