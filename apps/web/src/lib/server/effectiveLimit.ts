import type { Cookies } from '@sveltejs/kit'
import { readDataFile } from './data-files'
import { readSpoilerLimit } from './spoiler'

export function effectiveLimit(limit: number | undefined, latest: number) {
  return limit !== undefined && limit < latest ? limit : undefined
}

export async function cinemaLimit(cookies: Cookies) {
  const limit = readSpoilerLimit(cookies)
  if (limit === undefined) return undefined
  const chapters = await readDataFile<{ number: number }[]>('chapters/chapters.json')
  return effectiveLimit(limit, Math.max(...chapters.map((c) => c.number)))
}
