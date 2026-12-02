import { localizePath, type Locale } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'
import { filmPath, filmPoster, filmTrailer, type Film } from './catalog'
import { cinemaCopy } from './copy'
import { youtubeEmbed, type YouTubeRelease, type YouTubeVideo } from './youtube'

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

type VideoDescription = { film: Film; video: WatchVideo; locale: Locale }

export function videoMetadata({ film, video, locale }: VideoDescription) {
  const copy = film.copy[locale]
  const full = video.kind === 'youtube' && video.full
  return {
    name: full ? copy.title : `${copy.title} — ${cinemaCopy[locale].trailer}`,
    description: copy.synopsis,
    thumbnail: video.kind === 'youtube' ? video.video.thumbnail : absoluteUrl(filmPoster(film)),
    publishedAt: video.kind === 'youtube' ? video.video.publishedAt : video.publishedAt,
    duration: video.kind === 'youtube' ? video.video.duration : `PT${film.trailer?.seconds}S`,
    language: video.kind === 'youtube' ? video.video.language : 'en',
    embedUrl: video.kind === 'youtube' ? youtubeEmbed(video.video.id) : undefined,
    contentUrl: video.kind === 'trailer' ? absoluteUrl(filmTrailer(film)) : undefined,
  }
}

export function videoSchema(options: VideoDescription) {
  const metadata = videoMetadata(options)
  if (!metadata.publishedAt) return null

  const { film, video, locale } = options
  const path = absoluteUrl(localizePath(filmPath(film), locale))
  const chapters = video.kind === 'youtube' ? video.video.chapters[locale] : []
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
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
