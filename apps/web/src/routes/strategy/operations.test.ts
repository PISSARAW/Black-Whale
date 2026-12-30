import { expect, it } from 'vitest'
import { modeVisible, modeChapter } from '$lib/tour/modePaths'
import { achievementsVisible } from '$lib/games/badges'
import { blocksPlayableRoute } from '$lib/server/playable-route-limit'
import { operations, factionName } from './operations'

it.each([
  ['meteor', '/tour/meteor-city', 397],
  ['strategy', '/strategy', 363],
  ['morena', '/tour/morena', 410],
] as const)('gates %s in the catalogue and on direct visits', async (id, path, chapter) => {
  expect(await blocksPlayableRoute(path, chapter - 1)).toBe(true)
  expect(await blocksPlayableRoute(path, chapter)).toBe(false)
  expect(achievementsVisible(id, chapter - 1)).toBe(false)
  expect(achievementsVisible(id, chapter)).toBe(true)
  expect(modeChapter(path)).toBe(chapter)
  expect(modeVisible(id, chapter - 1)).toBe(false)
  expect(modeVisible(id, chapter)).toBe(true)
  expect(modeVisible(id, null)).toBe(true)
})
it('filters operation links, including bookmarked operations, at each threshold', () => {
  const all = operations(null, undefined).scenarios
  expect(all.map((s) => s.chapterNumber)).toEqual([363, 390, 400])
  expect(() => operations(null, 359)).toThrow()
  for (const [i, s] of all.entries()) {
    expect(() => operations(s.id, s.chapterNumber - 1)).toThrow()
    expect(operations(s.id, s.chapterNumber).scenarios).toEqual(all.slice(0, i + 1))
    for (const faction of s.playableFactions)
      expect(factionName(faction.factionId)).not.toBe(faction.factionId)
  }
})
