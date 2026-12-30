import { type Locale } from '$lib/i18n/config'
import { cinemaLimit, readChapterBounds } from '$lib/server/effectiveLimit'
import { readDataFile } from '$lib/server/data-files'
import { voyageNotes, voyagePath } from '$lib/server/voyageNotes'
import { reader } from '$lib/server/community/reader'
import { follows } from '$lib/server/community/store'
import { creatorSlug } from '$lib/server/community/profiles'
import { registryAt } from '$lib/server/theories/registry'
import { theories } from '$lib/server/theories/catalog'
import { theoryPath } from '$lib/server/theories/paths'
import { readableFilms, filmPoster } from '$lib/cinema/catalog'
import { publishedPages } from '$lib/cinema/discovery.server'
import { durationSeconds } from '$lib/cinema/youtube'
import { chapterArt, theoryArt } from './discoverArt'
import { error } from '@sveltejs/kit'
import type { Cookies } from '@sveltejs/kit'
import type { Story } from '../../routes/discover/feed/feed'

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
        image: chapterArt(number),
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
      source: source.platform,
      image: theoryArt(
        current.hypotheses.flatMap((h) => h.actors),
        current.chapter,
      ),
      subscribed: targets.includes('creator/' + creator),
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
      // Alerts use the chapter range as part of their stable entry identifiers.
      chapter: film.chapters?.[1] ?? null,
      spoilerThrough: film.spoilerThrough,
      seconds:
        video.kind === 'youtube' ? durationSeconds(video.video.duration) : film.trailer?.seconds,
      date: video.kind === 'youtube' ? video.video.publishedAt : video.publishedAt,
    }
  })
}

export async function discoverFeed(cookies: Cookies, locale: Locale) {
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
