import { reviewsAt } from '$lib/server/theories/reviewQueue'
import { atomicForecastsAt } from '$lib/server/theories/atomicForecasts'
import { error, type ServerLoad } from '@sveltejs/kit'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import { readSpoilerLimit, parseSpoilerChapter } from '$lib/server/spoiler'
import { theoryArchive } from '$lib/server/theories/archive'
import { theories } from '$lib/server/theories/catalog'
import { backtest } from '$lib/server/theories/backtest'
import { historicalAt } from '$lib/server/theories/historical'
import { prospectiveAt } from '$lib/server/theories/prospective'
import { locks } from '$lib/server/theories/forecasts'

export const load = (async ({ url, cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  const max = Math.min(readSpoilerLimit(cookies) ?? bounds.last, bounds.last)
  const requested = url.searchParams.getAll('chapter')
  const limit = parseSpoilerChapter(requested[0])
  if (requested.length > 1 || (requested.length && !limit)) error(400, 'Invalid chapter')
  const chapter = Math.min(max, limit ?? max)
  const archive = await theoryArchive()
  return {
    chapter,
    max,
    review: await reviewsAt(theories, archive, chapter),
    atoms: await atomicForecastsAt(theories, { chapter, archive }),
    prospective: prospectiveAt(theories, { chapter, archive, locks }),
    historical: historicalAt(chapter),
    ...backtest(theories, { chapter, archive, locks }),
  }
}) satisfies ServerLoad
