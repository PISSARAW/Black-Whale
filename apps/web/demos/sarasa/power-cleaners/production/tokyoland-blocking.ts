import * as T from 'three'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { settleOn } from '../../../succession-opening/onirique/contact'
import {
  FPS,
  crowd,
  orange,
  pink,
  purple,
  red,
  smoothstep,
  type Actor,
  type Blocking,
  type Mouths,
  yellow,
} from './tokyoland'

export function show(actor: Actor, visible: boolean) {
  actor.cast.model.root.visible = visible
  actor.shadow.visible = visible
}

export function gestureHand(
  actor: Actor,
  arm: number,
  cue: { target: [number, number, number]; weight: number; fingers: HumanHandPose },
) {
  const { cast } = actor
  const root = cast.rig.arms[arm]
  const hinge = cast.model.joints.elbows[arm]
  const end = cast.model.joints.hands[arm]
  const reach = new T.Vector3(...cue.target)
  const pole = new T.Vector3(reach.x + (arm ? 0.27 : -0.27), reach.y - 0.23, reach.z + 0.16)
  reachHumanLimb({ root, hinge, end }, reach, {
    weight: cue.weight,
    pole,
    reference: root.quaternion.clone(),
  })
  humanHandRig(end)?.pose(cue.fingers, cue.weight)
}

export function block(actor: Actor, { time, at, turn, gesture, jaw, mood, stride = 0 }: Blocking) {
  const { model } = actor.cast
  const side = actor.id === 'pink' || actor.id === 'red' ? -1 : 1
  const flustered = mood === 'flustered'
  const challenge = mood === 'challenge'
  const energy = gesture * (challenge ? 1.14 : 0.68)
  const arm = side === 1 ? 0 : 1
  const other = 1 - arm
  model.root.position.set(at[0], 0, at[1])
  model.root.rotation.y = turn
  model.animate(time, 'idle', {
    motion(rig) {
      const step = Math.sin(time * 10.1 + side * 0.34) * stride
      rig.legs[0].rotation.x += 0.3 * step
      rig.legs[1].rotation.x -= 0.3 * step
      rig.knees[0].rotation.x += 0.26 * Math.max(0, -step)
      rig.knees[1].rotation.x += 0.26 * Math.max(0, step)
      rig.arms[0].rotation.x -= 0.26 * step
      rig.arms[1].rotation.x += 0.26 * step
      rig.figure.rotation.x +=
        (challenge ? 0.16 : 0.055) * energy - (flustered ? 0.14 * gesture : 0)
      rig.torso.rotation.y += side * energy * 0.18
      rig.head.rotation.y += side * (0.14 + 0.14 * energy)
      rig.head.rotation.z += side * 0.06 * energy
      rig.head.rotation.x +=
        (challenge ? 0.065 : -0.095) * energy + jaw * 0.06 * Math.sin(time * 10)
      rig.arms[arm].rotation.x -= 0.16 + 0.87 * energy + (flustered ? 0.78 * gesture : 0)
      rig.arms[arm].rotation.z += -side * (0.13 + 0.29 * energy)
      model.joints.elbows[arm].rotation.x -=
        energy * (challenge ? 0.38 : 0.78) + (flustered ? 1.02 * gesture : 0)
      rig.arms[other].rotation.x -= 0.14 + (flustered ? 0.83 * gesture : 0.23 * energy)
      rig.arms[other].rotation.z += side * (0.105 + (flustered ? 0.15 * gesture : 0))
      model.joints.elbows[other].rotation.x -= flustered ? 0.91 * gesture : 0.22 * energy
    },
  })
  settleOn(model.root, model.joints.feet)
  actor.shadow.position.set(at[0], 0.008, at[1])
  const phase = ((time + actor.id.length * 0.32) % 3.95) - 1.85
  const blink = Math.exp(-((phase / 0.066) ** 2))
  drawExpressionFace(actor.face, {
    ...EXPRESSION_REST,
    eye: (1 - 0.95 * blink) * (flustered ? 1.18 : 1.02 - 0.2 * energy * Number(challenge)),
    brow: challenge ? -0.3 * energy : 0.13 + 0.44 * gesture * Number(flustered),
    frown: 0.43 * energy * Number(challenge),
    smile: mood === 'friendly' ? 0.22 + 0.18 * energy : 0,
    gaze: flustered ? 0.59 * Math.sin(time * 4.65) : side * 0.34,
    jaw: Math.max(jaw, flustered ? 0.14 * gesture : 0),
    mouthPress: flustered ? 0.33 * gesture : 0.04,
    teeth: Math.min(0.38, jaw * 0.48),
    blush: flustered ? 0.61 * gesture : 0,
  })
}

function pulse(time: number, marks: [number, number, number, number]) {
  const [begin, up, down, end] = marks
  return smoothstep(time, begin, up) * (1 - smoothstep(time, down, end))
}

export function characters(frame: number, mouths: Mouths) {
  const time = frame / FPS
  const argument = time >= 10.96
  show(red, !argument)
  show(orange, !argument)
  show(pink, argument)
  show(purple, argument)
  show(yellow, argument)
  if (argument) {
    const first = pulse(time, [11.2, 11.57, 14.05, 14.67])
    const retort = pulse(time, [14.37, 14.89, 18.9, 19.8])
    const alarm = 0.45 * first + 0.86 * retort
    block(pink, {
      time,
      at: [0.64 - 0.06 * first, 0.24],
      turn: -0.96 - 0.1 * first,
      gesture: first,
      jaw: mouths.pink?.[frame] ?? 0,
      mood: 'challenge',
    })
    block(purple, {
      time,
      at: [-0.64 + 0.09 * retort, 0.22],
      turn: 0.84 + 0.15 * retort,
      gesture: retort,
      jaw: mouths.purple?.[frame] ?? 0,
      mood: 'challenge',
    })
    block(yellow, {
      time,
      at: [0.02, -0.21],
      turn: 0.02 + 0.12 * (retort - first),
      gesture: alarm,
      jaw: 0,
      mood: 'flustered',
    })
    gestureHand(pink, 1, {
      target: [0.2, 1.36 + 0.05 * Math.sin(time * 6), 0.38],
      weight: first,
      fingers: 'point',
    })
    gestureHand(purple, 0, {
      target: [-0.14, 1.34 + 0.07 * Math.sin(time * 6), 0.38],
      weight: retort,
      fingers: 'point',
    })
    gestureHand(yellow, 0, { target: [-0.29, 1.53, 0.16], weight: alarm, fingers: 'relaxed' })
    gestureHand(yellow, 1, { target: [0.33, 1.54, 0.12], weight: alarm, fingers: 'relaxed' })
  } else {
    const explain = pulse(time, [2.26, 2.85, 5.85, 6.22])
    const invite = pulse(time, [6.19, 6.78, 9.91, 10.8])
    const arrival = 1 - smoothstep(time, 0, 2.14)
    const stride = 1 - smoothstep(time, 1.53, 2.17)
    block(red, {
      time,
      at: [-0.58 - 0.12 * arrival, 0.06 - 0.95 * arrival],
      turn: 0.4 - 0.13 * invite,
      gesture: invite,
      jaw: mouths.red?.[frame] ?? 0,
      mood: 'friendly',
      stride,
    })
    block(orange, {
      time,
      at: [0.36 - 0.1 * arrival, 0.21 - 0.96 * arrival],
      turn: -0.32 - 0.15 * explain,
      gesture: explain,
      jaw: mouths.orange?.[frame] ?? 0,
      mood: 'friendly',
      stride,
    })
    gestureHand(orange, 1, { target: [0.63, 1.28, 0.36], weight: 0.77 * explain, fingers: 'guard' })
    gestureHand(red, 0, { target: [-1.12, 1.13, 0.4], weight: invite, fingers: 'guard' })
  }
  crowd.forEach(({ witness, z }, index) => {
    witness.root.position.z = z + 0.08 * Math.sin(time * 1.2 + index * 0.57)
    witness.root.rotation.y = Math.PI + 0.3 * Math.sin(time * 0.82 + index * 0.8)
  })
}
