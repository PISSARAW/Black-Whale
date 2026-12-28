import { guide, point } from '../define.server'
import type { Entry, Trip } from '../types'

// The source chapter identifies a scene. The resolver can still hold its pin back.
export function scene(site: number, chapter: number, en: string, fr: string): Entry {
  return { ...guide(point(site, chapter), en, fr), sourceChapter: chapter }
}
function expand(key: string, e: Entry): Entry[] {
  const trio = ['gon', 'leorio', 'kurapika'].includes(key)
  if (trio && e.site === 22)
    return [
      e,
      scene(23, 5, 'A Kiriko guides the three to Zaban.', 'Un Kiriko conduit le trio à Zaban.'),
    ]
  return [e]
}
export function audited(trip: Trip): Trip {
  return { ...trip, entries: trip.entries.flatMap((e) => expand(trip.key, e)) }
}
