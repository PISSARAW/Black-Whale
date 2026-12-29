import type { Locale } from '$lib/i18n/config'

export type Chapter = { start: number; end: number; name: string }

export type YouTubeVideo = {
  id: string
  publishedAt: string
  thumbnail: string
  duration: string
  views?: number
  language?: string
  chapters: Record<Locale, Chapter[]>
}

export type YouTubeRelease = {
  film?: YouTubeVideo
  trailer?: YouTubeVideo
  transcript?: 'niveau-zero-en'
}

export const youtubeWatch = (id: string, start = 0) =>
  `https://www.youtube.com/watch?v=${id}${start > 0 ? `&t=${start}s` : ''}`

export const YOUTUBE_EMBED_ORIGIN = 'https://www.youtube-nocookie.com'

export const youtubeEmbed = (id: string, start = 0) =>
  `${YOUTUBE_EMBED_ORIGIN}/embed/${id}${start > 0 ? `?start=${start}` : ''}`

export function durationSeconds(duration: string): number {
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(duration)
  if (!match) return 0
  const [days, hours, minutes, seconds] = match.slice(1).map((part) => Number(part ?? 0))
  return days * 86400 + hours * 3600 + minutes * 60 + seconds
}

export function videoChapters(description: string, duration: number): Chapter[] {
  const markers = Array.from(
    description.matchAll(/^[ \t]*(\d{1,2}(?::[0-5]\d){1,2})[ \t]+[–—-]?[ \t]*(\S[^\r\n]*)$/gm),
    ([, time, name]) => ({
      start: time.split(':').reduce((seconds, part) => seconds * 60 + Number(part), 0),
      name: name.trim(),
    }),
  )
  if (markers.length < 3 || markers[0].start !== 0) return []
  const chapters = markers.map((marker, index) => ({
    ...marker,
    end: markers[index + 1]?.start ?? duration,
  }))
  return chapters.every(({ start, end }) => end - start >= 10 && end <= duration) ? chapters : []
}

export function chapterTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}

const VIDEO_ID = /^[\w-]{11}$/

export function youtubeVideoId(value: unknown): string | undefined {
  if (typeof value !== 'string') return
  const input = value.trim()
  if (VIDEO_ID.test(input)) return input
  const url = URL.canParse(input) ? new URL(input) : null
  if (!url || url.protocol !== 'https:') return
  const id = idFromYoutubeUrl(url)
  if (id && VIDEO_ID.test(id)) return id
}

function idFromYoutubeUrl(url: URL): string | null {
  const [, route, id] = url.pathname.split('/')
  if (url.hostname === 'youtu.be') return route
  if (
    !['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(
      url.hostname,
    )
  )
    return null
  if (route === 'watch') return url.searchParams.get('v')
  return ['embed', 'shorts', 'live'].includes(route) ? id : null
}

export type PlaybackPolicy = {
  snippet: { channelId: string }
  status: { privacyStatus: string; embeddable: boolean; uploadStatus: string }
  contentDetails: { regionRestriction?: unknown; duration: string }
}

export function canEmbed(item: PlaybackPolicy, channelId: string): boolean {
  const { snippet, status, contentDetails } = item
  return (
    snippet.channelId === channelId &&
    status.privacyStatus === 'public' &&
    status.embeddable &&
    status.uploadStatus === 'processed' &&
    !contentDetails.regionRestriction
  )
}
