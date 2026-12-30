import { notebookContext } from '$lib/server/theories/notebook'
import { error, type ServerLoad } from '@sveltejs/kit'
import { privateHeaders } from '$lib/server/community/reader'
import { theoryLimit } from '$lib/server/theories/readingLimit'
import { mysteriesAt } from '$lib/server/theories/mysteries'
import { parsePathname } from '$lib/i18n/config'
import { theoryReading } from '$lib/server/theories/reading'

export const load = (async ({ url, cookies, setHeaders, params }) => {
  setHeaders(privateHeaders)
  const { chapter, latest } = await theoryLimit(url, cookies)
  const mystery = mysteriesAt(chapter).find((m) => m.slug === params.slug)
  if (!mystery) error(404, 'Mystery unavailable')
  const { rows } = mystery
  const reading = url.searchParams.get('mode') === 'read'
  const track = reading ? url.searchParams.get('track') : null
  const selected = rows.find((row) => row.id === track) ?? rows[0]
  return {
    ...(await notebookContext(mystery, chapter, latest)),
    reading: reading
      ? await theoryReading(selected, chapter, parsePathname(url.pathname).locale)
      : null,
  }
}) satisfies ServerLoad
