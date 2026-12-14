import { durationSeconds, type YouTubeRelease, type YouTubeVideo } from './youtube'
import type { Locale } from '$lib/i18n/config'
import type { Film } from './catalog'
import type { WatchVideo } from './watch'
import en from './niveau-zero.en.vtt?raw'
import fr from './niveau-zero.fr.vtt?raw'

export const subtitleFiles = { en, fr }
const trailers = import.meta.glob<string>('../../../static/cinema-media/*.vtt', {
  eager: true,
  query: '?raw',
  import: 'default',
})

export function readCues(text: string) {
  return text
    .trim()
    .split(/\r?\n\r?\n/)
    .flatMap((block) => {
      const [time, ...lines] = block.split(/\r?\n/)
      const match = time.match(/^([\d:.]+) --> /)
      if (!match) return []
      const start = match[1].split(':').reduce((n, x) => 60 * n + Number(x), 0)
      return [{ start, text: lines.join(' ').replace(/<\/?i>/g, '') }]
    })
}

function isMorenaFilm(video: YouTubeVideo | undefined) {
  return video?.id === 'Hfsel45hJK4' && Math.abs(durationSeconds(video.duration) - 1574) <= 2
}

export function hasEnglishTranscript(release: YouTubeRelease): boolean {
  return isMorenaFilm(release.film)
}

export function videoTranscript(film: Film, video: WatchVideo | null, locale: Locale) {
  if (!video) return null
  if (video.kind === 'trailer') {
    const vtt = trailers['../../../static/cinema-media/' + film.slug + '.' + locale + '.vtt']
    return vtt ? readCues(vtt) : null
  }
  if (!video.full || film.slug !== 'morenas-game' || !isMorenaFilm(video.video)) return null
  return readCues(subtitleFiles[locale])
}
