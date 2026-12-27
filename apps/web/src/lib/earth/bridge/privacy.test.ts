import { it, expect } from 'vitest'
import { earthDocuments, lookup } from './index.server'
import { headers, isAvailable } from './links'
import { bundle } from '../journey/bundle.server'
import { catalogue } from '../catalogue.server'
import { edit, readable } from './book'
it('discloses each bilingual title only after its gate', () => {
  const docs = earthDocuments(420)
  for (const cap of [
    0, 1, 6, 39, 71, 118, 119, 184, 185, 190, 318, 339, 343, 344, 346, 358, 359, 420,
  ]) {
    const fr = lookup(cap, true),
      en = lookup(cap, false)
    for (const d of docs) {
      const id = d.id.slice('place:earth:'.length)
      if (d.chapter === null || d.chapter > cap) continue
      expect(fr.get(id), id).toBe(d.titleFr)
      expect(en.get(id), id).toBe(d.titleEn)
    }
  }
  expect(docs.find((d) => d.id.endsWith('he-065'))?.onlyUncapped).toBe(true)
})
it('filters private lists and preserves the order after toggling stops', () => {
  const b = { recent: ['he-110'], favorites: ['he-120'], trail: ['he-023', 'he-047'] }
  expect(readable(b, lookup(71, true))).toEqual({ ...b, recent: [], favorites: [] })
  expect(edit(b, 'trail', 'he-023').trail).toEqual(['he-047'])
})
it('rejects unknown, hidden and forged scene links', () => {
  const b = bundle(catalogue(71, true), 71)
  const can = (q: string) => isAvailable(new URLSearchParams(q), lookup(71, true), b)
  expect(can('place=he-047')).toBe(true)
  for (const q of [
    'place=he-120',
    'lab=1',
    'place=__proto__',
    'scene=unseen',
    'eventId=unseen',
    'place=https://example.org',
  ])
    expect(can(q)).toBe(false)
  expect(headers(true)).toMatchObject({
    'cache-control': 'private, no-store',
    'referrer-policy': 'no-referrer',
    'x-robots-tag': 'noindex, follow',
  })
})
