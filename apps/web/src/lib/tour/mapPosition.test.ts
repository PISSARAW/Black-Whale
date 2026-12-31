import { it, expect } from 'vitest'
import { readPosition, writePosition } from './mapPosition'
import type { Polygon } from '@black-whale/scene-kit/tour/types'
const space = {
  id: 'a',
  footprint: [
    [0, 0],
    [6, 0],
    [6, 3],
    [0, 3],
  ] as Polygon,
}
it('round trips the exact floor position and heading, in this space only', () => {
  const url = new URL('https://example.test/tour')
  const point = { space: 'a', at: [2.534, 1.58] as const, heading: -1.748 }
  writePosition(url.searchParams, point)
  expect(readPosition(url, space)).toEqual(point)
  expect(readPosition(url, { ...space, id: 'b' })).toBeNull()
  expect(readPosition(url, null)).toBeNull()
})
it.each(['0,1', '1,3', '3,', '1,20', 'NaN,2', '1,2,3', '1,2&heading=Infinity'])(
  'rejects invalid or blocked coordinates %s',
  (at) => {
    expect(readPosition(new URL('https://example.test/tour?space=a&at=' + at), space)).toBeNull()
  },
)
