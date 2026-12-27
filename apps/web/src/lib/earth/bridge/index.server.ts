import { references } from './register.server'
import { catalogue } from '../catalogue.server'
import { local } from '../journey/guide.server'
import { expeditions } from '../journey/expeditions.server'
import type { Atlas } from '../types'
import type { Bundle } from '../journey/bundle.server'

export function names(a: Atlas, b: Pick<Bundle, 'places' | 'sectors' | 'records'>) {
  const map = new Map<string, string>()
  for (const area of b.places) for (const n of area.nodes) map.set(n.id, n.label)
  for (const sector of b.sectors) map.set('sector-' + sector.id, sector.name)
  for (const p of a.pins) map.set(p.id, p.label)
  for (const e of a.directory ?? []) map.set(e.id, e.name)
  for (const r of b.records ?? []) map.set(r.id, r.label)
  return map
}
export function lookup(cap: number | null, fr: boolean) {
  if (cap !== null && !Number.isSafeInteger(cap)) return new Map<string, string>()
  const a = catalogue(cap, fr)
  return names(a, {
    places: local(a, cap ?? Infinity),
    sectors: expeditions(a),
    records: references(cap ?? Infinity, fr),
  })
}
// Resolve the first safe chapter for this exact title in both languages.
// Keep the snapshot cache private to one catalogue build.
export function earthDocuments(latest: number) {
  const en = lookup(null, false),
    fr = lookup(null, true)
  const cache = new Map<number, Map<string, string>[]>()
  function visible(id: string, n: number) {
    if (!cache.has(n)) cache.set(n, [lookup(n, false), lookup(n, true)])
    const [a, b] = cache.get(n)!
    return a!.get(id) === en.get(id) && b!.get(id) === fr.get(id)
  }
  function first(id: string) {
    if (!visible(id, latest)) return null
    let low = 1,
      high = latest
    while (low < high) {
      const mid = Math.floor((low + high) / 2)
      if (visible(id, mid)) high = mid
      else low = mid + 1
    }
    return low
  }
  return Array.from(en, ([id, title]) => {
    const chapter = first(id)
    return {
      id: 'place:earth:' + id,
      kind: 'place' as const,
      href: '/earth?place=' + encodeURIComponent(id),
      title,
      titleEn: title,
      titleFr: fr.get(id)!,
      chapter,
      onlyUncapped: chapter === null,
      category: 'none' as const,
      dated: true,
      excerpt: 'Hunter Earth · World atlas',
      excerptFr: 'Hunter Earth · Atlas mondial',
      text: 'Hunter Earth atlas ' + title + ' ' + fr.get(id),
    }
  })
}
