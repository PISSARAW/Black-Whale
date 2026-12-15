import { it, expect } from 'vitest'
import { parseQuestion } from '../question'
import { searchMatches } from './searchMatches'
it('limits fan suggestions to the query and reader horizons', async () => {
  expect(await searchMatches(parseQuestion('Silent Majority ch. 369'))).toEqual([])
  const rows = await searchMatches(parseQuestion('théories Silent Majority chapitre 420', 370))
  expect(rows.map((r) => r.path)).toEqual(['/theories/silent-majority-kurapika?chapter=370'])
  expect(await searchMatches(parseQuestion('Kurapika'))).toHaveLength(3)
  expect(await searchMatches(parseQuestion('theories'))).toEqual([])
})
