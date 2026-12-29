import { describe, it, expect } from 'vitest'
import { labelOffsets } from './planLabels'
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
  it('reserves callouts, leaving unaffected numbers at their authored positions', () => {
    expect(labelOffsets([route], [route.box])).toEqual([null])
    expect(labelOffsets([route])).toEqual([0])
  })
})
