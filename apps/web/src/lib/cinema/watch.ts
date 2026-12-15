import { localizePath, type Locale } from '$lib/i18n/config'
import { PUBLISHER_ID } from '$lib/seo/schema'
import { SITE_NAME, absoluteUrl } from '$lib/seo/config'
import { filmPath, trailerPath, filmPoster, filmTrailer, type Film } from './catalog'
import { cinemaCopy } from './copy'
import {
  youtubeWatch,
  youtubeEmbed,
  durationSeconds,
  type YouTubeRelease,
  type YouTubeVideo,
} from './youtube'

export type WatchVideo =
  | { kind: 'youtube'; video: YouTubeVideo; full: boolean }
  | { kind: 'trailer'; publishedAt?: string }

export function watchVideo(
  release: YouTubeRelease,
  film: Film,
  publishedAt?: string,
): WatchVideo | null {
  if (release.film) return { kind: 'youtube', video: release.film, full: true }
  if (release.trailer) return { kind: 'youtube', video: release.trailer, full: false }
  return film.trailer ? { kind: 'trailer', publishedAt } : null
}

export function secondaryTrailer(
  film: Film,
  release: YouTubeRelease,
  date?: string,
): WatchVideo | null {
  if (!release.film) return null
  if (release.trailer?.id === release.film.id) return null
  return watchVideo({ trailer: release.trailer }, film, date)
}

export function watchPages(film: Film, release: YouTubeRelease, date?: string) {
  const primary = watchVideo(release, film, date)
  if (!primary) return []
  const pages = [{ path: filmPath(film), video: primary, film }]
  const trailer = secondaryTrailer(film, release, date)
  if (trailer) pages.push({ path: trailerPath(film), video: trailer, film })
  return pages
}

export function startAt(video: WatchVideo | null, value: string | null, localDuration = 0): number {
  const duration = video?.kind === 'youtube' ? durationSeconds(video.video.duration) : localDuration
  const seconds = Number(value)
  return Number.isInteger(seconds) && seconds > 0 && seconds < duration ? seconds : 0
}

type VideoDescription = { film: Film; video: WatchVideo; locale: Locale; path?: string }

const previews: Record<string, Record<Locale, string>> = {
  'hisoka-vs-chrollo': {
    en: 'Preview the Heavens Arena main event as Hisoka steps into the ring and Chrollo draws the crowd into their duel.',
    fr: 'Découvrez les premières images du duel à la Tour Céleste. Hisoka entre sur le ring et Chrollo entraîne le public dans le combat.',
  },
  'meteor-city': {
    en: 'A cassette, a room full of children and a show to put on. Watch the trailer for the story of Chrollo and his friends before the Phantom Troupe.',
    fr: 'Une cassette, une salle pleine d’enfants et un spectacle à monter. Retrouvez Chrollo et ses amis avant la Brigade Fantôme dans la bande-annonce de Meteor City.',
  },
  'morenas-game': {
    en: 'Watch the trailer for The Game of Morena. Across the table from Borksen, Morena Prudo lays out the rules of a card game aboard the Black Whale.',
    fr: 'Dans la bande-annonce du Jeu de Morena, Borksen découvre les règles d’une partie de cartes à bord du Black Whale, face à Morena Prudo.',
  },
}

function playbackMetadata(film: Film, video: WatchVideo) {
  if (video.kind === 'youtube')
    return {
      thumbnail: video.video.thumbnail,
      publishedAt: video.video.publishedAt,
      duration: video.video.duration,
      language: video.video.language,
      embedUrl: youtubeEmbed(video.video.id),
      contentUrl: undefined,
    }
  if (!film.trailer) throw new Error('Local trailer metadata missing')
  return {
    thumbnail: absoluteUrl(filmPoster(film)),
    publishedAt: video.publishedAt,
    duration: `PT${Math.round(film.trailer.seconds)}S`,
    language: 'en',
    embedUrl: undefined,
    contentUrl: absoluteUrl(filmTrailer(film)),
  }
}

export function videoMetadata({ film, video, locale, path }: VideoDescription) {
  const copy = film.copy[locale]
  const full = video.kind === 'youtube' && video.full
  return {
    url: absoluteUrl(localizePath(path ?? filmPath(film), locale)),
    source: video.kind === 'youtube' ? youtubeWatch(video.video.id) : undefined,
    name: full ? copy.title : `${copy.title} — ${cinemaCopy[locale].trailer}`,
    description: full ? copy.synopsis : (previews[film.slug]?.[locale] ?? copy.synopsis),
    ...playbackMetadata(film, video),
  }
}

export function videoSchema(options: VideoDescription) {
  const metadata = videoMetadata(options)
  if (!metadata.publishedAt) return null

  const { film, video, locale } = options
  const path = metadata.url
  const chapters = video.kind === 'youtube' ? video.video.chapters[locale] : []
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    '@id': path + '#video',
    url: path,
    mainEntityOfPage: { '@type': 'WebPage', '@id': path, inLanguage: locale },
    publisher: { '@type': 'Organization', '@id': PUBLISHER_ID, name: SITE_NAME },
    sameAs: metadata.source,
    genre: film.copy[locale].genre,
    isPartOf: { '@type': 'CollectionPage', url: absoluteUrl(localizePath('/cinema', locale)) },
    name: metadata.name,
    description: metadata.description,
    thumbnailUrl: [metadata.thumbnail],
    uploadDate: metadata.publishedAt,
    duration: metadata.duration,
    inLanguage: metadata.language,
    embedUrl: metadata.embedUrl,
    contentUrl: metadata.contentUrl,
    hasPart: chapters.length
      ? chapters.map(({ start, end, name }) => ({
          '@type': 'Clip',
          name,
          startOffset: start,
          endOffset: end,
          url: `${path}?t=${start}#watch`,
        }))
      : undefined,
  }
}

export function collectionSchema(
  films: readonly Film[],
  trailers: readonly string[],
  locale: Locale,
) {
  const items = films.flatMap((film) => {
    const title = film.copy[locale].title
    const entries = [{ name: title, path: filmPath(film) }]
    if (trailers.includes(film.slug))
      entries.push({ name: title + ' — ' + cinemaCopy[locale].trailer, path: trailerPath(film) })
    return entries
  })
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    url: absoluteUrl(localizePath('/cinema', locale)),
    name: cinemaCopy[locale].heading,
    inLanguage: locale,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map(({ name, path }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        url: absoluteUrl(localizePath(path, locale)),
      })),
    },
  }
}
