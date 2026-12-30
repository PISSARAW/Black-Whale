import { parsePathname } from '$lib/i18n/config'
import { warTabForPath } from '$lib/war/pages'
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
    const { locale, path } = parsePathname(url.pathname)
    const selected =
      path === '/war' ? warViews.find((v) => v === params.get('view')) : warTabForPath(path)
    const view = selected ?? 'recap'
    const limit = readSpoilerLimit(cookies)
    const { max } = await readingWindow('parallel', null, limit)
    const chapter = Math.min(max, parseSpoilerChapter(params.get('chapter')) ?? max)
    const since = Math.min(chapter, parseSpoilerChapter(params.get('since')) ?? 340)
    const text = (key: string) => params.get(key)?.trim().slice(0, 120) ?? ''
    const query = text('q')
    // Load every viewpoint up to the server-enforced chapter. A URL may focus
    // one witness, but the same scene can be opened from another viewpoint.
    const browse = view === 'knowledge'
    const panel = await warView(view, {
      chapter,
      since: browse ? 0 : since,
      locale,
      query: browse ? '' : query,
      room: text('room'),
      actor: browse ? '' : text('actor'),
      mapLimit: limit === undefined && chapter === max ? null : chapter,
    })
    return { max, chapter, since, query, panel }
  },
)
