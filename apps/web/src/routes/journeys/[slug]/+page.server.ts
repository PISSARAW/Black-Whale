import { error } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { readingList } from '../reader.server'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ params, cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const journeys = readingList(parsePathname(url.pathname).locale, readSpoilerLimit(cookies))
  const item = journeys.find((j) => j.slug === params.slug)
  if (!item) error(404)
  return { ...item, journeys }
}
