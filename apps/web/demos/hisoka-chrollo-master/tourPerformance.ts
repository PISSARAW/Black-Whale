import type { Object3D } from 'three'

type Caption = [start: number, stop: number, line: string]
type Voice = { speaker: string; first: number; levels: number[] }
export type Performance = { frames: number; captions?: Caption[]; voiceMotion?: Voice[] }

let take: Performance = { frames: 1 }

export function setPerformance(value: Performance = { frames: 1 }) {
  take = value
}

function frame(t: number) {
  return Math.round(t * (take.frames - 1))
}

export function performanceCaption(t: number) {
  const n = frame(t)
  return take.captions?.find(([start, stop]) => start <= n && n < stop)?.[2] ?? ''
}

export function reactSpeech(actor: Object3D, speaker: string, t: number) {
  const n = frame(t)
  const voice = take.voiceMotion?.find(
    (cue) => cue.speaker === speaker && n >= cue.first && n < cue.first + cue.levels.length,
  )
  const mouth = actor.getObjectByName('cameo-mouth')
  if (!mouth) return 0
  const value = voice?.levels[n - voice.first] ?? 0
  mouth.visible = value > 0.075
  mouth.scale.set(0.86 + value * 0.16, 0.18 + value * 0.91, 1)
  return value
}
