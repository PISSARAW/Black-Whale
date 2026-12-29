import { parsePathname } from '$lib/i18n/config'
import { localizedLoad } from '$lib/server/localized-load'
import { readDataFile } from '$lib/server/data-files'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

interface ChapterRecord {
  number: number
}

// The illustrative reading switch can hide an allowed fact, never lift the reader's actual cap.
function departureExample(limit: number | undefined, pathname: string) {
  if (limit !== undefined && limit < 359) return null
  return parsePathname(pathname).locale === 'fr'
    ? {
        summary: 'Le Black Whale quitte le port de Kakin à midi.',
        explanation:
          'Le Black Whale quitte le port de Kakin à midi le premier jour. L’heure du départ sert de repère pour tout le navire. Elle ne suffit pas à situer un passager dans une pièce précise.',
      }
    : {
        summary: 'The Black Whale leaves the port of Kakin at noon.',
        explanation:
          'The Black Whale leaves the port of Kakin at noon on the first day. This gives us a reference time for the entire ship. It tells us nothing about who was in a particular room.',
      }
}

export const load: PageServerLoad = localizedLoad(async ({ cookies, url }) => {
  const chapters = await readDataFile<ChapterRecord[]>('chapters/chapters.json')
  const numbers = chapters.map((chapter) => chapter.number)
  return {
    coverage: { first: Math.min(...numbers), last: Math.max(...numbers) },
    example: departureExample(readSpoilerLimit(cookies), url.pathname),
    modifiedAt: '2026-12-30',
  }
})
