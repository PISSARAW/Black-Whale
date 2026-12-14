import { error, type Cookies } from '@sveltejs/kit'
import { readChapterBounds } from '../effectiveLimit'
import { parseSpoilerChapter, readSpoilerLimit } from '../spoiler'

export async function theoryLimit(url: URL, cookies: Cookies) {
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  const max = Math.min(bounds.last, readSpoilerLimit(cookies) ?? bounds.last)
  const raw = url.searchParams.get('chapter')
  const requested = parseSpoilerChapter(raw)
  if (raw !== null && !requested) error(400, 'Invalid chapter')
  const chapter = Math.min(requested ?? max, max)
  return { max, chapter, latest: bounds.last }
}
