import type { Cookies } from '@sveltejs/kit'
import { fullFightReading, type FightReadingLimit } from '$lib/fighting/readingLimit'
import { playableVisibility } from './playable-visibility'
import { readSpoilerLimit } from './spoiler'
import { readDataFile } from './data-files'

const limits = new Map<number, Promise<FightReadingLimit>>()

export async function fightReadingLimit(cookies: Cookies): Promise<FightReadingLimit> {
  const chapter = readSpoilerLimit(cookies)
  if (chapter === undefined) return fullFightReading
  const chapters = await readDataFile<{ number: number }[]>('chapters/chapters.json')
  const latest = Math.max(...chapters.map(({ number }) => number))
  if (chapter >= latest) return fullFightReading
  if (limits.size >= 64 && !limits.has(chapter)) limits.clear()
  const pending =
    limits.get(chapter) ??
    playableVisibility(chapter, latest)
      .then((visibility) => ({
        chapter,
        ...visibility,
      }))
      .catch((error) => {
        limits.delete(chapter)
        throw error
      })
  limits.set(chapter, pending)
  return pending
}
