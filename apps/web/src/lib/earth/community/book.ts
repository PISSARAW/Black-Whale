import type { Atlas } from '../types'
import { edition, type Note } from './model'
import { validate } from './validate'
export const changed = 'hunter-earth-notes'
export function merge(a: Atlas, items: unknown): Note[] {
  if (!Array.isArray(items) || items.length > 200) throw Error('List')
  const unique = new Map<string, Note>()
  for (const item of items) {
    const note = validate(a, item)
    unique.set(JSON.stringify(note), note)
  }
  if (unique.size > 100) throw Error('Full')
  return [...unique.values()]
}
export function read(a: Atlas) {
  const raw = localStorage.getItem(edition(a))
  return { raw, notes: merge(a, JSON.parse(raw ?? '[]')) }
}
export function write(a: Atlas, prior: ReturnType<typeof read>, next: Note[]) {
  const key = edition(a)
  if (localStorage.getItem(key) !== prior.raw) throw Error('Stale')
  localStorage.setItem(key, JSON.stringify(merge(a, next)))
  window.dispatchEvent(new Event(changed))
}
