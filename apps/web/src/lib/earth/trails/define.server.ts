import type { Entry, Kind, Trip } from './types'
export function point(site: number, from: number, kind: Kind = 'stop'): Entry {
  return { site, from, kind }
}
export function event(entry: Entry, id: string): Entry {
  return { ...entry, event: id }
}
export function guide(entry: Entry, en: string, fr: string): Entry {
  return { ...entry, note: [en, fr] }
}
export function trip(key: string, title: [string, string], entries: Entry[]): Trip {
  return { key, title, entries, category: 'person' }
}
export function group(key: string, title: [string, string], entries: Entry[]): Trip {
  return { ...trip(key, title, entries), category: 'group' }
}
export function arc(key: string, title: [string, string], entries: Entry[]): Trip {
  return { ...trip(key, title, entries), category: 'arc' }
}

export function earlier(
  entry: Entry,
  period: Omit<NonNullable<Entry['period']>, 'beforeJourney'> = {},
): Entry {
  return { ...entry, kind: 'memory', period: { ...period, beforeJourney: true } }
}
