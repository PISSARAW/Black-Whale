import { roomActivity, localGesture } from '$lib/tour/roomActivity'
import { patrol, easeStride } from './routine'
import { followTrack, type Track } from './crossing'
import { seedOf } from '$lib/tour/cast/stations'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import { humanAnimationRig, type AnimatedHuman } from '@black-whale/scene-kit/tour/humanAnimation'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import type { Clock } from './exterior'
import { offset, type Mark } from './blocking'
import { clamp, smooth, type Actor } from './model'

export function part(actor: Actor, index: number, event: string) {
  const seed = seedOf(event + '/' + actor.entityId)
  const tense =
    /(attacks?|shoots?|abduct|murder|steals|ambush|kills?|confront|battle|assault|collapse)/.test(
      event,
    )
  const passive = actor.role === 'VICTIM' || actor.role === 'PASSIVE'
  const talk = !passive && index < 2 && !tense
  const role = tense ? 'determination/resolu' : talk ? 'attention/concentre' : 'attention/attentif'
  return { seed, tense, talk, passive, role, index }
}
type Direction = ReturnType<typeof part>
export type Performer = Mark & {
  model: HumanFigure
  direction: Direction
  target: boolean
  activity: ReturnType<typeof roomActivity>
  path?: { track: Track; behind: boolean; paired: boolean }
}
const beat = (v: number, mid: number, width: number) =>
  smooth(clamp(1 - Math.abs(v - mid) / width, 0, 1))
function gesture(rig: AnimatedHuman, char: Direction, t: number) {
  const shift = (char.seed % 100) * 0.001
  const turn = beat(t, 0.55 + shift, 0.25)
  const reply = beat(t, 0.78 + shift, 0.16)
  const move = char.index === 0 ? turn : reply
  const listen = char.index === 0 ? reply : turn
  rig.head.rotation.y += (char.index % 2 ? 1 : -1) * 0.19 * (turn - reply)
  rig.head.rotation.x += 0.12 * listen - 0.055 * move + 0.045 * listen * Math.sin(47 * t)
  rig.head.rotation.z += 0.072 * (listen - move)
  rig.pelvis.rotation.y -= 0.046 * move
  rig.torso.rotation.y += 0.078 * (turn - reply)
  if (char.talk) {
    const side = char.seed % 2
    rig.arms[side].rotation.x -= 0.4 * move
    rig.arms[side].rotation.z += (side ? 1 : -1) * 0.19 * move
    if (rig.joints) rig.joints.elbows[side].rotation.x -= 1.05 * move
  }
  if (char.tense) {
    rig.torso.rotation.x += 0.105 * turn
    for (const knee of rig.knees) knee.rotation.x += 0.14 * reply
  }
}
function rest(dir: Direction) {
  return dir.tense && !dir.passive ? 'guard' : 'idle'
}
function place(body: Performer, t: number) {
  if (body.path) return followTrack(body.path.track, t, body.path)
  const { at, yaw, direction: dir, stride } = body
  const start = dir.index === 0 ? 0 : 0.1 + (dir.seed % 16) / 100
  const fraction = smooth(clamp((t - start) / (0.2 + stride * 0.21), 0, 1))
  const walking = fraction > 0 && fraction < 1 && stride > 0
  const pos = offset(at, yaw, -stride * (1 - fraction))
  return { pos, yaw, walking, walked: fraction * stride }
}
function direct(
  rig: AnimatedHuman,
  body: Performer,
  step: { walking: boolean; t: number; walked: number },
) {
  const { walking, t, walked } = step
  if (walking) {
    if (!body.path) {
      const x = walked % body.stride
      easeStride(rig, smooth(clamp(Math.min(x, body.stride - x) / 0.18, 0, 1)))
    }
    return
  }
  gesture(rig, body.direction, t)
  if (!body.direction.passive)
    localGesture(rig, body.activity, beat(t, 0.19 + (body.direction.seed % 11) * 0.009, 0.155))
}
function reaction(dir: Direction, t: number, reduced: boolean) {
  return {
    id: dir.role,
    secondary: {
      id: dir.tense
        ? 'attention/soupconneux'
        : dir.talk
          ? 'attention/intrigue'
          : 'attention/pensif',
      weight: 0.77 * beat(t, dir.index % 2 ? 0.54 : 0.79, 0.21),
    },
    intensity: reduced ? 0.45 : 0.38 + 0.49 * beat(t, 0.54, 0.42),
  }
}
export function act(body: Performer, clock: Clock, floor: number) {
  const { model, direction: dir } = body
  const idle = clock.idle
  const t = clock.reduced ? 1 : idle === undefined ? clock.progress : (idle % 7) / 7
  const { pos, yaw, walking, walked } =
    idle === undefined ? place(body, t) : patrol(body, idle, dir.seed)
  model.root.position.set(pos[0], floor, pos[1])
  model.root.rotation.y = yaw + (clock.reduced ? 0 : 0.065 * beat(t, 0.63, 0.36))
  const pose = rest(dir)
  const time = (clock.reduced ? 0 : (idle ?? clock.time)) + (dir.seed % 97) * 0.13
  model.animate(time, walking ? 'walk' : pose, {
    strideClock: (walked * WALK_STRIDE_SECONDS) / WALK_STRIDE_METRES,
    transitionSeconds: 0,
    expression: reaction(dir, t, clock.reduced),
    presence: clock.reduced ? undefined : (rig) => direct(rig, body, { walking, t, walked }),
  })
}
export function eyeHeight(body: Performer) {
  const rig = humanAnimationRig(body.model.lod.near)
  return rig ? rig.figure.position.y + rig.head.position.y * rig.figure.scale.y : 1.55
}
