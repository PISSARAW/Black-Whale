import { createHash } from 'node:crypto'
import { json, type RequestHandler } from '@sveltejs/kit'
import { discoverFeed } from '$lib/server/discoverFeed'
import { privateHeaders } from '$lib/server/community/reader'
import { parsePathname } from '$lib/i18n/config'
import type { Item } from '$lib/alerts/model'
import { reports } from './reports'

export const GET: RequestHandler = async ({ cookies, url }) => {
  const { locale } = parsePathname(url.pathname)
  const { rows, chapter, offline } = await discoverFeed(cookies, locale)
  const items: Item[] = rows.map(
    ({ kind, path, chapter, title, text, date, author, followed }) => ({
      kind,
      path,
      chapter,
      title,
      text,
      date,
      author,
      followed,
      // Stable across translations. A new dated edition can trigger a fresh alert.
      token: createHash('sha256')
        .update(JSON.stringify([path, chapter, date]))
        .digest('hex')
        .slice(0, 24),
    }),
  )
  const positions = await reports(chapter, locale).catch(() => null)
  if (positions) items.push(...positions)
  return json(
    { items, chapter, offline: offline || positions === null },
    { headers: privateHeaders },
  )
}
