import { describe, expect, it } from 'vitest'
import { placeBadges } from './markerLayout'

const bounds = { x: 0, y: 0, width: 350, height: 220 }
const badge = { x: 155, y: 99, width: 32, height: 26 }

describe('screen-space marker layout', () => {
  it('leaves a free anchor in place', () => {
    expect(placeBadges([badge], bounds, [])).toEqual([{ x: 0, y: 0 }])
  })
  it('keeps coincident objects away from labels and one another', () => {
    const shifts = placeBadges(Array(6).fill(badge), bounds, [badge])
    const obstacles = [{ x: 0, y: 0 }]
    for (const shift of shifts) {
      for (const other of obstacles) {
        expect(
          Math.abs(shift.x - other.x) >= badge.width + 3 ||
            Math.abs(shift.y - other.y) >= badge.height + 3,
        ).toBe(true)
      }
      obstacles.push(shift)
    }
  })
  it('moves edge markers inside the drawing', () => {
    const [move] = placeBadges([{ ...badge, x: -12, y: -10 }], bounds, [])
    expect(move.x).toBeGreaterThanOrEqual(12)
    expect(move.y).toBeGreaterThanOrEqual(10)
  })
  it('keeps visible portraits clear of the cropped edge without pulling distant rooms into view', () => {
    const [near, far] = placeBadges(
      [badge, { ...badge, x: 285 }],
      { ...bounds, viewport: { x: 50, y: 0, width: 125, height: 220 } },
      [],
    )
    expect(near.x + badge.x + badge.width).toBeLessThanOrEqual(170)
    expect(far.x).toBe(0)
  })
})
