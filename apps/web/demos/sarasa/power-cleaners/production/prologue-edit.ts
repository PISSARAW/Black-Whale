import { cleanerProfiles, cues, type Cue } from './edit'

export interface PrologueCue extends Cue {
  panel?: string
  splitStart?: number
  splitSpan?: number
  diagonal?: number
  motionSpan?: number
}
export const firstExcerptEnd = 12.875
export const secondExcerptEnd = firstExcerptEnd + 10
export const thirdExcerptEnd = secondExcerptEnd + 10
export const orbitExtension = 2.125
const cardDuration = (22.46 - 4.55) / 7
const openings: PrologueCue[] = [
  { start: 0, stop: 0.88, id: 'P2-04', move: 'fly' },
  { start: 0.88, stop: 2.07, id: 'P3-05', move: 'push' },
  { start: 2.07, stop: 3.64, id: 'P1-01', move: 'right', color: 'ed8c46' },
]
const cards: PrologueCue[] = cleanerProfiles.flatMap(([name, color, civil, armor], i) => {
  const cardStart = 4.55 + i * cardDuration
  const actionRatio = i >= 3 && i <= 5 ? 0.39 : 0.33
  const stop = cardStart + actionRatio * cardDuration
  const cut: PrologueCue = {
    start: i === 0 ? openings.at(-1)!.stop : cardStart,
    stop,
    id: armor,
    move: 'pull',
    color,
    motionSpan: i === 2 ? 10 - cardStart : undefined,
  }
  return [
    cut,
    {
      start: stop,
      stop: cardStart + cardDuration,
      id: civil,
      move: 'push',
      color,
      name,
      panel: armor,
      splitStart: stop + (i >= 2 && i <= 5 ? 0.31 : 0),
      splitSpan: i >= 2 && i <= 5 ? 0.43 : 0.32 * cardDuration,
      diagonal: i >= 2 && i <= 5 ? 893 : i % 2 === 0 ? 855 : 817,
    },
  ]
})
const pinkHold = 0.75
const groupStart = 22.46
const groupScenes: PrologueCue[] = cues.filter((cue) => cue.start >= groupStart)
export const prologueCues = [...openings, ...cards, ...groupScenes].map((cue, index) => {
  const civilPink = cue.id === 'P1-04'
  const afterPink = cue.start >= 4.55 + 2 * cardDuration
  const offset = orbitExtension + (afterPink ? pinkHold : 0)
  return {
    ...cue,
    start: index === 0 ? 0 : cue.start + offset,
    stop: cue.stop + offset + (civilPink ? pinkHold : 0),
    splitStart:
      cue.splitStart === undefined ? undefined : cue.splitStart + offset + (civilPink ? 1.83 : 0),
    splitSpan: civilPink ? 0.44 : cue.splitSpan,
    diagonal: civilPink ? 962 : cue.diagonal,
  }
})

export function prologueRange(mode: string | null) {
  if (mode === 'groupe') return { start: secondExcerptEnd, stop: thirdExcerptEnd }
  if (mode === 'suite') return { start: firstExcerptEnd, stop: secondExcerptEnd }
  return { start: 0, stop: firstExcerptEnd }
}

export function clipProgress(cue: PrologueCue, t: number) {
  return Math.min(1, Math.max(0, (t - cue.start) / (cue.motionSpan ?? cue.stop - cue.start)))
}
