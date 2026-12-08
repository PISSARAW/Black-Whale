import * as THREE from 'three'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { humanHandRig } from '../../src/lib/tour/humanHandRig'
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

export function settleLegs(who: Performer, weight: number, stance: { spread: number; trail: number }) {
  const { knees, feet } = humanJointSlots(who.rig)
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const at = who.root.localToWorld(v(stance.spread * s, .087, -.068 - .22 * i))
    aimDown(who.rig.legs[i]!, knees[i]!, { to: at, weight })
    const actual = knees[i]!.getWorldPosition(v())
    const tail = v(.09 * s, .058, stance.trail).applyQuaternion(who.root.quaternion)
    aimDown(knees[i]!, feet[i]!, { to: actual.add(tail), weight })
  }
}

export function fugetsuMotion(t: number, who: Performer) {
  const lands = ease(5.47, 6.27, t)
  const turns = ease(5.96, 7.64, t)
  const sits = ease(7.44, 8.88, t)
  const leansIn = ease(11.18, 13.25, t)
  const rocksBack = ease(14.60, 15.57, t)
  const embraces = ease(15.67, 17.43, t)
  const breath = .010 * Math.sin((t - 14.2) * 4.1) * ease(15.5, 17.2, t)
  who.root.position.set(.04 + .16 * sits - .052 * embraces, .025, .22 + .71 * lands + .32 * turns - .48 * leansIn + .48 * rocksBack - .05 * embraces)
  who.root.rotation.y = Math.PI * turns + .12 * sits + .37 * embraces
  reset(who, t + 67.2)
  who.rig.figure.position.y -= .35 + .22 * lands + .05 * sits - .055 * embraces
  who.rig.figure.position.z -= .26 * (1 - turns)
  who.rig.figure.rotation.x += .91 * (1 - turns) + .26 * leansIn - .18 * rocksBack
  who.rig.figure.rotation.z += .067 + .185 * sits - .265 * embraces + breath
  who.head.rotation.x -= .72 * (1 - turns) + .14 * leansIn
  who.head.rotation.x += .074 + .14 * sits - .22 * embraces
  who.head.rotation.y += -.63 * arc(t, [5.62, 6.02, 6.48, 7.17]) + .17 * embraces + .13 * sits
  who.rig.torso.position.y += breath
  settleLegs(who, .94 * ease(5.49, 5.95, t), { spread: .17, trail: -.36 })
}

export function kachoMotion(t: number, who: Performer) {
  const appearsAgain = t > 13.49
  const arrives = ease(14.67, 16.88, t)
  const bows = arc(t, [14.82, 15.37, 15.81, 17.27])
  const drawsClose = ease(15.72, 17.70, t)
  const closing = ease(6.21, 7.73, t)
  who.root.visible = t < 7.69 || appearsAgain
  if (appearsAgain) who.root.position.set(.035 - .145 * arrives, .022, -.58 + 1.22 * arrives)
  else who.root.position.set(-.035 - .089 * closing, .038, -.53 + .13 * closing)
  who.root.rotation.y = .12 + .33 * drawsClose + .34 * closing * (1 - ease(8.1, 12, t))
  reset(who, t + 54.65)
  const clearsLintel = arc(t, [14.08, 14.44, 15.44, 16.09])
  who.rig.figure.position.y -= appearsAgain ? .44 + .09 * drawsClose + .32 * clearsLintel : .46 + .18 * closing
  who.rig.figure.position.z += .12 * bows
  who.rig.figure.rotation.x += .105 + .47 * bows + .115 * drawsClose
  who.rig.figure.rotation.z += -.082 * drawsClose
  who.head.rotation.x -= .48 * bows + .092 * drawsClose
  who.head.rotation.y += .25 * drawsClose
  if (appearsAgain) {
    const crown = who.head.getWorldPosition(v()).y + .18
    who.rig.figure.position.y -= Math.max(0, crown - .77) * arc(t, [13.35, 13.50, 15.43, 16.02])
  }
  settleLegs(who, .96 * ease(14.8, 16.16, t), { spread: .15, trail: -.36 })
}

function catchesHerself(t: number, who: Performer) {
  const { root, rig, head } = who
  const catches = ease(5.65, 6.04, t)
  const brakes = ease(5.65, 6.39, t)
  const looksBack = ease(6.42, 7.24, t)
  root.position.set(.03, 0, .30 + .46 * brakes)
  root.rotation.y = -.10 - .28 * looksBack
  reset(who, t + 67.2)

  const { knees, feet } = humanJointSlots(rig)
  const compression = arc(t, [5.82, 6.13, 6.22, 6.80])
  rig.figure.rotation.x = 1.12 + .16 * compression - .46 * looksBack
  rig.figure.rotation.z = -.095 * catches + .15 * looksBack
  const hips = rig.legs[0].getWorldPosition(v()).lerp(rig.legs[1].getWorldPosition(v()), .5)
  rig.figure.position.add(root.worldToLocal(v(.045 - .044 * looksBack,
    .34 - .055 * catches + .025 * looksBack, .30 + .43 * brakes)).sub(root.worldToLocal(hips)))
  head.rotation.x -= .73 - .31 * looksBack
  head.rotation.y -= .79 * looksBack

  for (const [i, hip] of rig.legs.entries()) {
    const s = i === 0 ? -1 : 1
    const down = ease(5.69 + .13 * i, 6.04 + .14 * i, t)
    const at = hip.getWorldPosition(v())
    const length = at.distanceTo(knees[i].getWorldPosition(v()))
    const kneeY = .086 + .065 * (1 - down)
    const reach = Math.sqrt(Math.max(0, length ** 2 - (at.y - kneeY) ** 2))
    const lower = v(.08 * s - .10 * looksBack, 0, -.81 + .91 * down).normalize()
    const mark = at.clone().addScaledVector(lower, reach)
    mark.y = kneeY
    aimDown(hip, knees[i], { to: mark, weight: 1 })
    const knee = knees[i].getWorldPosition(v())
    aimDown(knees[i], feet[i], { to: knee.clone().add(v(.012 * s, -.02, -.36)), weight: 1 })
    const level = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), root.rotation.y)
    feet[i].quaternion.copy(feet[i].parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(level))
  }

  for (const i of [0, 1]) {
    const s = i === 0 ? -1 : 1
    const palmsDown = ease(5.64 + .14 * i, 5.94 + .16 * i, t)
    touch(who, i, {
      point: v(.035 + .235 * s, .056, 1.16 + .14 * i),
      amount: .999 * palmsDown,
      fingers: v(.15 * s, -.18, .98),
      palm: v(.02 * s, -.99, -.08),
      pole: v(.055 + s * .47, .24, .83 + .08 * i),
      pose: 'book',
    })
  }
}

function onFloor(t: number, fugetsu: Performer) {
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const engaged = arc(t, [5.43 + .16 * i, 5.57 + .21 * i, 6.46 + .35 * i, 7.15 + 1.59 * i])
    touch(fugetsu, i, {
      point: v(.12 + s * .21, .074, .64 + .46 * i),
      amount: .98 * engaged,
      fingers: v(.24 * s, -.045, .96 - 1.3 * i),
      palm: v(.01, -.99, 0),
      pole: v(.14 + s * .40, .32, .53 + .53 * i),
      pose: 'book',
    })
  }
}

function byTheDoor(t: number, { fugetsu, kacho }: Twins, entry: ReunionTunnel['entry'], reachesForDoor: boolean) {
  const reaches = arc(t, [6.49, 7.45, 12.34, 13.81])
  const triesAgain = ease(11.98, 12.74, t)
  touch(fugetsu, 1, {
    point: v(.05 - .224 * triesAgain, .47 + .021 * triesAgain, .64 - .32 * triesAgain),
    amount: reachesForDoor ? .98 * reaches : 0,
    fingers: v(-.47, .84, -.14),
    palm: v(.06, .08, -1),
    pole: v(-.29, .34, 1.04),
    pose: 'book',
  })
  const edge = entry.leaf.localToWorld(v(-.784, -.025, .048))
  const roll = entry.leaf.getWorldQuaternion(new THREE.Quaternion())
  const grips = arc(t, [5.73, 6.46, 7.44, 7.73]) + arc(t, [13.63, 13.92, 14.83, 15.48])
  touch(kacho, 0, {
    point: edge.add(v(-.015, -.018, -.012).applyQuaternion(roll)),
    amount: .99 * grips,
    fingers: v(.73, .23, .53).applyQuaternion(roll),
    palm: v(-.51, .12, .84).applyQuaternion(roll),
    pole: v(-.37, .52, -.44),
    pose: 'book',
  })
}

export function embrace(t: number, { kacho, fugetsu }: Twins, release = 0) {
  const kachoContact = ease(15.48, 16.83, t) * (1 - release)
  const fugetsuContact = ease(16.37, 17.98, t) * (1 - release)
  const fugetsuBack = fugetsu.rig.arms[0]!.getWorldPosition(v())
    .lerp(fugetsu.rig.arms[1]!.getWorldPosition(v()), .5).add(v(0, -.22, .21))
  const kachoBack = kacho.rig.arms[0]!.getWorldPosition(v())
    .lerp(kacho.rig.arms[1]!.getWorldPosition(v()), .5).add(v(0, -.24, -.205))
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const onFugetsu = fugetsuBack.clone().add(v(.115 * s, -.086 * i, .026))
    const onKacho = kachoBack.clone().add(v(-.120 * s, .084 * i, -.012))
    touch(kacho, i, {
      point: onFugetsu,
      amount: .96 * kachoContact,
      fingers: v(-.79 * s, -.28, .17),
      palm: v(-.12, -.32, -.91),
      pole: v(fugetsuBack.x + .37 * s, fugetsuBack.y - .08, fugetsuBack.z - .15),
      pose: 'book',
    })
    touch(fugetsu, i, {
      point: onKacho,
      amount: .99 * fugetsuContact,
      fingers: v(.79 * s, -.23, -.09),
      palm: v(.08, -.19, .96),
      pole: v(kachoBack.x - .36 * s, kachoBack.y - .07, kachoBack.z + .15),
      pose: 'book',
    })
  }
}

export function poseReunion(t: number, stage: ReunionTunnel, mouthAt: MouthAt, supportedEntry = false) {
  const { kacho, fugetsu } = stage.twins
  if (supportedEntry) catchesHerself(t, fugetsu)
  else {
    fugetsuMotion(t, fugetsu)
    onFloor(t, fugetsu)
  }
  kachoMotion(t, kacho)
  byTheDoor(t, stage.twins, stage.entry, !supportedEntry)
  embrace(t, stage.twins)
  const findsHer = ease(13.81, 16.50, t)
  const relents = ease(16.83, 19.13, t)
  const calls = arc(t, [9.44, 10.16, 13.44, 14.25])
  const seesHand = arc(t, [13.71, 14.04, 14.39, 15.22])
  const wink = arc(t, [14.44, 14.94, 15.20, 15.89])
  const recognition = arc(t, [14.51, 15.53, 18.60, 19.96])
  kacho.head.rotation.z += .14 * wink
  face(fugetsu, {
    t: t + .36,
    mouth: mouthAt('fugetsu'),
    look: -.24 + .26 * findsHer,
    smile: .08 * relents,
    details: { eye: .95 + .25 * seesHand - .71 * relents, brow: .55 + .17 * calls - .31 * relents,
      frown: .29 - .21 * findsHer, mouthPress: .13 + .17 * relents, tears: .74 * recognition + .32 * calls,
      gazeY: -.009 * calls },
  })
  face(kacho, {
    t: t + 2.21,
    smile: .29 * findsHer + .64 * wink,
    details: { eye: .95 - .68 * relents - .46 * wink, eyeAsymmetry: -.99 * wink, brow: .19 + .08 * relents,
      mouthPress: .10, mouthSkew: .34 * wink, sweat: .50 * wink },
  })
}
