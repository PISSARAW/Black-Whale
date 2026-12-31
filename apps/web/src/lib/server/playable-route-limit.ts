import { modeChapter } from '$lib/tour/modePaths'
import { readDataFile } from './data-files'

const UNFILTERED_ROUTES = /^\/(?:fighting\/(?:profile|teams|tournament))(?:\/|$)/

export async function blocksPlayableRoute(path: string, cap: number | undefined) {
  if (cap === undefined) return false
  if (cap < (modeChapter(path) ?? 0)) return true
  if (path === '/fighting/historical') return cap < 357
  if (path === '/fighting/profile/api' || !UNFILTERED_ROUTES.test(path)) return false

  const chapters = await readDataFile<{ number: number }[]>('chapters/chapters.json')
  return chapters.some(({ number }) => number > cap)
}
