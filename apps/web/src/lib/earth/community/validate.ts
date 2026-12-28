import type { Atlas, XY } from '../types'
import { kinds, places, type Note } from './model'
function point(value: unknown): XY | undefined {
  if (value === undefined) return
  if (
    !Array.isArray(value) ||
    value.length !== 2 ||
    !value.every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
  )
    throw Error('Point')
  return [value[0], value[1]]
}
function citation(n: Note, a: Atlas) {
  if (n.chapter === undefined && n.kind !== 'correction') return
  if (
    !Number.isSafeInteger(n.chapter) ||
    n.chapter! < 1 ||
    n.chapter! > Math.min(420, a.limit ?? 420)
  )
    throw Error('Chapter')
  return n.chapter
}
export function validate(a: Atlas, value: unknown): Note {
  const n = value as Note
  if (!n || !places(a).has(n.place) || !kinds.includes(n.kind) || typeof n.text !== 'string')
    throw Error('Note')
  const text = n.text.trim()
  if (!text || text.length > 600 || /[\u202a-\u202e\u2066-\u2069]/u.test(text)) throw Error('Text')
  return { place: n.place, kind: n.kind, text, chapter: citation(n, a), point: point(n.point) }
}
