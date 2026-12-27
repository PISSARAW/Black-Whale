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
  return events.map((e) => ({
    ...e,
    state: stateAt(e.site === 'he-098' ? 'he-088' : e.site, e.chapter, fr),
    stays: stays.get(e.site)?.filter((s) => s.end === e.chapter && s.actor) ?? [],
    legs: legs.filter((l) => l.chapter === e.chapter && (l.to === e.site || l.from === e.site)),
  }))
}
export type History = ReturnType<typeof snapshots>
