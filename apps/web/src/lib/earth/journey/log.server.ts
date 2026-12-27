import { visibleEvents } from '../history/events.server'
export function logbook(cap: number) {
  return visibleEvents(cap).flatMap(({ id, chapter, sequence, time: t }) =>
    t
      ? [
          {
            id,
            chapter,
            sequence,
            from: t.earliest,
            to: t.latest,
            basis: t.basis,
            community: t.source === 'community',
          },
        ]
      : [],
  )
}
export type Log = ReturnType<typeof logbook>
