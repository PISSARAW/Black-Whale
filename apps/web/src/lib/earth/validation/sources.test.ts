import { it, expect } from 'vitest'
import { edition, limits } from './edition'
import { terms } from '../survey/legend'
import { support } from '../survey/support'
import { records } from '../survey/records.server'
it.each(limits)('checks every published evidence frame and citation at %s', (cap) => {
  const { atlas, refs } = edition(cap)
  const visible = new Set(atlas.pins.map((p) => p.id))
  for (const [id, frames] of Object.entries(refs)) {
    expect(visible.has(id), id).toBe(true)
    expect(
      frames.every((f) => f.chapter > 0 && f.chapter <= (cap ?? 420)),
      id,
    ).toBe(true)
    if (cap !== null) expect(frames.some((f) => f.source)).toBe(false)
  }
  for (const p of atlas.pins) {
    const s = p.survey
    if (!s) continue
    expect(s.best).toBe(support(refs[p.id] ?? []).best)
    if (cap !== null) {
      expect(s.source).toBeUndefined()
      expect(s.links).toEqual([])
    } else {
      expect(s.source?.url, p.id).toBe(new URL(records.get(p.id)!.source).href)
      for (const key of [s.best, s.origin, s.precision, ...s.links.map((l) => l.relation)])
        expect(
          terms[key]?.every((t) => t.trim()),
          key,
        ).toBe(true)
    }
  }
})
