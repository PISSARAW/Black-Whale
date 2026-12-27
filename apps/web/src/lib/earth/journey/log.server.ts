import events from '../../../../../../data/events/events.json'
import {
  bracket,
  curatedChronology,
  hasVoyageTime,
  type DeclaredTime,
} from '../../../../../../packages/domain/src/voyage-clock'
export function logbook(cap: number) {
  if (!(cap >= 359)) return []
  // Filter before computing both bounds so later captions cannot date earlier scenes.
  const ordered = curatedChronology(events.filter((e) => e.chapter <= cap && hasVoyageTime(e)))
  const times = bracket(
    ordered.map((e) => ({ onVoyage: true, occurredAt: e.occurredAt as DeclaredTime | undefined })),
  )
  return ordered.map((e, i) => {
    const t = times[i]!
    return {
      id: e.id,
      chapter: e.chapter,
      sequence: e.sequence,
      from: t.earliest,
      to: t.latest,
      basis: t.basis,
      community: t.source === 'community',
    }
  })
}
export type Log = ReturnType<typeof logbook>
