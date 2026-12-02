import subtitles from './niveau-zero.en.vtt?raw'

export { subtitles }

export const transcript = subtitles
  .trim()
  .split(/\r?\n\r?\n/)
  .slice(1)
  .map((cue) => cue.split(/\r?\n/).slice(1).join(' '))
  .join('\n')
