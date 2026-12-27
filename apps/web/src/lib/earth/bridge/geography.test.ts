import { registry } from './register.server'
import { it, expect } from 'vitest'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { names, earthDocuments } from './index.server'
import { pickPlace } from './selection'
import { plan } from '../urban/cache'
const atlas = catalogue(null, true),
  b = bundle(atlas, null)
it('resolves every main search place on a world, regional or expedition map', () => {
  const docs = earthDocuments(420),
    labels = names(atlas, b)
  expect(docs.length).toBe(labels.size)
  expect(new Set(docs.map((d) => d.href)).size).toBe(docs.length)
  for (const doc of docs) {
    const id = new URL(doc.href, 'https://example.org').searchParams.get('place')!
    const t = pickPlace(id, atlas, b)
    expect(t.reference || t.record || t.pin || t.region >= 0 || t.zone >= 0, id).toBeTruthy()
    expect(labels.get(id)).toBe(doc.titleFr)
  }
})
it('keeps projected and diagram coordinates within their own bounds', () => {
  for (const p of atlas.pins) for (const v of p.at) expect(v >= 0 && v <= 1, p.id).toBe(true)
  for (const a of b.places)
    for (const n of a.nodes)
      expect(
        [n.x, n.y].every((v) => v >= 0 && v <= 100),
        n.id,
      ).toBe(true)
})
it('evicts the oldest generated plan after three cities', () => {
  const first = plan('he-047')
  expect(plan('he-047')).toBe(first)
  for (const id of ['he-023', 'he-032', 'he-060']) plan(id)
  expect(plan('he-047')).not.toBe(first)
})

it('requires a reading decision for every new register row and checks all related links', () => {
  const all = names(atlas, b)
  expect(new Set(registry.map((r) => r.id)).size).toBe(registry.length)
  for (const row of registry) expect(all.has(row.id), row.id).toBe(true)
  for (const r of b.records ?? []) if (r.related) expect(all.has(r.related), r.id).toBe(true)
})
