import { expect, it, vi } from 'vitest'
import { recordTourCast } from '$lib/tour/pageCastController'
import { trackHatsuOutcome } from './client'

vi.mock('./client', () => ({ trackHatsuOutcome: vi.fn() }))

it('separates rejected Tour casts from an applied technique', () => {
  for (const result of ['no-target', 'inert', 'refused', 'jail-refused', 'in-zetsu'] as const) {
    recordTourCast('dowsing', result)
    expect(trackHatsuOutcome).toHaveBeenLastCalledWith('dowsing', 'dowsing', {
      result,
      applied: false,
    })
  }
  recordTourCast('dowsing', 'dowsed')
  expect(trackHatsuOutcome).toHaveBeenLastCalledWith('dowsing', 'dowsing', {
    result: 'dowsed',
    applied: true,
  })
})
