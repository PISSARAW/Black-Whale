import { expect, it } from 'vitest'
import { zones } from '../zones'
import { camera } from '../sphere'
import type { Atlas } from '../types'
const atlas: Atlas = {
  outer: false,
  fr: true,
  home: 1,
  pins: [],
  patches: [
    {
      id: 'shore',
      band: 'land',
      ring: [
        [0.49, 0.4],
        [0.7, 0.4],
        [0.7, 0.6],
        [0.49, 0.6],
        [0.49, 0.4],
      ],
    },
  ],
}
it.each([true, false])('keeps the visible shore at high zoom flat=%s', (flat) => {
  const visible = zones(atlas),
    size = { width: 800, height: 640 }
  for (const zoom of [1, 18, 28, 38, 53, 100]) {
    const pose = { flat, x: 0.5, y: 0.5, zoom }
    expect(visible(pose, size, camera(size, pose)).map((p) => p.id)).toEqual(['shore'])
  }
})
it('still rejects distant polygons on the flat map', () => {
  const size = { width: 800, height: 640 },
    pose = { flat: true, x: 0.02, y: 0.5, zoom: 40 }
  expect(zones(atlas)(pose, size, camera(size, pose))).toEqual([])
})
