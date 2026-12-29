import { library, storageKey, type Plan } from './atlas'

// Metadata and snapshots never leave the browser with the map document.
const key = storageKey + '.shelf'
export type Shelf = { last: number; entries: { favorite: boolean; versions: Plan[] }[] }
export function readShelf(count: number): Shelf {
  const fallback = { last: -1, entries: [] }
  try {
    const { last, entries } = JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
    if (!Array.isArray(entries) || entries.length !== count) return fallback
    return {
      last: Number.isInteger(last) ? last : -1,
      entries: entries.map((e) => ({
        favorite: e.favorite === true,
        versions: library(JSON.stringify(e.versions)).slice(0, 6),
      })),
    }
  } catch {
    return fallback
  }
}
export function align(shelf: Shelf, count: number) {
  return Array.from(
    { length: count },
    (_, i) => shelf.entries[i] ?? { favorite: false, versions: [] as Plan[] },
  )
}
export function remember(
  shelf: Shelf,
  plans: Plan[],
  { slot, automatic }: { slot: number; automatic: boolean },
) {
  const entries = align(shelf, Math.max(plans.length, slot + 1))
  const old = plans[slot],
    entry = entries[slot]
  if (
    old &&
    (!automatic || !entry.versions.length || Date.now() - (entry.versions[0].modified ?? 0) > 60000)
  ) {
    entries[slot] = { ...entry, versions: [old, ...entry.versions].slice(0, 6) }
  }
  return { last: slot, entries }
}
export function storeShelf(shelf: Shelf) {
  localStorage.setItem(key, JSON.stringify(shelf))
}
