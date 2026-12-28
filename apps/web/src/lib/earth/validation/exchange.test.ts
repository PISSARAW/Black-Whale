import { it, expect } from 'vitest'
import { edition } from './edition'
import { merge } from '../community/book'
import { pack, unpack, maxBytes } from '../community/exchange'
import type { Note } from '../community/model'
const a = edition(190).atlas
const correction: Note = {
  place: a.pins[0]!.id,
  kind: 'correction',
  text: 'Ch. 39',
  chapter: 39,
  point: [0, 1],
}
it('transfers proposals between languages without private text or duplicate notes', () => {
  const privateNote: Note = { ...correction, kind: 'annotation', text: 'private' }
  const payload = pack(a, [correction, privateNote])
  expect(payload).not.toContain('private')
  const b = edition(190, false).atlas
  expect(merge(b, [correction, ...unpack(b, payload)])).toEqual([correction])
  for (const cap of [39, 191, 359, null])
    expect(() => unpack(edition(cap).atlas, payload)).toThrow()
})
it('rejects oversize imports and a merge that exceeds capacity', () => {
  const full = Array.from({ length: 100 }, (_, i) => ({ ...correction, text: String(i) }))
  expect(unpack(a, pack(a, full))).toHaveLength(100)
  expect(() => merge(a, [...full, correction])).toThrow('Full')
  expect(() => unpack(a, 'a'.repeat(maxBytes + 1))).toThrow('Size')
})
