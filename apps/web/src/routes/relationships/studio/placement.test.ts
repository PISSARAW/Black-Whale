import { it, expect } from 'vitest'
import { evidence, validDocument, piece } from './document'
import { place } from './placement'

it('lays out evidence in reading order and keeps room for supporting notes', () => {
  const center = { x: 0, y: 0 }
  const nodes = Array.from({ length: 5 }, (_, i) => ({
    name: 'Name ' + i,
    id: 'p:' + i,
    kind: 'person' as const,
    chapter: 390,
    via: 'Observed',
  }))
  const items = evidence(nodes, center, 3)
  expect(validDocument({ name: 'Board', chapter: 400, items })).toBe(true)
  expect(items[5].h).toBeGreaterThan(0)
  expect(items[7].w).toBeLessThan(0)
  expect(items[8].text).toContain('Observed')
  const note = place(piece('note', center), items, { x: -485, y: -195, w: 970, h: 390 })
  expect(note.x + note.w).toBeLessThan(items[8].x)
  expect(note.y).toBeGreaterThan(items[0].y + items[0].h)
})
