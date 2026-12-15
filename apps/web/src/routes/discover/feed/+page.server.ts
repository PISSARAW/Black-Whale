import { parsePathname, type Locale } from '$lib/i18n/config'
import { cinemaLimit, readChapterBounds } from '$lib/server/effectiveLimit'
import { readDataFile } from '$lib/server/data-files'
import { voyageNotes, voyagePath } from '$lib/server/voyageNotes'
import { privateHeaders, reader } from '$lib/server/community/reader'
import { follows } from '$lib/server/community/store'
import { creatorSlug } from '$lib/server/community/profiles'
import { registryAt } from '$lib/server/theories/registry'
import { theories } from '$lib/server/theories/catalog'
import { theoryPath } from '$lib/server/theories/paths'
import { readableFilms, filmPoster } from '$lib/cinema/catalog'
import { publishedPages } from '$lib/cinema/discovery.server'
import { error } from '@sveltejs/kit'
import type { PageServerLoad } from './$types'
import type { Story } from './feed'

type Chapter = { number: number; title: string; date?: string }
async function chapters(limit: number, locale: Locale): Promise<Story[]> {
  const records = await readDataFile<Chapter[]>('chapters/chapters.json')
  return records.flatMap(({ number, title, date }) => {
    if (number > limit) return []
    const note = voyageNotes.get(number)
    const path = voyagePath(number)
    if (!note || !path) return []
    return [
      {
        kind: 'chapter' as const,
        id: String(number),
        chapter: number,
        path,
        date,
        title: locale === 'fr' ? note.titleFr : title,
        text: note[locale],
      },
    ]
  })
}

function predictions(limit: number, locale: Locale, targets: string[]): Story[] {
  return registryAt(theories, limit).map(({ current, id }) => {
    const source = current.sources[0]
    const creator = creatorSlug(source)
    return {
      kind: 'theory',
      id,
      chapter: current.chapter,
      path: theoryPath(id),
      title: current.title[locale],
      text: current.summary[locale],
      author: source.author,
      date: source.published,
      creator,
      followed: targets.includes('creator/' + creator) || targets.includes('theory/' + id),
    }
  })
}

async function films(limit: number | undefined, locale: Locale): Promise<Story[]> {
  const pages = await publishedPages(readableFilms(limit))
  return pages.map(({ film, path, video }) => {
    const trailer = video.kind === 'trailer' || !video.full
    const prefix = locale === 'fr' ? 'Bande-annonce · ' : 'Trailer · '
    return {
      kind: 'film',
      id: path,
      path,
      title: (trailer ? prefix : '') + film.copy[locale].title,
      text: film.copy[locale].synopsis,
      image: filmPoster(film),
      chapter: film.chapters?.[1] ?? null,
      date: video.kind === 'youtube' ? video.video.publishedAt : video.publishedAt,
    }
  })
}

export const load: PageServerLoad = async ({ cookies, url, setHeaders }) => {
  setHeaders(privateHeaders)
  const { locale } = parsePathname(url.pathname)
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  const cap = await cinemaLimit(cookies)
  const chapter = cap ?? bounds.last
  const [notes, movies, targets] = await Promise.all([
    chapters(chapter, locale),
    films(cap, locale).catch(() => null),
    follows(reader(cookies)).catch(() => null),
  ])
  const rows = [...notes, ...(movies ?? []), ...predictions(chapter, locale, targets ?? [])]
  return { rows, chapter, offline: targets === null || movies === null }
}
