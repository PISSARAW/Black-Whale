import { expect, it } from 'vitest'
import { records, parseRegistry } from './records.server'
import { containers } from './relations.server'
import { origin, citation } from './origin.server'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { evidence } from '../evidence.server'
import { annotate } from './project.server'
import { terms } from './legend'
import { distinct, support } from './support'
import raw from '../../../../../../data/geography/places.tsv?raw'
function view(cap: number | null) {
  const a = catalogue(cap, true),
    b = bundle(a, cap),
    w = explorable(a, b)
  return annotate(w, cap, evidence(w, b, cap))
}
it('validates keys, targets and containment', () => {
  expect(records.size).toBe(185)
  expect(() => parseRegistry(raw.trim() + '\n' + raw.split('\n')[1])).toThrow()
  expect(() => parseRegistry(raw.replace('inside\the-008', 'inside\the-999'))).toThrow()
  for (const id of records.keys()) containers(id, records)
  const row = records.get('he-082')!
  expect(() => containers(row.id, new Map([[row.id, { ...row, target: row.id }]]))).toThrow()
})
it('keeps unofficial origins separate and strips untrusted protocols', () => {
  const rows = Array.from(records.values())
  for (const row of rows) expect(terms[origin(row)]).toHaveLength(2)
  expect(citation({ ...rows[0]!, source: 'javascript:void(0)' }, null)).toBeUndefined()
  expect(citation(rows[0]!, 420)).toBeUndefined()
})
it('exposes the registry only for real places and suppresses invented coordinates', () => {
  const pins = view(null).pins.filter((p) => p.survey)
  expect(pins).toHaveLength(185)
  expect(pins.find((p) => p.id === 'he-082')?.survey?.links[0]?.id).toBe('he-008')
  for (const p of pins)
    if (p.survey?.precision === 'unknown') expect(p.survey.human).toBeUndefined()
})
it.each([1, 39, 188, 344, 420])('hides external references and undated links at %i', (cap) => {
  const pins = view(cap).pins
  expect(pins.some((p) => p.survey)).toBe(true)
  for (const p of pins) {
    expect(p.survey?.source).toBeUndefined()
    expect(p.survey?.links.length ?? 0).toBe(0)
  }
})
it('distinguishes indexed chapters from repeated frames', () => {
  const f = { kind: 'map', chapter: 39 }
  expect(distinct([f, f])).toEqual([f])
  expect(support([f, f, { kind: 'context', chapter: 2 }])).toEqual({
    chapters: [2, 39],
    best: 'map',
  })
})
