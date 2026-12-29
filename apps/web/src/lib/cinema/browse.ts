import { filmPoster, type Film } from './catalog'
import type { Locale } from '$lib/i18n/config'
import { durationSeconds, type YouTubeRelease } from './youtube'
import { watchVideo, secondaryTrailer, type WatchVideo } from './watch'
import type { Library } from './library'
import { cinemaCopy } from './copy'

export type Entry = {
  key: string
  film: Film
  status: 'film' | 'clip' | 'trailer' | 'project'
  seconds: number
  source: string
  date: number
  views: number | null
  extra: boolean
}
export type Sort = 'collections' | 'recent' | 'popular' | 'oldest'

function sourceOf(film: Film, video: WatchVideo | null) {
  if (video?.kind === 'youtube') {
    const { id, publishedAt, duration, views } = video.video
    return {
      source: id,
      date: Date.parse(publishedAt),
      seconds: durationSeconds(duration),
      views: views ?? null,
    }
  }
  return {
    source: film.slug,
    seconds: Math.round(film.trailer?.seconds ?? 0),
    date: video?.publishedAt ? Date.parse(video.publishedAt) : 0,
    views: null,
  }
}

export function entryFor(film: Film, video: WatchVideo | null, extra = false): Entry {
  return {
    key: film.slug + (extra ? '/trailer' : ''),
    film,
    extra,
    ...sourceOf(film, video),
    status: statusOf(video, film),
  }
}

function statusOf(video: WatchVideo | null, film: Film) {
  if (!video) return 'project'
  return video.kind === 'youtube' && video.full ? (film.format ?? 'film') : 'trailer'
}

export function editions(film: Film, release: YouTubeRelease, date?: string) {
  const primary = entryFor(film, watchVideo(release, film, date))
  const preview = secondaryTrailer(film, release, date)
  return preview ? [primary, entryFor(film, preview, true)] : [primary]
}

export function groupOf(entry: Entry) {
  if (entry.status === 'project') return 'projects'
  if (entry.status === 'trailer') return 'trailers'
  return entry.film.collection
}

export function titleFor(entry: Entry, locale: Locale) {
  const title = entry.film.copy[locale].title
  return entry.extra ? title + ' · ' + cinemaCopy[locale].trailer : title
}

export function poster(entry: Entry) {
  if (entry.extra && entry.film.slug === 'lukso') return '/cinema-media/lukso-trailer.jpg'
  return filmPoster(entry.film)
}

const fold = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

export function matches(entry: Entry, query: string) {
  const { film, status } = entry
  const corpus = fold(
    [
      ...Object.values(film.copy).flatMap((copy) => [copy.title, copy.synopsis, copy.genre]),
      ...film.cast.map((person) => person.name),
      film.slug,
      cinemaCopy.fr[status],
      cinemaCopy.en[status],
      ...(film.chapters ?? []),
    ].join(' '),
  )
  return fold(query)
    .split(' ')
    .every((word) => corpus.includes(word))
}

function compareDates(a: Entry, b: Entry, sort: Sort) {
  if (!a.date || !b.date) return b.date - a.date
  return sort === 'oldest' ? a.date - b.date : b.date - a.date
}

export function sortEntries(entries: Entry[], sort: Sort) {
  if (sort === 'collections') return entries
  return [...entries].sort((a, b) => {
    if (sort === 'popular') {
      const byView = (b.views ?? -1) - (a.views ?? -1)
      if (byView) return byView
    }
    return compareDates(a, b, sort)
  })
}

export function forYou(entries: Entry[], data: Library) {
  const scores = new Map<string, number>()
  for (const entry of entries) {
    if (entry.extra || entry.status === 'project') continue
    const score = entry.film.cast.filter(({ id }) => data.characters.includes(id)).length
    if (score) scores.set(entry.key, score)
  }
  return entries
    .filter((e) => scores.has(e.key))
    .sort(
      (a, b) =>
        (scores.get(b.key) ?? 0) - (scores.get(a.key) ?? 0) ||
        Number(a.status === 'trailer') - Number(b.status === 'trailer') ||
        b.date - a.date,
    )
}
