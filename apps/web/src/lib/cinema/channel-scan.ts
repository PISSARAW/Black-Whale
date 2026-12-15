import { PUBLISHED_CHANNEL, PUBLISHED_RELEASES } from './published.server'
import { selection } from './shorts'
import {
  canEmbed,
  durationSeconds,
  youtubeVideoId,
  youtubeWatch,
  type PlaybackPolicy,
} from './youtube'

type Video = PlaybackPolicy & {
  id: string
  snippet: { title: string; publishedAt: string; liveBroadcastContent: string }
  player?: { embedWidth?: string; embedHeight?: string }
  liveStreamingDetails?: unknown
}
type PlaylistItem = { contentDetails: { videoId: string } }
type Channel = { id: string; contentDetails: { relatedPlaylists: { uploads: string } } }
type Page<T> = { items: T[]; nextPageToken?: string }
type Options = { key: string; channel?: string; bindings?: string; ignored?: string }
type Query = Record<string, string>

function catalogueIds(channel: string) {
  const known = new Set<string>()
  if (channel === PUBLISHED_CHANNEL) {
    for (const entry of Object.values(PUBLISHED_RELEASES)) {
      if (entry.film) known.add(entry.film.id)
      if (entry.trailer) known.add(entry.trailer.id)
    }
    for (const [id] of selection) known.add(id)
  }
  return known
}

function knownVideos(channel: string, options: Options) {
  const known = catalogueIds(channel)
  const entries: Record<string, { film?: string; trailer?: string }> = JSON.parse(
    options.bindings || '{}',
  )
  for (const entry of Object.values(entries)) {
    for (const value of [entry.film, entry.trailer]) {
      const id = youtubeVideoId(value)
      if (id) known.add(id)
    }
  }
  for (const id of options.ignored?.split(',') ?? []) known.add(id.trim())
  return known
}

async function request<T>(resource: string, params: Query, key: string): Promise<Page<T>> {
  const url = new URL('https://www.googleapis.com/youtube/v3/' + resource)
  url.search = new URLSearchParams(params).toString()
  const response = await fetch(url, {
    headers: { 'X-Goog-Api-Key': key },
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error('YouTube HTTP ' + response.status)
  const result = await response.json()
  if (!Array.isArray(result.items)) throw new Error('Invalid YouTube response')
  return result
}

async function uploadPlaylist(channel: string, key: string) {
  const { items } = await request<Channel>('channels', { part: 'contentDetails', id: channel }, key)
  const playlistId = items.find((item) => item.id === channel)?.contentDetails.relatedPlaylists
    .uploads
  if (!playlistId) throw new Error('Missing channel uploads')
  return playlistId
}

async function uploads(channel: string, key: string) {
  const playlistId = await uploadPlaylist(channel, key)
  const ids = new Set<string>()
  const visited = new Set<string>()
  let token = ''
  do {
    if (visited.has(token) || visited.size >= 100) throw new Error('Incomplete playlist')
    visited.add(token)
    const params: Query = { playlistId, part: 'contentDetails', maxResults: '50' }
    if (token) params.pageToken = token
    const page = await request<PlaylistItem>('playlistItems', params, key)
    for (const item of page.items) {
      const id = item.contentDetails.videoId
      if (!id || youtubeVideoId(id) !== id) throw new Error('Invalid video ID')
      ids.add(id)
    }
    token = page.nextPageToken ?? ''
  } while (token)
  return [...ids]
}

function dimensions(video: Video) {
  // Only explicit player dimensions indicate a known ratio. Thumbnails can be padded.
  const width = Number(video.player?.embedWidth)
  const height = Number(video.player?.embedHeight)
  const known = [width, height].every((n) => Number.isSafeInteger(n) && n > 0)
  return known ? { width, height } : null
}

function candidate(video: Video, channel: string) {
  if (
    !canEmbed(video, channel) ||
    video.liveStreamingDetails ||
    video.snippet.liveBroadcastContent !== 'none'
  )
    return
  const seconds = durationSeconds(video.contentDetails.duration)
  if (!seconds || !Number.isFinite(Date.parse(video.snippet.publishedAt))) return
  const player = dimensions(video)
  if (player && player.width <= player.height) return
  return {
    id: video.id,
    title: video.snippet.title,
    url: youtubeWatch(video.id),
    publishedAt: video.snippet.publishedAt,
    seconds,
    player,
  }
}

export async function scanChannel(options: Options) {
  const channel = options.channel || PUBLISHED_CHANNEL
  if (!options.key || !/^UC[\w-]{22}$/.test(channel))
    throw new Error('Missing key or invalid channel')
  const known = knownVideos(channel, options)
  const ids = await uploads(channel, options.key)
  const pending = ids.filter((id) => !known.has(id))
  const matches = []
  for (let i = 0; i < pending.length; i += 50) {
    const batch = new Set(pending.slice(i, i + 50))
    const { items } = await request<Video>(
      'videos',
      {
        part: 'snippet,status,contentDetails,player,liveStreamingDetails',
        maxWidth: '1280',
        id: [...batch].join(','),
      },
      options.key,
    )
    for (const item of items) {
      if (!batch.delete(item.id)) continue
      const row = candidate(item, channel)
      if (row) matches.push(row)
    }
  }
  return {
    channel,
    scanned: ids.length,
    known: ids.length - pending.length,
    horizontal: matches.filter((row) => row.player),
    unknown: matches.filter((row) => !row.player),
  }
}
