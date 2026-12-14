import { localizeChapters } from './chapters'
import { env } from '$env/dynamic/private'
import { log } from '$lib/server/log'
import { FILMS } from './catalog'
import { PUBLISHED_CHANNEL, PUBLISHED_RELEASES } from './published.server'
import {
  durationSeconds,
  videoChapters,
  youtubeVideoId,
  type YouTubeRelease,
  type YouTubeVideo,
} from './youtube'

type FilmBinding = {
  film?: string
  trailer?: string
  transcript?: 'niveau-zero-en'
}

type ApiItem = {
  id: string
  snippet: {
    channelId: string
    description: string
    publishedAt: string
    thumbnails: Record<string, { url: string }>
    defaultAudioLanguage?: string
  }
  contentDetails: { duration: string; regionRestriction?: unknown }
  status: { privacyStatus: string; embeddable: boolean; uploadStatus: string }
  localizations?: Partial<Record<'en' | 'fr', { description: string }>>
}

const CHANNEL_ID = /^UC[\w-]{22}$/
const HOUR = 60 * 60 * 1000
const RETRY_DELAY = 5 * 60 * 1000

let releases: Record<string, YouTubeRelease> = {}
let refreshedAt = 0
let refreshAfter = 0
let inFlight: Promise<void> | undefined

function configuredFilms(channelId: string): Record<string, FilmBinding> {
  const input: unknown = JSON.parse(env.CINEMA_YOUTUBE_VIDEOS || '{}')
  const entries = input && typeof input === 'object' ? (input as Record<string, FilmBinding>) : {}
  const known = channelId === PUBLISHED_CHANNEL ? PUBLISHED_RELEASES : {}

  return Object.fromEntries(
    FILMS.flatMap(({ slug }) => {
      const explicit = entries[slug] ?? {}
      const published = known[slug] ?? {}
      const film = youtubeVideoId(explicit.film) ?? published.film?.id
      const trailer = youtubeVideoId(explicit.trailer) ?? published.trailer?.id
      const transcript = matchingTranscript({ slug, film, explicit, published })
      return film || trailer ? [[slug, { film, trailer, transcript }]] : []
    }),
  )
}

function matchingTranscript({
  slug,
  film,
  explicit,
  published,
}: {
  slug: string
  film?: string
  explicit?: FilmBinding
  published?: YouTubeRelease
}): FilmBinding['transcript'] {
  if (slug !== 'morenas-game') return
  if (explicit?.transcript === 'niveau-zero-en') return explicit.transcript
  if (published?.film?.id === film) return published?.transcript
}

function canEmbed(item: ApiItem, channelId: string): boolean {
  const { snippet, status, contentDetails } = item
  return (
    snippet.channelId === channelId &&
    status.privacyStatus === 'public' &&
    status.embeddable &&
    status.uploadStatus === 'processed' &&
    !contentDetails.regionRestriction
  )
}

function selectThumbnail(thumbnails: ApiItem['snippet']['thumbnails']): string | undefined {
  return ['maxres', 'standard', 'high', 'medium', 'default']
    .map((quality) => thumbnails[quality]?.url)
    .find((url) => url?.startsWith('https://i.ytimg.com/'))
}

function publicVideo(item: ApiItem, channelId: string): YouTubeVideo | null {
  if (!canEmbed(item, channelId)) return null
  const { snippet, contentDetails, localizations = {} } = item
  const thumbnail = selectThumbnail(snippet.thumbnails)
  const seconds = durationSeconds(contentDetails.duration)
  if (!thumbnail || !seconds || !Number.isFinite(Date.parse(snippet.publishedAt))) return null

  return {
    id: item.id,
    publishedAt: snippet.publishedAt,
    thumbnail,
    duration: contentDetails.duration,
    language: snippet.defaultAudioLanguage,
    chapters: localizeChapters(
      item.id,
      videoChapters(localizations.en?.description ?? snippet.description, seconds),
      videoChapters(localizations.fr?.description ?? '', seconds),
    ),
  }
}

async function fetchReleases(
  channelId: string,
  key: string,
): Promise<Record<string, YouTubeRelease>> {
  const bindings = configuredFilms(channelId)
  const ids = [
    ...new Set(Object.values(bindings).flatMap(({ film, trailer }) => [film, trailer])),
  ].filter(Boolean)
  if (!ids.length) return {}

  const api = new URL('https://www.googleapis.com/youtube/v3/videos')
  api.search = new URLSearchParams({
    part: 'snippet,contentDetails,status,localizations',
    id: ids.join(','),
    key,
  }).toString()
  const response = await fetch(api, { signal: AbortSignal.timeout(4000) })
  if (!response.ok) throw new Error(`YouTube returned HTTP ${response.status}`)

  const { items }: { items: ApiItem[] } = await response.json()
  const videos = new Map(items.map((item) => [item.id, publicVideo(item, channelId)]))
  return Object.fromEntries(
    Object.entries(bindings).map(([slug, binding]) => [
      slug,
      {
        film: videos.get(binding.film ?? '') ?? undefined,
        trailer: videos.get(binding.trailer ?? '') ?? undefined,
        transcript: binding.transcript,
      },
    ]),
  )
}

async function refresh(channelId: string, key: string) {
  try {
    releases = await fetchReleases(channelId, key)
    refreshedAt = Date.now()
    refreshAfter = refreshedAt + HOUR
  } catch {
    // Don't log the request URL or API key. Keep a recent successful snapshot
    // through short outages, then fall back to the site's own trailers.
    log.warn('cinema YouTube synchronization failed')
    if (Date.now() - refreshedAt > 24 * HOUR) releases = {}
    refreshAfter = Date.now() + RETRY_DELAY
  }
}

export async function cinemaReleases(): Promise<Record<string, YouTubeRelease>> {
  const channelId = env.CINEMA_YOUTUBE_CHANNEL_ID || PUBLISHED_CHANNEL
  const key = env.CINEMA_YOUTUBE_API_KEY
  if (!CHANNEL_ID.test(channelId)) return {}
  if (!key) return channelId === PUBLISHED_CHANNEL ? PUBLISHED_RELEASES : {}
  if (Date.now() < refreshAfter) return releases
  inFlight ??= refresh(channelId, key).finally(() => {
    inFlight = undefined
  })
  await inFlight
  return releases
}

export function localTrailerDate(): string | undefined {
  const value = env.CINEMA_TRAILERS_PUBLISHED_AT
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return
  const date = new Date(value)
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return
  if (date.getTime() <= Date.now()) return value
}
