import { parsePathname } from '$lib/i18n/config'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { log } from '@black-whale/archive/server/log'
import { scenarios } from '$lib/server/scenarios'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url, cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie', 'x-robots-tag': 'noindex' })
  const bounds = await readChapterBounds()
  if (!bounds) return { panel: null }
  const max = Math.min(bounds.last, readSpoilerLimit(cookies) ?? bounds.last)
  const params = url.searchParams
  const chapter = Math.min(max, parseSpoilerChapter(params.get('chapter')) ?? max)
  try {
    const panel = await scenarios(chapter, parsePathname(url.pathname).locale, params)
    return { chapter, max, panel }
  } catch (error) {
    log.error('Scenario character catalogue unavailable', {
      reason: error instanceof Error ? error.name : 'unknown',
    })
    return { panel: null }
  }
}
