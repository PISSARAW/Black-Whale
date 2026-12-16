import { expect, it } from 'vitest'
import { latencyWindow } from './latency'
it('reports median latency and mean absolute variation for five recent samples', () => {
  expect(latencyWindow([], 25)).toMatchObject({ median: 25, jitter: null })
  expect(latencyWindow([25], 45)).toMatchObject({ median: 35, jitter: 20 })
  expect(latencyWindow([999, 20, 30, 20, 40], 50)).toEqual({
    samples: [20, 30, 20, 40, 50],
    median: 30,
    jitter: 13,
  })
})
