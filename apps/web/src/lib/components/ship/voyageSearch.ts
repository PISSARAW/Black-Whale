import { approximate } from './wordMatch'
import { foldSearch } from '@black-whale/archive/search/text'

export type EntryKind = 'place' | 'character' | 'object' | 'event' | 'ability'
export interface ShipEntry {
  key: string
  kind: EntryKind
  label: string
  detail: string
  terms: string
  aliases?: string[]
  pin?: { deck: string; slug: string }
  open: () => void
}

export function findEntries(entries: ShipEntry[], query: string, kind?: EntryKind) {
  const text = foldSearch(query)
  const words = text.split(' ')
  const score = (entry: ShipEntry) => {
    const name = foldSearch(entry.label)
    if (name === text) return 0
    if (name.startsWith(text) || entry.aliases?.some((s) => foldSearch(s).startsWith(text)))
      return 1
    if (name.split(' ').includes(text)) return 2
    return name.includes(text) ? 3 : 4
  }
  const matches = entries.filter(
    (entry) => (!kind || entry.kind === kind) && words.every((word) => entry.terms.includes(word)),
  )
  if (!matches.length && words.some((word) => word.length >= 5)) {
    return entries.filter(
      (entry) => (!kind || entry.kind === kind) && approximate(words, entry.terms),
    )
  }
  return text ? matches.sort((a, b) => score(a) - score(b)) : matches
}

// Persist only keys. A previous search cannot supply a label or a location
// missing from the current chapter's filtered index.
export function readKeys(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('ship.' + key) || '[]')
    return Array.isArray(value) ? value.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function storeKeys(key: string, values: string[]) {
  try {
    localStorage.setItem('ship.' + key, JSON.stringify(values))
  } catch {
    /* The in-memory selection still works in private browsing. */
  }
}
