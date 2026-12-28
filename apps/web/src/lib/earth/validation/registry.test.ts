import { it, expect } from 'vitest'
import { records } from '../survey/records.server'
import { edition } from './edition'
it.each([true, false])(
  'reconciles all registered places independently of synthetic sectors, French %s',
  (fr) => {
    const { atlas } = edition(null, fr)
    const indexed = atlas.pins.filter((p) => p.survey)
    expect(indexed).toHaveLength(records.size)
    expect(new Set(indexed.map((p) => p.id))).toEqual(new Set(records.keys()))
    expect(atlas.pins.filter((p) => !p.survey).every((p) => p.id.startsWith('sector-'))).toBe(true)
    expect(
      indexed.every((p) => p.label.trim() && p.survey?.precision === records.get(p.id)?.precision),
    ).toBe(true)
  },
)
