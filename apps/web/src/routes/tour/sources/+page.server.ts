import { readDataFile } from '$lib/server/data-files'
import { voyageNotes } from '$lib/server/voyageNotes'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { parsePathname } from '$lib/i18n/config'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ url, cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const limit = readSpoilerLimit(cookies) ?? Infinity
  const fr = parsePathname(url.pathname).locale === 'fr'
  const rows = await readDataFile<{ number: number; title: string }[]>('chapters/chapters.json')
  const chapters = Object.fromEntries(
    rows
      .filter((r) => r.number <= limit)
      .map((r) => {
        const note = voyageNotes.get(r.number)
        return [r.number, { name: fr && note ? note.titleFr : r.title, readable: !!note }]
      }),
  )
  return { chapters, limit: rows.some((r) => r.number > limit) ? limit : null }
}
