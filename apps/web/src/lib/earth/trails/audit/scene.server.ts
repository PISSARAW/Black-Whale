import { guide, point } from '../define.server'
import type { Entry } from '../types'
export function scene(
  site: number,
  chapter: number,
  { en, fr }: { en: string; fr: string },
): Entry {
  return { ...guide(point(site, chapter), en, fr), sourceChapter: chapter }
}
