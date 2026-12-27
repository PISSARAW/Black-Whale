import type { Moment } from './chronicle.server'
export type Stay = { site: string; actor: string; start: number; end: number; continuous: boolean }
// A continuous stay requires independent evidence for both ends.
const spans: Stay[] = [
  { site: 'he-044', actor: 'hisoka', start: 351, end: 356, continuous: true },
  { site: 'he-044', actor: 'chrollo-lucilfer', start: 351, end: 356, continuous: true },
  { site: 'he-060', actor: 'chrollo-lucilfer', start: 396, end: 397, continuous: false },
]
export function occupancy(events: Moment[], cap: number) {
  const sites = new Map<string, Stay[]>()
  for (const e of events) {
    if (e.site === 'unknown') continue
    const list = sites.get(e.site) ?? []
    list.push({
      site: e.site,
      actor: e.actor ?? '',
      start: e.chapter,
      end: e.chapter,
      continuous: false,
    })
    sites.set(e.site, list)
  }
  for (const s of spans) if (cap >= s.end) sites.get(s.site)?.push(s)
  return sites
}
