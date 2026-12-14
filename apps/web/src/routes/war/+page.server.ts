import { parsePathname } from '$lib/i18n/config'
import { warViews } from '$lib/war/tabs'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { readingWindow } from '$lib/server/reading'
import { warView } from '$lib/server/warWindow'
import { localizedLoad } from '$lib/server/localized-load'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = localizedLoad(
  async ({ url, cookies, setHeaders }: Parameters<PageServerLoad>[0]) => {
    setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
    const params = url.searchParams
    const view = warViews.find((v) => v === params.get('view')) ?? 'recap'
    const { locale } = parsePathname(url.pathname)
    const { max } = await readingWindow('parallel', null, readSpoilerLimit(cookies))
    const chapter = Math.min(max, parseSpoilerChapter(params.get('chapter')) ?? max)
    const since = Math.min(chapter, parseSpoilerChapter(params.get('since')) ?? 340)
    const text = (key: string) => params.get(key)?.trim().slice(0, 120) ?? ''
    const query = text('q')
    const panel = await warView(view, {
      chapter,
      since,
      locale,
      query,
      room: text('room'),
      actor: text('actor'),
    })
    return { max, chapter, since, query, panel }
  },
)
