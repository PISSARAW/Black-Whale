import { it, expect } from 'vitest'
import { pixelRatio, frameInterval } from './budget'
it.each([
  [320, 568],
  [390, 844],
  [430, 932],
  [844, 390],
  [1366, 1024],
  [3840, 2160],
] as const)('caps backing pixels at %i × %i', (w, h) => {
  const d = pixelRatio(w, h, 3)
  expect(w * h * d * d).toBeLessThanOrEqual(2400001)
  expect(d).toBeGreaterThan(0)
  expect(d).toBeLessThanOrEqual(2)
  if (w <= 640) expect(frameInterval(8, w)).toBeGreaterThanOrEqual(33)
})
