import { durationSeconds, type YouTubeRelease } from './youtube'
import subtitles from './niveau-zero.en.vtt?raw'

export { subtitles }

export const transcript = subtitles
  .trim()
  .split(/\r?\n\r?\n/)
  .slice(1)
  .map((cue) => cue.split(/\r?\n/).slice(1).join(' '))
  .join('\n')

export function hasEnglishTranscript(release: YouTubeRelease): boolean {
  const duration = release.film ? durationSeconds(release.film.duration) : 0
  return release.transcript === 'niveau-zero-en' && Math.abs(duration - 1574) <= 2
}
