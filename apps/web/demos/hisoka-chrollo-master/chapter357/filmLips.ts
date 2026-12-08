import * as T from 'three'
import { prepareExpressionMouth } from '$filmTour/tour/expressions/mouthGeometry'
import { firstBreath } from './powerTiming'
import type { Actor357, Shot357 } from './types'

export type LipShape357 = [open: number, width: number, press: number]

function speech(shot: Shot357, actor: Actor357, frame: number) {
  const speaker = actor.role === 'reporter' ? 'commentator' : actor.role
  for (const line of shot.voiceMotion ?? []) {
    if (line.speaker !== speaker) continue
    const index = frame - line.firstFrame
    if (line.levels[index] !== undefined)
      return { level: line.levels[index], shape: line.shapes?.[index] }
  }
  return { level: 0 }
}

function breath(actor: Actor357, shot: Shot357, t: number): LipShape357 | undefined {
  if (shot.revision !== 7 || shot.beat !== 'wakeCut' || actor.pose !== 'wake') return
  const ease = T.MathUtils.smoothstep
  return [
    0.48 * ease(t, firstBreath, firstBreath + 0.085) * (1 - ease(t, firstBreath + 0.14, 0.51)),
    -0.38,
    0,
  ]
}

export function makeFilmLips(head: T.Group) {
  const mouth = head.getObjectByName('face-mouth')
  if (!(mouth instanceof T.Mesh)) return
  const start = mouth.position.y,
    width = mouth.scale.x,
    height = mouth.scale.y
  let shaped = false
  return (actor: Actor357, shot: Shot357, frame: { time: number; t: number }) => {
    const line = speech(shot, actor, Math.round(frame.time * 24))
    const shape = line.shape ?? breath(actor, shot, frame.t)
    if (shape && !shaped) {
      prepareExpressionMouth({ THREE: T, mouth, head })
      shaped = true
    }
    const [opening, stretch, press] = shape ?? [0, 0, 0]
    const targets = mouth.morphTargetInfluences
    if (shaped && targets) {
      targets[0] = opening * 0.75
      targets[1] = opening * 0.88
    }
    mouth.scale.x = width * (1 + 0.25 * stretch - 0.035 * press)
    mouth.scale.y =
      height * (shape ? (1 + 0.27 * opening) * (1 - 0.18 * press) : 1 + 0.96 * line.level)
    mouth.position.y = start - 0.007 * opening
  }
}
