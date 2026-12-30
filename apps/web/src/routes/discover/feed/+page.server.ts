import { parsePathname } from '$lib/i18n/config'
import { privateHeaders } from '$lib/server/community/reader'
import { discoverFeed } from '$lib/server/discoverFeed'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ cookies, url, setHeaders }) => {
  setHeaders(privateHeaders)
  const feed = await discoverFeed(cookies, parsePathname(url.pathname).locale)
  // Discover treats zero as a completely closed feed, including volume-zero films.
  const rows =
    feed.chapter === 0
      ? []
      : feed.rows.map((row) =>
          row.kind === 'film' ? { ...row, chapter: row.spoilerThrough ?? row.chapter } : row,
        )
  return { ...feed, rows }
}
