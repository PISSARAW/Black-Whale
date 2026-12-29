import { it, expect } from 'vitest'
import { piece, validDocument, type Drawing, type Piece } from './document'
import { merge, sameDrawing } from './reconcile'
import { connect, attach, copies } from './connectors'
const note = piece('note', { x: 0, y: 0 }, { text: 'Chambre 1014' })
const drawing = (...items: Piece[]): Drawing => ({ name: 'Pont', chapter: 411, items })

it('merges disjoint edits to the same note and preserves a concurrent move', () => {
  const local = drawing({ ...note, text: 'La chambre 1014' })
  const remote = drawing({ ...note, text: 'Chambre 1014 · Oito', x: 52 })
  const result = merge(drawing(note), local, remote)
  expect(result.items).toEqual([{ ...note, x: 52, text: 'La chambre 1014 · Oito' }])
  expect(
    sameDrawing(result, { name: result.name, items: result.items, chapter: 411, scenes: [] }),
  ).toBe(true)
})
it('retains both incompatible edits and protects rewrites during a simultaneous deletion', () => {
  const left = drawing({ ...note, text: 'Bill' })
  const right = drawing({ ...note, text: 'Hanzo' })
  const merged = merge(drawing(note), left, right)
  expect(merged.items.map((i) => i.text)).toEqual(['Hanzo', 'Bill'])
  expect(merged.items[1].conflict).toBe(true)
  expect(validDocument(merged)).toBe(true)
  expect(sameDrawing(merge(merged, merged, merged), merged)).toBe(true)
  for (const [a, b] of [
    [left, drawing()],
    [drawing(), left],
  ]) {
    expect(merge(drawing(note), a, b).items[0]).toMatchObject({ text: 'Bill', conflict: true })
  }
})
it('attaches links to boundaries, keeps copied groups independent and detaches deleted ends', () => {
  const box = piece('ellipse', { x: 380, y: 0 })
  const edge = attach(piece('arrow', { x: 0, y: 0 }), note, box)
  const moved = connect([note, edge, { ...box, y: 126 }])
  expect(moved[1].h).toBeGreaterThan(0)
  const clone = copies(moved)
  expect(clone[1].startId).toBe(clone[0].id)
  expect(clone[1].endId).toBe(clone[2].id)
  expect(clone[1].endId).not.toBe(box.id)
  expect(connect([note, edge])[1].endId).toBeUndefined()
  expect(validDocument(drawing(...clone))).toBe(true)
})
it('rejects invalid scene bounds and duplicate scene IDs on imported or shared boards', () => {
  const scene = { id: 'a', title: 'Garde', order: 0, w: 300, h: 400, x: 50, y: 0 }
  const doc = { ...drawing(note), scenes: [scene] }
  expect(validDocument(doc)).toBe(true)
  expect(validDocument({ ...doc, scenes: [scene, scene] })).toBe(false)
  expect(validDocument({ ...doc, scenes: [{ ...scene, w: 0 }] })).toBe(false)
})
