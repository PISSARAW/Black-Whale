import type { Entry, Step, Trail, Trip } from './types'
import type { Atlas } from '../types'
import type { Bundle } from '../journey/bundle.server'
import { code } from '../journey/region'
export type Edition = { atlas: Atlas; journey: Bundle; cap: number | null }
export function resolve(trips: Trip[], { atlas, journey, cap }: Edition): Trail[] {
  if (cap !== null && (!Number.isSafeInteger(cap) || cap < 1)) return []
  const pins = new Map(atlas.pins.map((p) => [p.id, p]))
  const events = new Map(journey.history?.filter((r) => r.event).map((e) => [e.id, e.chapter]))
  const locale = atlas.fr ? 1 : 0
  const limit = cap ?? Infinity
  function stop(e: Entry): Step[] {
    const pin = pins.get(code(e.site))
    if (!pin || !Number.isSafeInteger(e.from) || e.from < 1) return []
    const scene = e.event ? events.get(e.event) : 0
    if (scene === undefined) return []
    const ch = Math.max(pin.chapter, e.from, scene, e.sourceChapter ?? 0)
    if (!Number.isSafeInteger(ch) || ch > limit) return []
    return [
      {
        period: e.period,
        sourceChapter: e.sourceChapter,
        clue: e.clue,
        visit: e.visit,
        id: pin.id,
        label: pin.label,
        ch,
        kind: e.kind,
        note: e.note?.[locale],
        event: e.event,
      },
    ]
  }
  return trips.flatMap((t) => {
    const stops = t.entries.flatMap(stop)
    return stops.length >= 2
      ? [{ key: t.key, name: t.title[locale], category: t.category, stops }]
      : []
  })
}
