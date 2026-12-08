import { prologueCues, thirdExcerptEnd, type PrologueCue } from './prologue-edit'

const fps = 24
const frame = (time: number) => Math.ceil(time * fps - 1e-8)
const extension = new Map([
  ['P1-05', 18],
  ['P3-04', 20],
  ['P1-03', 22],
])
const assembled = prologueCues.slice(
  0,
  prologueCues.findIndex((cue) => cue.id === 'P2-03'),
)
let carry = 0
const timed: PrologueCue[] = assembled.map((cue) => {
  const offset = carry
  const extra = extension.get(cue.id) ?? 0
  carry += extra
  return {
    ...cue,
    start: (frame(cue.start) + offset) / fps,
    stop: (frame(cue.stop) + carry) / fps,
    splitStart: cue.splitStart === undefined ? undefined : (frame(cue.splitStart) + offset) / fps,
    motionSpan: extra > 0 ? undefined : cue.motionSpan,
  }
})

export const rescueActionStart = timed.at(-1)!.stop
const beamEnd = rescueActionStart + 23 / fps
const gateEnd = beamEnd + 25 / fps
const closing: PrologueCue[] = [
  { start: rescueActionStart, stop: beamEnd, id: 'P3-08', move: 'left', color: 'ffc181' },
  { start: beamEnd, stop: gateEnd, id: 'P2-09', move: 'push', color: 'd1a1ff' },
  { start: gateEnd, stop: thirdExcerptEnd, id: 'P3-07', move: 'pull', color: 'ed604a' },
]
export const remixCues = [...timed, ...closing]

const rushEnd = frame(34.56 + 2.875) / fps
const vortexEnd = frame(36.03 + 2.875) / fps
const orangeEnd = frame(37.25 + 2.875) / fps

export const fourthExcerptEnd = thirdExcerptEnd + 10
export const finaleCues: PrologueCue[] = [
  { start: thirdExcerptEnd, stop: rushEnd, id: 'P2-08', move: 'push' },
  { start: rushEnd, stop: vortexEnd, id: 'P3-08', move: 'fly', color: '95c8ff' },
  { start: vortexEnd, stop: orangeEnd, id: 'P3-06', move: 'push' },
  { start: orangeEnd, stop: fourthExcerptEnd, id: 'P3-09', move: 'fly', color: 'f0bb70' },
]
