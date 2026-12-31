import { log } from '@black-whale/archive/server/log'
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
    const bounds = chapterBounds(await readDataFile<unknown>('chapters/chapters.json'))
    if (!bounds) log.error('Invalid chapter catalogue bounds')
    return bounds
  } catch (error) {
    log.error('Chapter catalogue read failed', {
      reason: error instanceof Error ? error.name : 'unknown',
    })
    return null
  }
}

export async function cinemaLimit(cookies: Cookies) {
  const limit = readSpoilerLimit(cookies)
  if (limit === undefined) return undefined
  const bounds = await readChapterBounds()
  return bounds ? effectiveLimit(limit, bounds.last) : limit
}
