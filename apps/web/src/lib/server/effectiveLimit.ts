import type { Cookies } from '@sveltejs/kit'
import { readDataFile } from './data-files'
import { readSpoilerLimit } from './spoiler'

export function effectiveLimit(limit: number | undefined, latest: number) {
  return Number.isSafeInteger(latest) && latest > 0 && limit !== undefined && limit >= latest
    ? undefined
    : limit
}

export function chapterBounds(rows: unknown) {
  if (!Array.isArray(rows) || !rows.length) return null
  let first = Infinity,
    last = 0
  for (const row of rows) {
    const n = row?.number
    if (!Number.isSafeInteger(n) || n <= 0) return null
    first = Math.min(first, n)
    last = Math.max(last, n)
  }
  return { first, last }
}

export async function readChapterBounds() {
  try {
    return chapterBounds(await readDataFile<unknown>('chapters/chapters.json'))
  } catch {
    return null
  }
}

export async function cinemaLimit(cookies: Cookies) {
  const limit = readSpoilerLimit(cookies)
  if (limit === undefined) return undefined
  const bounds = await readChapterBounds()
  return bounds ? effectiveLimit(limit, bounds.last) : limit
}
