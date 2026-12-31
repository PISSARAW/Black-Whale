import * as THREE from 'three'
import { buildActor } from '../kakin-princes/cast'
import type { Actor } from '../../src/lib/scenery/princes/shots'
import { humanAnimationRig, humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST, type ExpressionPose } from '@black-whale/scene-kit/tour/expressions/types'

export const ease = (from: number, to: number, t: number) => THREE.MathUtils.smoothstep(t, from, to)
const faceCache = new WeakMap<THREE.Object3D, ReturnType<typeof createExpressionFace>>()
export type Mouth = readonly [number, number]

export function performer(mark: Actor) {
  const model = buildActor(mark, 'tier-1-banquet-hall', 0)
  let rig
  model.root.traverse((node) => {
    rig ??= humanAnimationRig(node)
  })
  if (!rig) throw Error('No native rig for ' + mark.id)
  return { ...model, rig: rig as NonNullable<ReturnType<typeof humanAnimationRig>> }
}
export type Performer = ReturnType<typeof performer>

/** Seat the sleeve caps inside narrow costume shoulders before posing the arms. */
export function fitShoulders(who: Performer, inset: number) {
  const update = who.update
  const shoulderCaps = who.rig.arms.map((arm) => arm.children[2])
  for (const cap of shoulderCaps) {
    if (!cap) continue
    cap.scale.x *= 1.16
    cap.scale.z *= 1.08
  }
  who.update = (time) => {
    update(time)
    for (const [index, arm] of who.rig.arms.entries()) {
      arm.position.x += index === 0 ? inset : -inset
      arm.position.y -= 0.019
    }
  }
}

export function face(
  who: Performer,
  action: {
    t: number
    smile?: number
    mouth?: Mouth
    look?: number
    details?: Partial<ExpressionPose>
  },
) {
  const { t, smile = 0, look = 0, mouth: [opening, width] = [0, 1] } = action
  let faceRig = faceCache.get(who.head)
  if (!faceRig) {
    const mouth = who.head.getObjectByName('face-mouth') as THREE.Mesh | undefined
    faceRig = createExpressionFace({ THREE, head: who.head, skin: 0xf2e0ca, mouth })
    faceCache.set(who.head, faceRig)
  }
  const cycle = ((t + 0.37) % 3.77) / 0.14
  const blink = cycle < 1 ? Math.sin(cycle * Math.PI) ** 2 : 0
  drawExpressionFace(
    faceRig,
    {
      ...EXPRESSION_REST,
      eye: 1 - blink * 0.91,
      smile,
      cheekRaise: smile * 0.11,
      gaze: 0.011 * look,
      jaw: opening * 0.69,
      effort: opening * 0.51,
      mouthWidth: (width - 1) * 1.7,
      ...action.details,
    },
    t,
  )
}

export function rising(who: Performer, t: number, timing: [number, number]) {
  const stand = ease(timing[0], timing[1], t)
  const { rig } = who
  const seat = 1 - stand
  rig.figure.position.y -= 0.29 * seat
  rig.figure.rotation.x += 0.21 * Math.sin(Math.PI * stand)
  rig.legs.forEach((leg, i) => {
    leg.rotation.x -= 1.34 * seat
    rig.knees[i].rotation.x += 1.51 * seat
  })
  const { elbows } = humanJointSlots(rig)
  rig.arms.forEach((arm, i) => {
    arm.rotation.x -= 0.3 * seat
    elbows[i].rotation.x -= 0.42 * seat
  })
}
