import { it, expect } from 'vitest'
import { edition, limits } from './edition'
import { locations } from '../practice/map'
import { position } from '../export/sheet'
import { register } from '../export/register'
it.each(limits)('never teaches or publishes navigation anchors as coordinates at %s', (cap) => {
  const { atlas } = edition(cap)
  const unknown = atlas.pins.filter((p) => p.survey?.precision === 'unknown')
  const quiz = new Set(locations(atlas).flatMap((q) => q.choices.map((c) => c.id)))
  const rows = new Map(register(atlas, { scope: 'world' }).map((r) => [r.id, r]))
  for (const p of unknown) {
    expect(position(p)).toBeUndefined()
    expect(p.survey?.human).toBeUndefined()
    expect(quiz.has(p.id)).toBe(false)
    expect(rows.get(p.id)).toMatchObject({ x: null, y: null })
  }
})
