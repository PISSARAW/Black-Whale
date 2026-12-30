import { parsePathname } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import {
  wobleApartmentWalls,
  wobleApartmentFixtures,
} from '$lib/components/map/projection/wobleApartmentPlan'
import { library } from './library.server'
import type { PageServerLoad } from './$types'

// Send just the lines of the 1014 thumbnail, leaving the full ship model on the server.
const plan = {
  walls: wobleApartmentWalls
    .map(
      ({ x1, y1, x2, y2 }) =>
        'M' + [x1, y1].map(Math.round).join(' ') + 'L' + [x2, y2].map(Math.round).join(' '),
    )
    .join(''),
  fixtures: wobleApartmentFixtures
    .map(
      ({ polygon }) =>
        'M' + polygon.replace(/\d+\.\d+/g, (n) => String(Math.round(Number(n)))) + 'Z',
    )
    .join(''),
}
export const load: PageServerLoad = ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const limit = readSpoilerLimit(cookies)
  return {
    index: library(parsePathname(url.pathname).locale, limit),
    plan: (limit ?? Infinity) >= 368 ? plan : null,
  }
}
