import { theories } from './catalog'
import { channels, videos } from '@black-whale/archive/theories/internationalVideos'
import { theoryPath } from './paths'
import { registryAt } from './registry'

const debates = [
  ['bw-137', 'bw-023'],
  ['bw-129', 'bw-056', 'bw-012', 'bw-013', 'bw-134'],
  ['bw-132', 'bw-063', 'bw-136'],
  ['bw-135', 'bw-133', 'bw-018', 'bw-123'],
  ['bw-005', 'bw-077', 'bw-078'],
]

function byDate(a: { published: string }, b: { published: string }) {
  return a.published.localeCompare(b.published)
}

function videoUrl(id: string, time?: string) {
  const url = 'https://www.youtube.com/watch?v=' + id
  if (!time) return url
  const [min, sec] = time.split(':').map(Number)
  return url + '&t=' + (min * 60 + sec) + 's'
}

function indexAt(chapter: number) {
  return new Map(
    registryAt(theories, chapter).map(({ id, current }) => [
      id,
      {
        id,
        path: theoryPath(id),
        title: current.title,
        source: current.sources[0],
      },
    ]),
  )
}

export function archiveAt(chapter: number) {
  const index = indexAt(chapter)
  if (!Number.isSafeInteger(chapter)) return []
  return videos
    .filter((v) => v.chapter <= chapter)
    .sort(byDate)
    .map(({ links, ...video }) => {
      const channel = channels.get(video.author)
      if (!channel) throw new Error('Missing channel for ' + video.author)
      const references = links.flatMap((id) => {
        const row = index.get(id)
        return row ? [{ id, path: row.path, title: row.title }] : []
      })
      return {
        ...video,
        country: channel.country,
        channel: 'https://www.youtube.com/channel/' + channel.channelId,
        url: videoUrl(video.id, video.time),
        references,
      }
    })
}

export function perspectives(id: string, chapter: number) {
  const group = debates.find((ids) => ids.includes(id)) ?? []
  const related = videos.filter((v) => v.chapter <= chapter && v.links.includes(id))
  if (!group.length && !related.length) return null
  const index = indexAt(chapter)
  const row = index.get(id)
  if (!row) return null
  const alternatives = group
    .flatMap((key) => {
      const item = index.get(key)
      return item && key !== id ? [item] : []
    })
    .sort((a, b) => byDate(a.source, b.source))
  const timeline = related.map((v) => ({
    author: v.author,
    published: v.published,
    url: videoUrl(v.id, v.time),
    label: v.label,
  }))
  const { author, published, url } = row.source
  if (!timeline.some((item) => item.url === url))
    timeline.push({ author, published, url, label: row.title })
  if (!alternatives.length && timeline.length < 2) return null
  return { timeline: timeline.sort(byDate), alternatives }
}
