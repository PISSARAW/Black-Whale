import type { RequestHandler } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { sceneIndex, sceneCsv } from '$lib/server/sceneIndex'

export const GET: RequestHandler = async ({ url, cookies }) => {
  const { locale } = parsePathname(url.pathname)
  const rows = await sceneIndex(locale, readSpoilerLimit(cookies))
  return new Response(sceneCsv(rows), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="black-whale-scenes-' + locale + '.csv"',
      'cache-control': 'private, no-store',
      vary: 'Cookie',
      'content-language': locale,
      'x-robots-tag': 'noindex',
    },
  })
}
