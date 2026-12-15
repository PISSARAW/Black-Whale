import { it, expect } from 'vitest'
import { parseFavorites } from './favorites'
it('ignores malformed and duplicate saved IDs', () => {
  expect(parseFavorites('["bw-001",false,"bw-001"]')).toEqual(['bw-001'])
  expect(parseFavorites('{')).toEqual([])
  expect(parseFavorites(null)).toEqual([])
})
