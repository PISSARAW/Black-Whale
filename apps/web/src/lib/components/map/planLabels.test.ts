import { describe, it, expect } from 'vitest'
import { labelOffsets, labelShifts, strokeBoxes } from './planLabels'
import { intersects } from './markerLayout'

const room = { x: 20, y: 10, width: 500, height: 26 }
const hall = { box: { x: 220, y: 16, width: 96, height: 14 }, room, priority: 0 }
const route = { box: { x: 304, y: 16, width: 48, height: 14 }, priority: 2 }

describe('deck lettering', () => {
  it('moves a passage name clear of the route without leaving the passage', () => {
    const [offset, fixed] = labelOffsets([hall, route])
    expect(fixed).toBe(0)
    expect(offset).toBeLessThan(0)
    const moved = { ...hall.box, x: hall.box.x + offset! }
    expect(moved.x).toBeGreaterThanOrEqual(room.x)
    expect(intersects(moved, route.box)).toBe(false)
  })
  it('suppresses a caption if it would otherwise land outside its own room', () => {
    expect(labelOffsets([{ ...hall, room: hall.box }, route])).toEqual([null, 0])
  })
  it('separates the painted outlines even when the text boxes have a small gap', () => {
    const near = { ...route, box: { ...route.box, x: hall.box.x + hall.box.width + 3.3 } }
    expect(labelOffsets([hall, near])).toEqual([-8, 0])
  })
  it('reserves callouts, leaving unaffected numbers at their authored positions', () => {
    expect(labelOffsets([route], [route.box])).toEqual([null])
    expect(labelOffsets([route])).toEqual([0])
  })
})

it('keeps captions off both diagonals without losing all the space between them', () => {
  const walls = [
    ...strokeBoxes({ x: 0, y: 0 }, { x: 120, y: 120 }),
    ...strokeBoxes({ x: 0, y: 120 }, { x: 120, y: 0 }),
  ]
  const box = { x: 40, y: 54, width: 40, height: 12 }
  const [offset] = labelShifts(
    [{ box, room: { x: 0, y: 0, width: 120, height: 120 }, priority: 1 }],
    walls,
  )
  expect(offset).not.toBeNull()
  expect(
    walls.some((wall) => intersects({ ...box, x: box.x + offset!.x, y: box.y + offset!.y }, wall)),
  ).toBe(false)
})
