import { describe, expect, it } from 'vitest'
import type { WorldPositionRow } from '$lib/worldPositions'
import { reconstructedPositions, positionVisual } from './worldFilter'

const probable: WorldPositionRow = {
  bodyId: 'body-1',
  status: 'PROBABLE',
  locationId: 'room-1',
  method: 'interpolation',
  chapters: [369, 371],
}
const conflict: WorldPositionRow = {
  ...probable,
  bodyId: 'body-2',
  status: 'CONFLICT',
  method: 'conflict',
}
const rows = [probable, conflict]

describe('ship reconstruction filter', () => {
  it('preserves the original map by default, for observers and without coverage', () => {
    expect(reconstructedPositions(rows, null, true)).toBeNull()
    expect(reconstructedPositions(rows, 'ALL', false)).toBeNull()
    expect(reconstructedPositions([], 'ALL', true)).toBeNull()
  })
  it('filters by certainty without inventing a position for conflicts', () => {
    expect(reconstructedPositions(rows, 'PROBABLE', true)).toMatchObject([
      { entityId: 'body-1', certainty: 'PROBABLE', locationId: 'room-1' },
    ])
    expect(reconstructedPositions(rows, 'CONFLICT', true)).toMatchObject([
      { entityId: 'body-2', locationId: undefined },
    ])
    expect(reconstructedPositions(rows, 'CONFIRMED', true)).toEqual([])
  })
  it('labels the possibility of leaving and returning in both languages', () => {
    expect(positionVisual(probable, 'fr').detail).toContain('retour reste possible. · Ch. 369, 371')
    expect(positionVisual(probable, 'en').detail).toContain('returned. · Ch. 369, 371')
  })
})

it('keeps the last known room in the explanation only', () => {
  const history: WorldPositionRow = { ...probable, method: 'last-known', status: 'LAST_KNOWN' }
  const [row] = reconstructedPositions([history], 'ALL', true) ?? []
  expect(row?.locationId).toBeUndefined()
  expect(row?.reconstruction?.locationId).toBe('room-1')
})
