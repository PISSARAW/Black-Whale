import { ease, peak } from './actors'
import { continuation, continuationDark, preparePrediction } from './continuation'
import before from './continuationCues.json'
import { cuesAt } from './dialogue'
import { divergence, divergenceChapter } from './divergence'
import split from './divergenceCues.json'
import { escape, escapeFade } from './escape'
import { prologueLens } from './prologueCamera'
import { posePrologue, type Prologue } from './prologueMotion'

export const REVISED_DURATION = 80

export function makeRevisedFilm(s: Prologue) {
  const prediction = preparePrediction(s)
  const memory = continuation(s, prediction)
  const parallel = divergence(s, prediction)
  const end = escape(s, prediction)
  return (t: number) => {
    if (t >= 60) return end(t - 60)
    if (t >= 40) return parallel(t - 40)
    if (t >= 20) return memory(t - 20)
    prediction.restore()
    posePrologue(s, t)
    return { scene: s.scene, lens: prologueLens(s, t), foreseen: false, flash: 0 }
  }
}

export function revisedTitle(t: number) {
  if (t >= 24.99 && t < 25.67) return 'LAPLACE’S DEMON'
  if (t >= 20 + before.theta && t < 20 + before.forecast) return 'THETA  ·  ROOM 1004'
  if (t >= 40 && t < 60) return divergenceChapter(t - 40)
  return ''
}

export function revisedFade(t: number) {
  if (t < 20) return 1 - ease(t, 0, 0.4)
  if (t < 40) return continuationDark(t - 20) * 0.45
  return t >= 60 ? escapeFade(t - 60) : 0
}

export function channelNoise(t: number) {
  return Math.max(
    peak(t, [25.49, 25.616, 25.82]),
    peak(t, [28.32, 28.45, 28.55]) * 0.78,
    peak(t, [30.87, 31.0, 31.12]),
    peak(t, [40 + split.replay - 0.1, 40 + split.replay, 40 + split.replay + 0.14]),
  )
}

export const revisedDialogue = (t: number) => cuesAt(t)?.text ?? ''
