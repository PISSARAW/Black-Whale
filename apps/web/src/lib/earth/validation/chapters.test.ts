import { it, expect } from 'vitest'
import { world } from './edition'
it('preserves place identity and geography across locales and reading limits', () => {
  let prior = new Set<string>()
  for (let cap = 0; cap <= 420; cap++) {
    const fr = world(cap, true).atlas,
      en = world(cap, false).atlas
    const ids = new Set(fr.pins.map((p) => p.id))
    const mismatches = fr.pins.filter((p, i) => {
      const other = en.pins[i]
      return (
        !other ||
        p.id !== other.id ||
        p.chapter !== other.chapter ||
        p.chapter > cap ||
        p.at[0] !== other.at[0] ||
        p.at[1] !== other.at[1]
      )
    })
    expect(mismatches, 'chapter ' + cap).toEqual([])
    expect(ids.size).toBe(fr.pins.length)
    expect(en.pins).toHaveLength(ids.size)
    expect(
      [...prior].filter((id) => !ids.has(id)),
      'removed at ' + cap,
    ).toEqual([])
    prior = ids
  }
}, 30000)
