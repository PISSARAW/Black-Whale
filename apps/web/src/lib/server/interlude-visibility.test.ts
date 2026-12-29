import { expect, it } from 'vitest'
import { playableVisibility } from './playable-visibility'

it('unlocks an eyecatch only once both the identity and the technique are readable', async () => {
  const early = (await playableVisibility(340, 420)).interludes
  expect(early).toContain('kurapika')
  expect(early).not.toContain('leorio-paradinight')
  expect(early).not.toContain('longhi')

  const before = (await playableVisibility(382, 420)).interludes
  expect(before).toContain('leorio-paradinight')
  expect(before).not.toContain('prince-kacho')
  expect(before).not.toContain('without-you')
  expect(before).not.toContain('bill')
  expect(before).not.toContain('longhi')
  expect((await playableVisibility(383, 420)).interludes).toContain('without-you')
  expect((await playableVisibility(388, 420)).interludes).toContain('bill')
  expect((await playableVisibility(401, 420)).interludes).toContain('longhi')
})

it('distinguishes no eligible portraits from full access', async () => {
  expect((await playableVisibility(0, 420)).interludes).toEqual([])
  expect((await playableVisibility(420, 420)).interludes).toBeNull()
  expect((await playableVisibility(undefined, 420)).interludes).toBeNull()
})
