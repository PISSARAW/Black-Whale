import { it, expect } from 'vitest'
import { theoryArchive } from '../theories/archive'
import { profilesAt } from './profiles'
import { creatorPairs } from './peers'
it('compares only visible proposals by different creators in one mystery', async () => {
  const archive = await theoryArchive()
  const profile = profilesAt(420, archive).find((p) => p.author === 'OneEyedKing')!
  expect(creatorPairs(profile, 370)).toEqual([])
  const [pair] = creatorPairs(profile, 420)
  expect(pair.left.id).toBe('silent-majority-kurapika')
  expect(pair.others.length).toBeGreaterThan(0)
  expect(pair.others.every((o) => o.author !== profile.author)).toBe(true)
})
