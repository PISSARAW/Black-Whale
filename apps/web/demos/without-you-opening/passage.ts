import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import {
  stride,
  WALK_STRIDE_METRES,
  WALK_STRIDE_SECONDS,
} from '@black-whale/scene-kit/tour/humanWalk'
import { face, ease, performer, type Mouth, type Performer } from './cast'
import { handAt } from './greeting'
import { touch } from './wormMotion'

type Sisters = { kacho: Performer; fugetsu: Performer }
export type MouthAt = (speaker: string) => Mouth | undefined

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const arc = (t: number, [a, b, c, d]: number[]) => ease(a, b, t) * (1 - ease(c, d, t))

export function progress(t: number, [from, to, ramp]: number[]) {
  const elapsed = THREE.MathUtils.clamp(t - from, 0, to - from)
  const left = to - from - elapsed
  const distance = to - from - ramp
  if (elapsed < ramp) return elapsed ** 2 / (2 * ramp) / distance
  if (left < ramp) return 1 - left ** 2 / (2 * ramp) / distance
  return (elapsed - ramp / 2) / distance
}

export function walk(who: Performer, distance: number, amount: number) {
  const { rig } = who
  const { elbows, feet, hands } = humanJointSlots(rig)
  const limbs = [...rig.legs, ...rig.knees, ...feet, ...rig.arms, ...elbows]
  const rest = limbs.map((joint) => joint.rotation.clone())
  const restY = rig.figure.position.y
  const unit = rig.figure.scale.z * rig.legs[0].scale.z
  const cycle = distance / (WALK_STRIDE_METRES * unit)
  stride(rig, { seconds: cycle * WALK_STRIDE_SECONDS, hips: rig.legs.map((leg) => leg.rotation.x) })
  limbs.forEach((joint, i) => {
    joint.rotation.x = THREE.MathUtils.lerp(rest[i].x, joint.rotation.x, amount)
    joint.rotation.y = THREE.MathUtils.lerp(rest[i].y, joint.rotation.y, amount)
    joint.rotation.z = THREE.MathUtils.lerp(rest[i].z, joint.rotation.z, amount)
  })
  const shift = Math.cos(cycle * 2 * Math.PI)
  rig.figure.position.y = THREE.MathUtils.lerp(restY, rig.figure.position.y, amount)
  rig.figure.position.y += 0.013 * amount * (1 - Math.cos(cycle * 4 * Math.PI))
  rig.figure.rotation.z += 0.027 * shift * amount
  rig.torso.rotation.y = -0.039 * shift * amount
  rig.head.rotation.z -= 0.021 * shift * amount
  hands.forEach((hand, i) => {
    hand.rotation.x = 0.058 * Math.cos(cycle * Math.PI * 2 + i * Math.PI) * amount
    hand.rotation.z = (i ? 1 : -1) * 0.045 * amount
  })
}

function moveSisters(t: number, { kacho, fugetsu }: Sisters) {
  const kp = progress(t, [1.37, 10.05, 0.76])
  const fp = progress(t, [1.88, 10.52, 0.82])
  const leaves = progress(t, [17.88, 20.7, 0.54])
  const back = progress(t, [19.22, 21.1, 0.71])
  kacho.root.position.x += kp * 4.91 + leaves * 1.18
  fugetsu.root.position.x += fp * 5.37 - back * 0.96
  kacho.root.position.z -= kp * 0.51 + leaves * 0.29
  fugetsu.root.position.z += ease(7.5, 10.4, t) * 0.27 - 0.09 * arc(t, [4.3, 6.02, 8.4, 10.43])
  kacho.root.rotation.y += 0.5 * ease(1.05, 2.16, t) - 0.72 * arc(t, [10.13, 11.11, 17.03, 18.28])
  fugetsu.root.rotation.y += 0.55 * ease(1.68, 2.81, t) + 0.4 * ease(10.15, 11.42, t)
  fugetsu.root.rotation.y += 2.42 * ease(18.33, 19.28, t)
  walk(
    kacho,
    kp * 4.94 + leaves * 1.19,
    Math.max(arc(t, [1.25, 1.98, 9.63, 10.18]), ease(17.77, 18.44, t)),
  )
  walk(
    fugetsu,
    fp * 5.38 + back * 0.96,
    Math.max(arc(t, [1.79, 2.49, 10.04, 10.66]), ease(19.15, 19.83, t)),
  )
  const fallsInStep = arc(t, [6.16, 7.74, 9.9, 10.75])
  kacho.root.position.x -= 0.18 * fallsInStep
  fugetsu.root.position.x += 0.55 * fallsInStep
  fugetsu.root.position.z -= 0.13 * fallsInStep
}

function pact(t: number, { kacho, fugetsu }: Sisters) {
  const reach = arc(t, [7.55, 8.69, 9.6, 10.61])
  const answers = arc(t, [8.02, 8.8, 9.53, 10.38])
  if (reach === 0) return
  const a = kacho.rig.arms[0]!.getWorldPosition(v())
  const b = fugetsu.rig.arms[1]!.getWorldPosition(v())
  const axis = b.clone().sub(a).setY(0).normalize()
  const palm = axis.clone().cross(v(0, 1, 0))
  const centre = a
    .clone()
    .lerp(b, 0.5)
    .add(v(0.01, -0.31 + 0.017 * answers, 0.008))
  const squeeze = arc(t, [8.75, 9.11, 9.42, 9.79])
  for (const [who, index, amount, side] of [
    [kacho, 0, reach, 1],
    [fugetsu, 1, answers, -1],
  ] as const) {
    const joint = humanJointSlots(who.rig).hands[index]!
    const rest = joint.quaternion.clone()
    const direction = axis.clone().multiplyScalar(side)
    const mark = centre
      .clone()
      .addScaledVector(direction, -0.06 + 0.022 * squeeze)
      .add(v(0, 0.01 * side, 0))
    const fingers = handAt(who, index, {
      at: joint.getWorldPosition(v()).lerp(mark, amount),
      toward: palm
        .clone()
        .multiplyScalar(side)
        .add(v(0, -0.24, 0)),
      fingers: direction.clone().add(v(0, -0.38, 0)),
      pole: (side === 1 ? a : b)
        .clone()
        .addScaledVector(direction, -0.12)
        .add(v(0, -0.44, 0)),
    })
    joint.quaternion.copy(rest.slerp(joint.quaternion, amount))
    fingers?.pose('book', amount * (0.43 + 0.24 * squeeze))
  }
  return centre
}

function act(t: number, { kacho, fugetsu }: Sisters, mouthAt: MouthAt) {
  const nod = arc(t, [0.28, 0.6, 0.77, 1.1])
  const question = arc(t, [3.7, 4.25, 5.53, 6.46])
  const lean = arc(t, [5.63, 6.7, 13.89, 15.79])
  const glance = arc(t, [14.05, 14.46, 15.04, 15.82])
  fugetsu.root.position.x += 0.13 * arc(t, [4.8, 6.03, 7.06, 8.6])
  const alarm = arc(t, [7.0, 8.17, 14.47, 15.92])
  const courtSmile = arc(t, [14.92, 16.4, 17.43, 19.04])
  const greeting = arc(t, [16.62, 17.13, 17.62, 18.06])
  const takesHerHand = arc(t, [7.34, 8.08, 8.46, 9.12])
  kacho.head.rotation.y -= 0.79 * lean - 0.4 * glance + 0.37 * greeting
  kacho.head.rotation.x += 0.16 * lean - 0.3 * glance
  kacho.rig.figure.rotation.x += 0.079 * lean
  kacho.rig.figure.rotation.z -= 0.096 * lean
  kacho.rig.arms[1].rotation.x -= 0.27 * greeting
  humanJointSlots(kacho.rig).elbows[1].rotation.x -= 0.5 * greeting
  fugetsu.head.rotation.x += 0.075 * nod + 0.065 * alarm - 0.16 * glance
  fugetsu.head.rotation.x += 0.12 * takesHerHand
  fugetsu.head.rotation.y += 0.33 * question + 0.42 * lean - 1.12 * glance
  fugetsu.rig.figure.rotation.z += 0.044 * alarm
  const coverWhisper = arc(t, [5.92, 6.72, 13.68, 15.58])
  const cheek = kacho.head.localToWorld(v(0.095, -0.076, 0.129))
  const palm = v(-0.76, -0.05, 0.65).applyQuaternion(
    kacho.head.getWorldQuaternion(new THREE.Quaternion()),
  )
  touch(kacho, 1, {
    point: cheek,
    amount: 0.97 * coverWhisper,
    fingers: v(-0.21, 0.94, 0.08),
    palm,
    pole: kacho.root.localToWorld(v(0.28, 0.96, 0.31)),
    pose: 'relaxed',
  })
  face(kacho, {
    t: t + 20,
    smile: 0.5 + 0.18 * coverWhisper + 0.18 * greeting,
    mouth: mouthAt('kacho'),
    look: 0.32 - lean * 0.4 + glance * 0.65,
  })
  face(fugetsu, {
    t: t + 20.34,
    smile: 0.07 + 0.14 * nod - 0.07 * alarm + 0.56 * courtSmile,
    mouth: mouthAt('fugetsu'),
    look: 0.77 - 0.57 * ease(1.3, 2.3, t) + 0.54 * lean - 0.94 * glance - 0.29 * takesHerHand,
    details: {
      gazeY: -0.014 * takesHerHand - 0.006 * courtSmile,
      eye: 0.97 + 0.2 * alarm - 0.05 * courtSmile,
      browAsymmetry: 0.18 * courtSmile,
      sweat: 0.55 * alarm,
      mouthPress: 0.15 * courtSmile,
    },
  })
}

function makeEscort(scene: THREE.Scene) {
  const melody = performer({ id: 'melody', position: [12.29, 0, -15.61], heading: -0.68 })
  const guards = [
    performer({ id: 'royal-army-guard', position: [12.8, 0, -16.59], heading: -1.0 }),
    performer({ id: 'royal-army-guard', position: [12.83, 0, -14.76], heading: -1.48 }),
  ]
  scene.add(melody.root, ...guards.map((guard) => guard.root))
  const cameraProp = new THREE.Group()
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.11, 0.105),
    new THREE.MeshLambertMaterial({ color: 0x7c6b67 }),
  )
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.044, 0.027, 12),
    new THREE.MeshLambertMaterial({ color: 0x20222a }),
  )
  lens.rotation.z = Math.PI / 2
  lens.position.x = 0.102
  cameraProp.position.set(9.5, 2.28, -14.74)
  cameraProp.rotation.z = 0.24
  cameraProp.add(body, lens)
  scene.add(cameraProp)
  return { melody, guards }
}

function cameraFor(
  t: number,
  view: { camera: THREE.PerspectiveCamera; sisters: Sisters; melody: Performer },
  joined?: THREE.Vector3,
) {
  const {
    camera,
    sisters: { kacho, fugetsu },
    melody,
  } = view
  const k = kacho.head.getWorldPosition(v())
  const f = fugetsu.head.getWorldPosition(v())
  const center = k.clone().lerp(f, 0.5)
  if (t < 6) {
    camera.position.set(center.x - 1.48, 1.7, -15.95)
    camera.lookAt(center.clone().add(v(0.11, -0.29, 0)))
    camera.fov = 53
  } else if (t >= 6 && t < 14.66) {
    const turn = ease(6.0, 14.66, t)
    const reaction = ease(8.05, 11.25, t)
    camera.position.copy(center).add(v(0.76 + 0.13 * turn, 0.07, 0.9 - 0.13 * turn))
    camera.lookAt(
      center
        .clone()
        .lerp(f, 0.28 * reaction)
        .add(v(0, -0.065, 0)),
    )
    camera.fov = 43
  } else if (joined && t < 15.18) {
    camera.position.copy(f).add(v(0.55, 0.045, 0.78))
    camera.lookAt(f.clone().add(v(0, -0.05, 0)))
    camera.fov = 37
  } else if (t < 16.5) {
    camera.position.set(k.x + 0.92, 1.76, -16.22)
    camera.lookAt(f.clone().add(v(0.02, -0.035, -0.19)))
    camera.fov = 41
  } else {
    const transfer = ease(17.86, 19.21, t)
    const target = center
      .clone()
      .add(v(0.28, -0.12, 0))
      .lerp(melody.head.getWorldPosition(v()).add(v(0.02, -0.05, 0)), transfer)
    camera.position.set(12.57 - transfer * 0.86, 1.71 - transfer * 0.22, -14.81)
    camera.lookAt(target)
    camera.fov = 52 - transfer * 13
  }
  camera.updateProjectionMatrix()
}

export const passageCameraStart = 49 / 24

export type PassageCast = Sisters & { melody: Performer; guards: Performer[] }

export function passage(scene: THREE.Scene, sisters: Sisters, camera: THREE.PerspectiveCamera) {
  const { melody, guards } = makeEscort(scene)
  const lamp = new THREE.PointLight(0xffe0c4, 0, 8, 1.55)
  const bounce = new THREE.PointLight(0xbecdea, 0, 7, 1.65)
  lamp.position.set(9.63, 3.45, -15.35)
  bounce.position.set(12.84, 2.88, -15.48)
  scene.add(lamp, bounce)
  const play = (t: number, mouthAt: MouthAt) => {
    lamp.intensity = 18 * ease(1.3, 4.2, t)
    bounce.intensity = 14 * ease(4.1, 8.2, t)
    moveSisters(t, sisters)
    act(t, sisters, mouthAt)
    const joined = pact(t, sisters)
    melody.update(t + 7.2)
    guards.forEach((guard, i) => guard.update(t + 5.4 + i * 0.83))
    guards[1].root.position.z = -14.76
    guards[1].root.rotation.y = -1.48
    const hearing = ease(7.04, 7.58, t)
    const watching = ease(17.46, 18.56, t)
    melody.head.rotation.y -= 0.18 * hearing + 0.09 * watching
    melody.head.rotation.x += 0.06 * hearing - 0.14 * watching
    face(melody, { t: t + 0.71, look: -0.58 * hearing - 0.35 * watching })
    if (t >= passageCameraStart) cameraFor(t, { camera, sisters, melody }, joined)
  }
  return { play, cast: { ...sisters, melody, guards } }
}
