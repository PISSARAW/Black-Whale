import { chronicle } from './chronicle.server'
import { occupancy } from './stays'
import { journeys } from './transits'
import { stateAt } from './changes'
import type { Guide } from '../journey/guide.server'
export function snapshots(places: Guide, cap: number, fr: boolean) {
  const events = chronicle(places, cap, fr)
  const stays = occupancy(events, cap)
  const labels = new Map(events.map((e) => [e.site, e.label]))
  labels.set('he-114', fr ? 'Port de Kakin' : 'Kakin harbour')
  labels.set('unknown', fr ? 'Inconnu' : 'Unknown')
  const legs = journeys
    .filter((l) => l.chapter <= cap)
    .map((l) => ({
      ...l,
      origin: labels.get(l.from) ?? l.from,
      destination: labels.get(l.to) ?? l.to,
    }))
  // Include the approach to a checkpoint even when the previous stop
  // has an earlier editorial chapter. Keep unrelated scenes separate.
  function stages(e: (typeof events)[number]) {
    const current = legs.filter((l) => l.chapter === e.chapter)
    const incoming = current.filter((l) => l.to === e.site)
    return current.filter(
      (l) =>
        l.to === e.site ||
        l.from === e.site ||
        incoming.some((next) => next.from === l.to && next.mode === l.mode),
    )
  }
  return events.map((e) => ({
    ...e,
    state: stateAt(e.site === 'he-098' ? 'he-088' : e.site, e.chapter, fr),
    stays: stays.get(e.site)?.filter((s) => s.end === e.chapter && s.actor) ?? [],
    legs: stages(e),
  }))
}
export type History = ReturnType<typeof snapshots>
