import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, face, type Performer } from './cast'
import { arc, type MouthAt } from './passage'
import type { ReunionTunnel } from './reunionTunnel'
import { aimDown, touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Twins = ReunionTunnel['twins']

export function reset(who: Performer, t: number) {
  who.update(t)
  for (const hand of humanJointSlots(who.rig).hands) {
    hand.rotation.set(0, 0, 0)
    humanHandRig(hand)?.pose('relaxed')
  }
}

export function settleLegs(
  who: Performer,
  weight: number,
  stance: { spread: number; trail: number },
) {
  const { knees, feet } = humanJointSlots(who.rig)
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const at = who.root.localToWorld(v(stance.spread * s, 0.087, -0.068 - 0.22 * i))
    aimDown(who.rig.legs[i]!, knees[i]!, { to: at, weight })
    const actual = knees[i]!.getWorldPosition(v())
    const tail = v(0.09 * s, 0.058, stance.trail).applyQuaternion(who.root.quaternion)
    aimDown(knees[i]!, feet[i]!, { to: actual.add(tail), weight })
  }
}

export function fugetsuMotion(t: number, who: Performer) {
  const lands = ease(5.47, 6.27, t)
  const turns = ease(5.96, 7.64, t)
  const sits = ease(7.44, 8.88, t)
  const leansIn = ease(11.18, 13.25, t)
  const rocksBack = ease(14.6, 15.57, t)
  const embraces = ease(15.67, 17.43, t)
  const breath = 0.01 * Math.sin((t - 14.2) * 4.1) * ease(15.5, 17.2, t)
  who.root.position.set(
    0.04 + 0.16 * sits - 0.052 * embraces,
    0.025,
    0.22 + 0.71 * lands + 0.32 * turns - 0.48 * leansIn + 0.48 * rocksBack - 0.05 * embraces,
  )
  who.root.rotation.y = Math.PI * turns + 0.12 * sits + 0.37 * embraces
  reset(who, t + 67.2)
  who.rig.figure.position.y -= 0.35 + 0.22 * lands + 0.05 * sits - 0.055 * embraces
  who.rig.figure.position.z -= 0.26 * (1 - turns)
  who.rig.figure.rotation.x += 0.91 * (1 - turns) + 0.26 * leansIn - 0.18 * rocksBack
  who.rig.figure.rotation.z += 0.067 + 0.185 * sits - 0.265 * embraces + breath
  who.head.rotation.x -= 0.72 * (1 - turns) + 0.14 * leansIn
  who.head.rotation.x += 0.074 + 0.14 * sits - 0.22 * embraces
  who.head.rotation.y += -0.63 * arc(t, [5.62, 6.02, 6.48, 7.17]) + 0.17 * embraces + 0.13 * sits
  who.rig.torso.position.y += breath
  settleLegs(who, 0.94 * ease(5.49, 5.95, t), { spread: 0.17, trail: -0.36 })
}

export function kachoMotion(t: number, who: Performer) {
  const appearsAgain = t > 13.49
  const arrives = ease(14.67, 16.88, t)
  const bows = arc(t, [14.82, 15.37, 15.81, 17.27])
  const drawsClose = ease(15.72, 17.7, t)
  const closing = ease(6.21, 7.73, t)
  who.root.visible = t < 7.69 || appearsAgain
  if (appearsAgain) who.root.position.set(0.035 - 0.145 * arrives, 0.022, -0.58 + 1.22 * arrives)
  else who.root.position.set(-0.035 - 0.089 * closing, 0.038, -0.53 + 0.13 * closing)
  who.root.rotation.y = 0.12 + 0.33 * drawsClose + 0.34 * closing * (1 - ease(8.1, 12, t))
  reset(who, t + 54.65)
  const clearsLintel = arc(t, [14.08, 14.44, 15.44, 16.09])
  who.rig.figure.position.y -= appearsAgain
    ? 0.44 + 0.09 * drawsClose + 0.32 * clearsLintel
    : 0.46 + 0.18 * closing
  who.rig.figure.position.z += 0.12 * bows
  who.rig.figure.rotation.x += 0.105 + 0.47 * bows + 0.115 * drawsClose
  who.rig.figure.rotation.z += -0.082 * drawsClose
  who.head.rotation.x -= 0.48 * bows + 0.092 * drawsClose
  who.head.rotation.y += 0.25 * drawsClose
  if (appearsAgain) {
    const crown = who.head.getWorldPosition(v()).y + 0.18
    who.rig.figure.position.y -= Math.max(0, crown - 0.77) * arc(t, [13.35, 13.5, 15.43, 16.02])
  }
  settleLegs(who, 0.96 * ease(14.8, 16.16, t), { spread: 0.15, trail: -0.36 })
}

function catchesHerself(t: number, who: Performer) {
  const { root, rig, head } = who
  const catches = ease(5.65, 6.04, t)
  const brakes = ease(5.65, 6.39, t)
  const looksBack = ease(6.42, 7.24, t)
  root.position.set(0.03, 0, 0.3 + 0.46 * brakes)
  root.rotation.y = -0.1 - 0.28 * looksBack
  reset(who, t + 67.2)

  const { knees, feet } = humanJointSlots(rig)
  const compression = arc(t, [5.82, 6.13, 6.22, 6.8])
  rig.figure.rotation.x = 1.12 + 0.16 * compression - 0.46 * looksBack
  rig.figure.rotation.z = -0.095 * catches + 0.15 * looksBack
  const hips = rig.legs[0].getWorldPosition(v()).lerp(rig.legs[1].getWorldPosition(v()), 0.5)
  rig.figure.position.add(
    root
      .worldToLocal(
        v(
          0.045 - 0.044 * looksBack,
          0.34 - 0.055 * catches + 0.025 * looksBack,
          0.3 + 0.43 * brakes,
        ),
      )
      .sub(root.worldToLocal(hips)),
  )
  head.rotation.x -= 0.73 - 0.31 * looksBack
  head.rotation.y -= 0.79 * looksBack

  for (const [i, hip] of rig.legs.entries()) {
    const s = i === 0 ? -1 : 1
    const down = ease(5.69 + 0.13 * i, 6.04 + 0.14 * i, t)
    const at = hip.getWorldPosition(v())
    const length = at.distanceTo(knees[i].getWorldPosition(v()))
    const kneeY = 0.086 + 0.065 * (1 - down)
    const reach = Math.sqrt(Math.max(0, length ** 2 - (at.y - kneeY) ** 2))
    const lower = v(0.08 * s - 0.1 * looksBack, 0, -0.81 + 0.91 * down).normalize()
    const mark = at.clone().addScaledVector(lower, reach)
    mark.y = kneeY
    aimDown(hip, knees[i], { to: mark, weight: 1 })
    const knee = knees[i].getWorldPosition(v())
    aimDown(knees[i], feet[i], { to: knee.clone().add(v(0.012 * s, -0.02, -0.36)), weight: 1 })
    const level = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), root.rotation.y)
    feet[i].quaternion.copy(
      feet[i].parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(level),
    )
  }

  for (const i of [0, 1]) {
    const s = i === 0 ? -1 : 1
    const palmsDown = ease(5.64 + 0.14 * i, 5.94 + 0.16 * i, t)
    touch(who, i, {
      point: v(0.035 + 0.235 * s, 0.056, 1.16 + 0.14 * i),
      amount: 0.999 * palmsDown,
      fingers: v(0.15 * s, -0.18, 0.98),
      palm: v(0.02 * s, -0.99, -0.08),
      pole: v(0.055 + s * 0.47, 0.24, 0.83 + 0.08 * i),
      pose: 'book',
    })
  }
}

function onFloor(t: number, fugetsu: Performer) {
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const engaged = arc(t, [5.43 + 0.16 * i, 5.57 + 0.21 * i, 6.46 + 0.35 * i, 7.15 + 1.59 * i])
    touch(fugetsu, i, {
      point: v(0.12 + s * 0.21, 0.074, 0.64 + 0.46 * i),
      amount: 0.98 * engaged,
      fingers: v(0.24 * s, -0.045, 0.96 - 1.3 * i),
      palm: v(0.01, -0.99, 0),
      pole: v(0.14 + s * 0.4, 0.32, 0.53 + 0.53 * i),
      pose: 'book',
    })
  }
}

function byTheDoor(
  t: number,
  { fugetsu, kacho }: Twins,
  { entry, reachesForDoor }: { entry: ReunionTunnel['entry']; reachesForDoor: boolean },
) {
  const reaches = arc(t, [6.49, 7.45, 12.34, 13.81])
  const triesAgain = ease(11.98, 12.74, t)
  touch(fugetsu, 1, {
    point: v(0.05 - 0.224 * triesAgain, 0.47 + 0.021 * triesAgain, 0.64 - 0.32 * triesAgain),
    amount: reachesForDoor ? 0.98 * reaches : 0,
    fingers: v(-0.47, 0.84, -0.14),
    palm: v(0.06, 0.08, -1),
    pole: v(-0.29, 0.34, 1.04),
    pose: 'book',
  })
  const edge = entry.leaf.localToWorld(v(-0.784, -0.025, 0.048))
  const roll = entry.leaf.getWorldQuaternion(new THREE.Quaternion())
  const grips = arc(t, [5.73, 6.46, 7.44, 7.73]) + arc(t, [13.63, 13.92, 14.83, 15.48])
  touch(kacho, 0, {
    point: edge.add(v(-0.015, -0.018, -0.012).applyQuaternion(roll)),
    amount: 0.99 * grips,
    fingers: v(0.73, 0.23, 0.53).applyQuaternion(roll),
    palm: v(-0.51, 0.12, 0.84).applyQuaternion(roll),
    pole: v(-0.37, 0.52, -0.44),
    pose: 'book',
  })
}

export function embrace(t: number, { kacho, fugetsu }: Twins, release = 0) {
  const kachoContact = ease(15.48, 16.83, t) * (1 - release)
  const fugetsuContact = ease(16.37, 17.98, t) * (1 - release)
  const fugetsuBack = fugetsu.rig.arms[0]!.getWorldPosition(v())
    .lerp(fugetsu.rig.arms[1]!.getWorldPosition(v()), 0.5)
    .add(v(0, -0.22, 0.21))
  const kachoBack = kacho.rig.arms[0]!.getWorldPosition(v())
    .lerp(kacho.rig.arms[1]!.getWorldPosition(v()), 0.5)
    .add(v(0, -0.24, -0.205))
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const onFugetsu = fugetsuBack.clone().add(v(0.115 * s, -0.086 * i, 0.026))
    const onKacho = kachoBack.clone().add(v(-0.12 * s, 0.084 * i, -0.012))
    touch(kacho, i, {
      point: onFugetsu,
      amount: 0.96 * kachoContact,
      fingers: v(-0.79 * s, -0.28, 0.17),
      palm: v(-0.12, -0.32, -0.91),
      pole: v(fugetsuBack.x + 0.37 * s, fugetsuBack.y - 0.08, fugetsuBack.z - 0.15),
      pose: 'book',
    })
    touch(fugetsu, i, {
      point: onKacho,
      amount: 0.99 * fugetsuContact,
      fingers: v(0.79 * s, -0.23, -0.09),
      palm: v(0.08, -0.19, 0.96),
      pole: v(kachoBack.x - 0.36 * s, kachoBack.y - 0.07, kachoBack.z + 0.15),
      pose: 'book',
    })
  }
}

export function poseReunion(
  t: number,
  stage: ReunionTunnel,
  { mouthAt, supportedEntry = false }: { mouthAt: MouthAt; supportedEntry?: boolean },
) {
  const { kacho, fugetsu } = stage.twins
  if (supportedEntry) catchesHerself(t, fugetsu)
  else {
    fugetsuMotion(t, fugetsu)
    onFloor(t, fugetsu)
  }
  kachoMotion(t, kacho)
  byTheDoor(t, stage.twins, { entry: stage.entry, reachesForDoor: !supportedEntry })
  embrace(t, stage.twins)
  const findsHer = ease(13.81, 16.5, t)
  const relents = ease(16.83, 19.13, t)
  const calls = arc(t, [9.44, 10.16, 13.44, 14.25])
  const seesHand = arc(t, [13.71, 14.04, 14.39, 15.22])
  const wink = arc(t, [14.44, 14.94, 15.2, 15.89])
  const recognition = arc(t, [14.51, 15.53, 18.6, 19.96])
  kacho.head.rotation.z += 0.14 * wink
  face(fugetsu, {
    t: t + 0.36,
    mouth: mouthAt('fugetsu'),
    look: -0.24 + 0.26 * findsHer,
    smile: 0.08 * relents,
    details: {
      eye: 0.95 + 0.25 * seesHand - 0.71 * relents,
      brow: 0.55 + 0.17 * calls - 0.31 * relents,
      frown: 0.29 - 0.21 * findsHer,
      mouthPress: 0.13 + 0.17 * relents,
      tears: 0.74 * recognition + 0.32 * calls,
      gazeY: -0.009 * calls,
    },
  })
  face(kacho, {
    t: t + 2.21,
    smile: 0.29 * findsHer + 0.64 * wink,
    details: {
      eye: 0.95 - 0.68 * relents - 0.46 * wink,
      eyeAsymmetry: -0.99 * wink,
      brow: 0.19 + 0.08 * relents,
      mouthPress: 0.1,
      mouthSkew: 0.34 * wink,
      sweat: 0.5 * wink,
    },
  })
}
