import { cinemaMouth } from './cinemaVoices'
import lines from './filmDialogue.json'
import before from './continuationCues.json'
import split from './divergenceCues.json'

type Section = keyof typeof lines
const lineIn = (section: Section, t: number) =>
  lines[section].find(({ start, end }) => t >= start && t < end)

export function cuesAt(t: number) {
  if (t < 20) return lineIn('opening', t)
  if (t < 40 + split.benjamin) return lineIn('continuation', t - 20)
  if (t < 40 + split.replay) return lineIn('benjamin', t - 40)
  if (t < 63.87) return lineIn('continuation', before.forecast + t - 40 - split.replay)
  return lineIn('escape', t - 60)
}

export function mouthAt(section: Section, t: number, role: string) {
  const level = cinemaMouth(role)
  if (level !== null) return level
  const line = lineIn(section, t)
  if (line?.role !== role) return 0
  const onset = Math.min(1, (t - line.start) * 11, (line.end - t) * 10)
  return onset * (0.15 + 0.26 * Math.sin(26 * t) ** 2)
}
