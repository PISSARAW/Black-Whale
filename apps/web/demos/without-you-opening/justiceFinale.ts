import { plantSeatedShoes } from './physicalContact'
import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { contactShadow } from '../../src/lib/tour/contactShadow'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { ease, face, performer, rising, type Performer } from './cast'
import { wingStage } from './justiceEnding'
import { duration, fps } from './justiceFinaleScore.json'
import {
  bashoVisit, benjaminEntry, benjaminVisit, envelope, interviews, kurapikaLetter,
  lit, luzurusVisit, otherVisit, point as v, strategy,
} from './justiceFinaleSets'
import { poseJusticeAssent } from './justiceAssent'
import { arc, progress, walk, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { touch } from './wormMotion'

const halfTurn = Math.PI
const lastFrame = duration - 1 / fps

function frame(camera: THREE.PerspectiveCamera, position: THREE.Vector3, target: THREE.Vector3, fov: number) {
  camera.position.copy(position)
  camera.up.set(0, 1, 0)
  camera.lookAt(target)
  camera.fov = fov
  camera.updateProjectionMatrix()
}

const eyes = (actor: Performer, drop = .065) => actor.head.getWorldPosition(v()).add(v(0, -drop, 0))
const grip = (actor: Performer, side: number) => humanJointSlots(actor.rig).hands[side]!.localToWorld(v(0, -.067, .016))

function looks(actor: Performer, speaker: string, mouthAt: MouthAt, t: number, brow = .36, look = 0) {
  face(actor, { t, look, mouth: mouthAt(speaker), details: { brow, mouthPress: .13 } })
}

function reach(actor: Performer, side: number, target: THREE.Vector3, amount: number, toward = -1) {
  touch(actor, side, {
    point: target,
    amount,
    fingers: v(.13, -.15, toward * .97),
    palm: v(.03, -.97, .16),
    pole: actor.root.localToWorld(v(side === 0 ? -.43 : .43, .81, .19)),
    pose: 'book',
  })
}

function seatDress(actor: Performer) {
  const skirt = actor.rig.figure.getObjectByName('court-gown')
  if (!(skirt instanceof THREE.Mesh)) return
  const geometry = skirt.geometry.clone()
  const vertices = geometry.getAttribute('position')
  geometry.computeBoundingBox()
  const hem = geometry.boundingBox!.min.y
  const waist = geometry.boundingBox!.max.y
  const seat = actor.rig.figure.worldToLocal(v(1.60, .525, 1.68)).y
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i)
    const z = vertices.getZ(i)
    const fold = 1 - ease(hem, waist * .94, y)
    const lap = ease(-.035, .16, z)
    const front = z + .27 * lap * fold
    const drop = .18 * ease(.26, .36, front)
    vertices.setXYZ(i, vertices.getX(i), Math.max(y, seat + .007 - drop), front)
  }
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  skirt.geometry = geometry
}

function interview(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof interviews>, mouthAt: MouthAt) {
  const { melody, zhang, vantine, guard, attorney, observer, coin } = stage
  const arrives = progress(t, [0, 6.96, 1.16])
  const takesSeat = ease(5.84, 7.82, t)
  const withVantine = t >= 28
  const visitor = withVantine ? vantine : zhang
  for (const [i, actor] of [melody, zhang, vantine, guard, attorney, observer].entries()) reset(actor, t + .31 * i)
  melody.root.position.set(-1.83 + 1.83 * arrives, .17 * takesSeat, 1.90 - .91 * arrives)
  melody.root.rotation.y = 1.91 + 1.23 * ease(4.37, 6.83, t)
  walk(melody, 1.99 * arrives, arc(t, [-.4, .44, 5.2, 5.92]))
  rising(melody, 1 - takesSeat, [0, 1])
  zhang.root.visible = !withVantine
  vantine.root.visible = withVantine
  guard.root.visible = t < 8
  const puzzled = arc(t, [48.4, 49.33, 50.61, 52.6])
  visitor.head.rotation.x += .095 * puzzled
  visitor.head.rotation.z += .083 * puzzled
  const studies = arc(t, [17.36, 18.8, 23.33, 25.83])
  const considers = arc(t, [31.4, 32.8, 34.8, 36.1])
  const tests = ease(44.9, 47.8, t)
  melody.head.rotation.x += .17 * studies + .20 * considers - .086 * tests
  melody.head.rotation.y += .24 * arc(t, [20.06, 20.81, 21.94, 23.18]) + .13 * tests
  melody.rig.figure.rotation.x += .088 * tests
  looks(melody, 'melody', mouthAt, t, .40 + .16 * considers + .18 * tests, -.28 * studies + .25 * tests)
  looks(zhang, 'zhang', mouthAt, t + .7, .25)
  face(vantine, { t: t + 1, mouth: mouthAt('vantine'), details: {
    brow: .35 - .24 * puzzled, browAsymmetry: -.14 * puzzled, lift: .007 * puzzled, mouthPress: .10,
  } })
  looks(guard, 'guard', mouthAt, t + .6)
  looks(attorney, 'attorney', mouthAt, t + .13)
  looks(observer, 'observer', mouthAt, t + .96)

  const offers = ease(17.20, 19.46, t)
  const accepts = ease(22.43, 25.13, t)
  coin.visible = t >= 17 && t < 27
  coin.position.set(-.15 + .32 * offers - .28 * accepts, .857 + .105 * (1 - offers) + .111 * accepts, -.46 + .54 * offers + .60 * accepts)
  coin.rotation.z = .23 * (1 - offers) - .28 * accepts
  reach(zhang, 0, coin.position.clone().add(v(-.027, .02, -.025)),
    arc(t, [16.8, 17.38, 19.41, 20.12]), 1)
  reach(melody, 0, coin.position.clone().add(v(.025, .022, .023)),
    arc(t, [21.98, 23.44, 25.06, 26.46]))

  if (t < 8) {
    frame(c, v(-1.91 + 1.08 * arrives, 1.57, 2.61 - .22 * arrives),
      eyes(melody, .22).lerp(v(-.13, 1.15, -.34), .42), 53)
  } else if (t < 17) {
    if (t > 12.42 && t < 13.90) frame(c, v(.83, 1.44, -.19), eyes(melody), 38)
    else frame(c, v(.65, 1.46, .95), eyes(zhang, .11), 43)
  } else if (t < 23) {
    frame(c, v(.48, 1.16, .39), coin.position, 41)
  } else if (t < 28) {
    frame(c, v(.75, 1.46, -.23), eyes(melody), 35)
  } else if (t < 36) {
    if (t < 32) frame(c, v(.79, 1.55, 1.13), eyes(vantine, .15), 46)
    else frame(c, v(.78, 1.42, -.25), eyes(melody, .052), 33)
  } else if (t < 46) {
    if (t >= 39.9 && t < 43.65) frame(c, v(.54, 1.48, .93), eyes(vantine), 40)
    else frame(c, v(.83, 1.46, -.16), eyes(melody), 37)
  } else if (t < 52.5) {
    if (t < 49.15) frame(c, v(.76, 1.44, -.22), eyes(melody, .051), 32)
    else frame(c, v(.54, 1.48, .94), eyes(vantine, .065), 36)
  } else {
    const closesIn = ease(52.5, 57.9, t)
    frame(c, v(.73 - .085 * closesIn, 1.43, -.16 + .045 * closesIn), eyes(melody, .032), 35 - 2 * closesIn)
  }
}

function discussions(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof strategy>, mouthAt: MouthAt) {
  const { kacho, kaiser, melody, phone } = stage
  poseJusticeAssent(16.5 + t / 12, stage, mouthAt)
  const morning = t >= 83 && t < 134
  const showing = arc(t, [82.8, 83.6, 98.61, 102.3])
  kacho.root.visible = t >= 83
  kaiser.root.visible = t < 83 || t >= 109
  if ((t >= 109 && t < 131) || (t >= 201 && t < 212)) {
    plantSeatedShoes(kacho)
    stage.shadeKacho()
  }
  phone.visible = morning && t < 101
  phone.position.set(1.26 - .047 * showing, .86 + .24 * showing, 1.32 - .04 * showing)
  phone.rotation.set(-.27 + .12 * showing, -.25, .08)
  const indicates = arc(t, [85.2, 86.02, 87.28, 88.4])
  const holding = ease(82.72, 83.07, t) * (1 - ease(98.75, 101.1, t))
  const phoneRotation = phone.getWorldQuaternion(new THREE.Quaternion())
  touch(kacho, 0, { point: phone.localToWorld(v(-.063, -.077, .009)), amount: .99 * holding,
    fingers: v(.33, .94, -.11).applyQuaternion(phoneRotation),
    palm: v(.31, -.10, -.94).applyQuaternion(phoneRotation),
    pole: kacho.root.localToWorld(v(-.42, .79, -.06)), pose: 'book' })
  touch(kacho, 1, { point: phone.localToWorld(v(.082 - .010 * indicates, -.09 + .049 * indicates, .035)),
    amount: showing * (.71 + .28 * indicates), fingers: v(-.68, .69, -.13).applyQuaternion(phoneRotation),
    palm: v(-.65, -.34, -.67).applyQuaternion(phoneRotation),
    pole: kacho.root.localToWorld(v(.39, .84, -.10)), pose: 'point' })
  const remembers = arc(t, [91, 94.9, 97, 100.4])
  const turns = ease(108.55, 111.5, t)
  const followsKacho = arc(t, [117.2, 118.25, 121.55, 122.32])
  const addsCondition = arc(t, [121.69, 122.31, 124.55, 125.84])
  melody.head.rotation.y += .31 * followsKacho - .21 * addsCondition
  melody.head.rotation.x += .07 * followsKacho - .055 * addsCondition
  kacho.head.rotation.y -= .13 * addsCondition
  kaiser.head.rotation.x -= .067 * addsCondition
  melody.head.rotation.x += .105 * showing - .075 * remembers
  melody.head.rotation.y += .44 * showing
  const fear = arc(t, [90.78, 92.4, 97.7, 100.6])
  kacho.head.rotation.x += .087 * showing - .15 * fear
  kacho.head.rotation.y += .17 * showing - .28 * turns + .29 * fear
  kaiser.head.rotation.y += .23 * turns
  looks(melody, 'melody', mouthAt, t, .52 + .10 * remembers)
  face(kacho, { t: t + .93, mouth: mouthAt('kacho'), look: .49 * fear,
    details: { brow: .44 + .13 * showing - .40 * fear, eye: .96 + .20 * fear,
      lift: .009 * fear, mouthPress: .13, sweat: .65 * fear } })
  looks(kaiser, 'kaiser', mouthAt, t + 1.18, .39)

  discussionShot(t, c, stage)
}

function discussionShot(t: number, c: THREE.PerspectiveCamera, { kacho, kaiser, melody, phone }: ReturnType<typeof strategy>) {
  if (t < 67) frame(c, v(-2.48, 1.26, 2.13), eyes(melody).lerp(eyes(kaiser), .52), 47)
  else if (t < 75) frame(c, v(-.66, 1.37, .92), eyes(kaiser), 42)
  else if (t < 83) frame(c, v(-.79, 1.30, .84), eyes(melody, .025), 35)
  else if (t < 86.95) {
    const centers = ease(83.05, 85.41, t)
    const screen = phone.localToWorld(v(.003, .014, .01))
    frame(c, phone.localToWorld(v(-.064 + .019 * centers, .098 - .061 * centers, .315 - .041 * centers)),
      screen, 41 - 5 * centers)
  }
  else if (t < 89) frame(c, v(-.82, 1.37, .93), eyes(melody, .07), 40)
  else if (t < 91) frame(c, phone.localToWorld(v(.062, .115, .425)), phone.position.clone().lerp(eyes(kacho, .16), .22), 42)
  else if (t >= 92.0 && t < 93.8) frame(c, v(.75, 1.3, .73), eyes(kacho, .04), 37)
  else if (t >= 96.48 && t < 99.96) frame(c, phone.position.clone().add(v(-.22, .18, .45)), phone.position, 36)
  else if (t < 101) frame(c, v(-.79, 1.31, .85), eyes(melody, .04), 36)
  else if (t < 102.65) frame(c, v(.75, 1.3, .73), eyes(kacho, .04), 37)
  else if (t < 106.65) frame(c, v(-.87, 1.32, .91), eyes(melody, .074), 41)
  else if (t < 109) frame(c, v(.75, 1.3, .73), eyes(kacho, .04), 37)
  else if (t < 113.5) frame(c, v(1.11, 1.33, .50), eyes(kacho, .066), 40)
  else if (t < 117.3) frame(c, v(-.84, 1.35, .91), eyes(melody, .066), 41)
  else if (t < 120.45) frame(c, v(1.11, 1.34, .48), eyes(kacho, .080), 42)
  else if (t < 122.15) frame(c, v(-.75, 1.41, .96), eyes(kaiser, .076), 42)
  else if (t < 126) frame(c, v(-.82, 1.34, .92), eyes(melody, .061), 39)
  else if (t < 201) frame(c, v(-.66, 1.39, .97), eyes(kaiser, .085), 42)
  else if (t < 201.72 || t >= 210.24)
    frame(c, v(-1.96, 1.49, .47), eyes(kaiser, .20).lerp(eyes(kacho, .27), .54), 54)
  else if (t < 205.10) frame(c, v(-.64, 1.40, .88), eyes(kaiser, .12), 42)
  else frame(c, v(-.78, 1.33, .85), eyes(melody, .09), 43)
}

function arrivalAtBenjamin(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof benjaminEntry>, mouthAt: MouthAt) {
  const { fugetsu, kaiser, butch } = stage
  const step = progress(t, [133.5, 138.24, 1.0])
  for (const actor of [fugetsu, kaiser, butch]) reset(actor, t)
  fugetsu.root.position.z = -1.61 + .87 * step
  kaiser.root.position.z = -1.21 + .91 * step
  walk(fugetsu, .87 * step, arc(t, [134, 134.7, 137.42, 138.24]))
  walk(kaiser, .91 * step, arc(t, [134, 134.69, 137.48, 138.37]))
  looks(kaiser, 'kaiser', mouthAt, t, .37)
  looks(fugetsu, 'fugetsu', mouthAt, t + .50, .45)
  looks(butch, 'butch', mouthAt, t + 1.1)
  lockedShot(c, { from: [-1.15, 1.51, -1.67], at: eyes(butch, .19), fov: 51 })
}

type Visit = ReturnType<typeof benjaminVisit>

function delivery(t: number, stage: Pick<Visit, 'prince' | 'fugetsu' | 'letter'>, times: [number, number, number, number], reachFactor = 1) {
  const { prince, fugetsu, letter } = stage
  const [start, extend, receives, down] = times
  const offered = ease(start, extend, t)
  const taken = ease(extend, receives, t)
  const lowers = ease(receives, down, t)
  const from = fugetsu.root.localToWorld(v(-.12, .94, .24))
  const centre = from.clone().lerp(prince.root.localToWorld(v(.10, 1.01, .24)), .53)
  const reading = prince.root.localToWorld(v(.12, 1.02, .25))
  letter.position.copy(from.lerp(centre, offered).lerp(reading, taken))
  letter.position.y -= .069 * lowers
  letter.rotation.set(-1.12 + .83 * taken, .32 * (1 - taken), .13 + .12 * taken)
  reach(fugetsu, 0, letter.position.clone().add(v(.055, -.01, 0)), reachFactor * (1 - taken) * (.67 + .29 * offered))
  reach(prince, 1, letter.position.clone().add(v(-.057, -.04, -.013)), reachFactor * taken)
  prince.head.rotation.x += .18 * taken
  fugetsu.head.rotation.x += .085 * offered
}

function benjamin(t: number, c: THREE.PerspectiveCamera, stage: Visit, mouthAt: MouthAt) {
  const { prince, fugetsu, kaiser } = stage
  for (const actor of [prince, fugetsu, kaiser]) reset(actor, t)
  const approach = progress(t, [142, 146.37, .98])
  fugetsu.root.position.set(1.57 - .71 * approach, 0, 1.37 - .58 * approach)
  walk(fugetsu, .92 * approach, arc(t, [142, 142.6, 145.72, 146.40]))
  delivery(t, stage, [145.10, 146.65, 148.23, 150.06])
  const offer = arc(t, [145.20, 146.36, 147.30, 147.85])
  const accept = arc(t, [146.52, 147.16, 148.36, 149.25])
  reach(fugetsu, 0, stage.letter.position.clone().add(v(.070, -.010, .018)), .94 * offer)
  reach(prince, 1, stage.letter.position.clone().add(v(-.068, -.027, -.022)), .97 * accept)
  const assesses = arc(t, [141.8, 143.1, 144.1, 145.53])
  const tired = arc(t, [144.6, 146.35, 148.74, 151.14])
  prince.head.rotation.x += .071 * assesses
  fugetsu.rig.figure.rotation.x += .069 * tired
  fugetsu.head.rotation.x += .075 * tired
  face(prince, { t: t + .65, mouth: mouthAt('benjamin'), look: .52 * assesses,
    details: { brow: .51 + .19 * assesses, gazeY: -.013 * assesses } })
  face(fugetsu, { t: t + .33, mouth: mouthAt('fugetsu'),
    details: { brow: .44, eye: .92 - .18 * tired, pallor: .22, mouthPress: .10 } })
  looks(kaiser, 'kaiser', mouthAt, t + .87, .37)
  if (t < 146.47) lockedShot(c, { from: [-.99, 1.58, 1.33], at: eyes(prince, .20).lerp(eyes(fugetsu, .19), .46), fov: 52 })
  else if (t < 148.32) {
    const focus = stage.letter.position.clone()
      .lerp(grip(fugetsu, 0).lerp(grip(prince, 1), .5), .21)
    frame(c, focus.clone().add(v(.16, .43, .72)), focus, 32)
  }
  else if (t < 157.9) lockedShot(c, { from: [.94, 1.43, 1.38], at: eyes(prince), fov: 38 })
  else frame(c, v(.67, 1.59, .51), eyes(kaiser), 44)
}

function montage(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof otherVisit>) {
  const { prince, fugetsu, letter } = stage
  reset(prince, t)
  reset(fugetsu, t + .4)
  const start = t < 163 ? 160 : 163.25
  delivery(t, stage, [start, start + .67, start + 1.89, start + 2.70])
  face(prince, { t, details: { brow: .29 } })
  face(fugetsu, { t, details: { brow: .44, eye: .82 } })
  if (t < 163) lockedShot(c, { from: [.69, 1.55, 1.95], at: eyes(prince, .29), fov: 46 })
  else frame(c, v(.60, 1.31, 1.66), letter.position.clone().lerp(eyes(prince, .14), .36), 38)
}

function luzurus(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof luzurusVisit>, mouthAt: MouthAt) {
  const { prince, fugetsu, kaiser, letter } = stage
  for (const actor of [prince, fugetsu, kaiser]) reset(actor, t)
  delivery(t, stage, [167.36, 169.35, 171.82, 173.5], .89)
  const givesBack = ease(182.43, 184.6, t)
  const turned = v(.68, .98, .87).lerp(v(1.14, 1.12, .98), givesBack)
  if (t > 182.4) {
    letter.position.lerp(turned, givesBack)
    reach(kaiser, 0, letter.position.clone().add(v(.03, -.028, .022)), givesBack * .91)
    reach(prince, 1, letter.position.clone().add(v(-.04, -.024, -.015)), (1 - givesBack) * .86)
    letter.position.copy(grip(prince, 1).lerp(grip(kaiser, 0), givesBack))
  }
  prince.root.rotation.y = -halfTurn / 2 - .68 * ease(166.1, 168.72, t)
  prince.head.rotation.y += 1.35 * ease(166, 169.85, t) - .39 * givesBack
  prince.rig.figure.rotation.z += .10 * arc(t, [166.33, 168.51, 171.23, 173.06])
  looks(prince, 'luzurus', mouthAt, t + .41, .33 + .14 * givesBack)
  looks(fugetsu, 'fugetsu', mouthAt, t + .90, .43)
  looks(kaiser, 'kaiser', mouthAt, t + 1.5, .37)
  if (t < 174) lockedShot(c, { from: [-1.19, 1.58, -.86], at: eyes(prince).lerp(eyes(fugetsu), .36), fov: 46 })
  else if (t >= 183.1) frame(c, v(.83, 1.35, -.75), letter.position.clone().lerp(eyes(kaiser, .25), .22), 43)
  else if (t < 177) lockedShot(c, { from: [.66, 1.38, .08], at: eyes(fugetsu, .045), fov: 41 })
  else lockedShot(c, { from: [-1.23, 1.38, .43], at: eyes(prince, .04), fov: 41 })
}

function basho(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof bashoVisit>, mouthAt: MouthAt) {
  const { fugetsu, kaiser, basho, charm } = stage
  for (const actor of [fugetsu, kaiser, basho]) reset(actor, t)
  const step = progress(t, [185.75, 190.61, 1.0])
  const closing = arc(t, [193.62, 195.18, 196.22, 197.16])
  fugetsu.root.position.x = -.36 + 1.22 * step + .086 * closing
  kaiser.root.position.x = .43 + .76 * step
  kaiser.root.position.z = -.30 - .26 * ease(190.61, 193.65, t)
  basho.root.position.x = 2.16 - .43 * ease(192.22, 194.41, t) - .070 * closing
  walk(fugetsu, 1.13 * step, arc(t, [186, 186.55, 189.85, 190.64]))
  walk(kaiser, .76 * step, arc(t, [186, 186.51, 189.65, 190.65]))
  const thanks = ease(197.24, 198.38, t)
  const seesCharm = arc(t, [193.94, 194.91, 196.80, 197.80])
  fugetsu.head.rotation.x += .092 + .105 * seesCharm - .15 * thanks
  fugetsu.head.rotation.y -= .43 * thanks
  kaiser.head.rotation.y = -.54
  basho.head.rotation.y = -.24
  face(fugetsu, { t, mouth: mouthAt('fugetsu'), look: -.22 * thanks, smile: .24 * thanks,
    details: { brow: .43 - .19 * thanks, gazeY: .005 * thanks - .014 * seesCharm, mouthPress: .08, eye: .87 + .09 * thanks, pallor: .17 } })
  looks(kaiser, 'kaiser', mouthAt, t + .42, .46)
  looks(basho, 'basho', mouthAt, t + .95, .37)
  const offered = ease(194.0, 195.19, t)
  const lowered = ease(196.15, 197.14, t)
  const replaces = ease(195.70, 196.0, t)
  const meeting = v(1.25, 1.075, .03)
  const giver = meeting.clone().add(v(-.074, 0, -.017)).lerp(v(1.53, 1.015, .18), 1 - offered)
  const recipient = meeting.clone().add(v(.085, .025, .015)).lerp(v(.99, .98, -.04), lowered)
  const giverFingers = v(-.84, -.32, -.43)
  const recipientFingers = v(.84, -.28, .46)
  touch(basho, 1, { point: giver.clone().addScaledVector(giverFingers, -.062),
    amount: arc(t, [193.22, 194.0, 195.92, 196.83]), fingers: giverFingers,
    palm: v(-.25, -.96, .09), pole: v(1.73, .91, .54), pose: 'book' })
  touch(fugetsu, 0, { point: recipient.clone().addScaledVector(recipientFingers, -.062),
    amount: ease(194.74, 195.75, t), fingers: recipientFingers,
    palm: v(.22, -.97, .06), pole: v(.79, .88, .23), pose: 'book' })
  charm.visible = t >= 194
  charm.rotation.set(-.21 + .27 * lowered, .15, -.15 + .23 * lowered)
  charm.position.copy(grip(basho, 1).add(v(-.010, -.049, -.004))
    .lerp(grip(fugetsu, 0).add(v(.014, -.049, -.004)), replaces))
  if (t < 194) frame(c, v(-.53 + .31 * step, 1.53, .68), eyes(fugetsu, .16).lerp(eyes(basho, .13), .49), 50)
  else if (t < 197.3) {
    const attention = ease(194, 195.51, t)
    const focus = charm.position.clone().lerp(grip(basho, 1).lerp(grip(fugetsu, 0), .5), .29)
    frame(c, focus.clone().add(v(-.15 + .063 * attention, .29, .55 - .11 * attention)),
      focus.add(v(0, .009, 0)), 42 - 9 * attention)
  }
  else frame(c, v(1.56, 1.36, .71), eyes(fugetsu, .065), 33)
}

function reply(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof kurapikaLetter>, mouthAt: MouthAt) {
  const { kurapika, oito, letter } = stage
  reset(kurapika, t)
  reset(oito, t + .31)
  const lowers = ease(229.28, 231.72, t)
  const steadies = ease(221.04, 222.03, t)
  letter.position.set(.058, 1.033 - .13 * lowers + .012 * steadies, 1.132 - .055 * lowers)
  letter.rotation.set(-.28 - .91 * lowers, halfTurn + .28, -.10 + .057 * steadies)
  for (const side of [0, 1]) {
    const edge = side === 0 ? -1 : 1
    touch(kurapika, side, {
      point: letter.localToWorld(v(edge * .112, -.055, -.018)),
      amount: .99,
      fingers: v(edge * .80, .29, -.38),
      palm: v(edge * .27, -.04, -.96),
      pole: kurapika.root.localToWorld(v(edge * .36, .81, .19)),
      pose: 'book',
    })
  }
  kurapika.head.rotation.x += .16 * (1 - lowers)
  oito.head.rotation.y -= .29 * lowers
  looks(kurapika, 'kurapika', mouthAt, t + .16, .41)
  looks(oito, 'oito', mouthAt, t + .84, .37)
  if (t < 222.08) frame(c, v(-.24, 1.40, .57), letter.position.clone().add(v(.018, .031, 0)), 37)
  else frame(c, v(-.45, 1.50, -.72), eyes(kurapika).lerp(eyes(oito), .45), 51)
}

function vigilStage() {
  const stage = wingStage()
  stage.portal.door.visible = false
  stage.remote.visible = false
  stage.steiner.root.visible = false
  const melody = performer({ id: 'melody', position: [2.3, 0, -.33], heading: -1.33 })
  stage.scene.add(melody.root)
  lit(stage.scene, 0xe5cdd3, [.95, 2.35, .98], 6)
  const handShadow = contactShadow(THREE, { radius: .23, squash: .55, strength: .30 })
  stage.scene.add(handShadow)
  lit(stage.scene, 0xc4d2f6, [.50, 1.49, -.47], 2.7)
  return { ...stage, melody, handShadow }
}

function bedsideHands(t: number, stage: ReturnType<typeof vigilStage>) {
  const { fugetsu, kacho, handShadow } = stage
  const joins = ease(260.65, 264.30, t)
  const settles = ease(264.42, 265.40, t)
  const resting = v(.66, .588, .125)
  const beside = resting.clone().add(v(.106 - .045 * settles, .023 - .011 * settles, -.034 + .042 * settles))
  touch(fugetsu, 0, {
    point: resting,
    amount: .99,
    fingers: v(.06, .03, -.99),
    palm: v(.018, -.98, -.14),
    pole: v(.78, .62, .37),
    pose: 'relaxed',
  })
  kacho.rig.figure.position.y -= .24 * joins
  kacho.rig.figure.rotation.x += .24 * joins
  kacho.rig.legs.forEach((leg, i) => {
    leg.rotation.x -= .45 * joins
    kacho.rig.knees[i].rotation.x += .69 * joins
  })
  touch(kacho, 0, {
    point: beside,
    amount: .98 * joins,
    fingers: v(-.66 - .23 * settles, -.065, -.75 + .38 * settles),
    palm: v(.025, -.98, .10),
    pole: kacho.root.localToWorld(v(-.32, .82, -.06)),
    pose: 'relaxed',
  })
  handShadow.visible = joins > .02
  handShadow.position.set(resting.x, .516, resting.z + .015)
  return resting.clone().lerp(beside, .55)
}

function vigil(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof vigilStage>, mouthAt: MouthAt) {
  const { fugetsu, kacho, kaiser, melody } = stage
  for (const [i, actor] of [fugetsu, kacho, kaiser, melody].entries()) reset(actor, t + .34 * i)
  const waits = ease(232.0, 235.14, t)
  const checksBreathing = arc(t, [235.30, 236.29, 238.36, 240.07])
  const looksAtBed = arc(t, [247.17, 248.34, 249.17, 252.22])
  const doubts = arc(t, [238.43, 240.61, 245.80, 249.35])
  const stays = ease(247.63, 252.64, t)
  const listens = arc(t, [232.50, 233.59, 235.35, 237.50])
  fugetsu.root.position.set(.42, .521, -.64)
  fugetsu.root.rotation.y = halfTurn
  fugetsu.rig.figure.rotation.set(-halfTurn / 2 + .018, .028, -.025)
  fugetsu.rig.torso.position.z += .0062 * Math.sin(t * 1.94)
  face(fugetsu, { t, details: { eye: .026, brow: .18, mouthPress: .10 } })
  kacho.root.position.set(1.30, 0, .29)
  kacho.root.rotation.y = -1.31
  kacho.head.rotation.x += .25 + .08 * doubts - .12 * stays + .13 * checksBreathing
  kacho.head.rotation.y += .39 * doubts - .39 * stays + .28 * listens
  kacho.rig.figure.rotation.x += .10 + .10 * stays
  reach(kacho, 0, v(.92, .50, .27), .78 * stays)
  looks(kacho, 'kacho', mouthAt, t, .44 + .13 * doubts, .21 * doubts)
  kaiser.root.position.set(2.42, 0, 1.23)
  kaiser.root.rotation.y = -1.85 -.25 * waits
  looks(kaiser, 'kaiser', mouthAt, t + .6, .44)
  melody.head.rotation.y += .25 * doubts - .28 * looksAtBed
  melody.head.rotation.x += .095 * waits + .14 * looksAtBed
  looks(melody, 'melody', mouthAt, t + .91, .54)
  kacho.root.visible = true
  melody.root.visible = t >= 232 && t < 260.5
  kaiser.root.visible = t >= 232 && t < 260.5
  stage.handShadow.visible = false
  const hands = t >= 260.5 ? bedsideHands(t, stage) : null

  if (t < 232) {
    const closer = ease(212, 220.95, t)
    frame(c, v(-.02 + .04 * closer, 1.47 - .08 * closer, 1.14 - .07 * closer),
      eyes(fugetsu, .068).lerp(v(.52, .505, -.15), .14), 47 - 2 * closer)
  }
  else if (t < 234.3) frame(c, v(1.54, 1.50, .73), eyes(kaiser, .072), 42)
  else if (t < 237.25) frame(c, v(.67, 1.44, 1.15), eyes(kacho, .095).lerp(eyes(fugetsu, .14), .10), 43)
  else if (t < 239) frame(c, v(.03, 1.33, 1.02), eyes(fugetsu, .055), 46)
  else if (t < 247) frame(c, v(.39, 1.59, 1.12), eyes(kacho, .04), 39)
  else if (t < 254) frame(c, v(1.10, 1.48, -.88), eyes(melody), 38)
  else if (t < 260.5) frame(c, v(1.84, 1.48, .02), eyes(kaiser, .07), 42)
  else if (t < 263.0 || !hands) lockedShot(c, { from: [-1.50, 1.52, .47], at: [.80, 1.04, -.17], fov: 46 })
  else frame(c, hands.clone().add(v(.12, .80, -.90)), hands.clone().add(v(-.036, .04, .052)), 29)
}

export function justiceFinale(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const visit = interviews()
  const office = strategy()
  office.kacho.root.position.set(1.60, .129, 1.68)
  reset(office.kacho, 0)
  seatDress(office.kacho)
  const room1001Door = benjaminEntry()
  const room1001 = benjaminVisit()
  const tubeppa = otherVisit(1005)
  const tyson = otherVisit(1006)
  const room1007 = luzurusVisit()
  const hall = bashoVisit()
  const reader = kurapikaLetter()
  const bedside = vigilStage()
  const black = new THREE.Scene()
  black.background = new THREE.Color(0x000000)
  const letter = envelope()
  office.scene.add(letter)
  return (t: number, mouthAt: MouthAt) => {
    if (t >= lastFrame - 1 / fps) {
      renderer.render(black, camera)
    } else if (t < 58) {
      interview(t, camera, visit, mouthAt)
      renderer.render(visit.scene, camera)
    } else if (t < 134 || (t >= 201 && t < 212)) {
      discussions(t, camera, office, mouthAt)
      letter.visible = t >= 131 && t < 134
      if (letter.visible) {
        letter.position.set(1.11, .943, 1.25)
        letter.rotation.set(-.82, .28, .17)
        const hands = ease(131.1, 132.5, t)
        touch(office.kacho, 0, { point: letter.localToWorld(v(-.077, -.034, .021)), amount: .98,
          fingers: v(.61, -.13, -.78), palm: v(.04, -.83, -.55),
          pole: office.kacho.root.localToWorld(v(-.33, .79, .16)), pose: 'book' })
        touch(office.kacho, 1, { point: letter.localToWorld(v(.075, -.032, .019)), amount: .93 * hands,
          fingers: v(-.74, -.18, -.64), palm: v(-.11, -.91, -.38),
          pole: office.kacho.root.localToWorld(v(.39, .79, .18)), pose: 'book' })
        frame(camera, v(.92, 1.36, 1.79 - .085 * hands), letter.position.clone().add(v(.012, -.008, 0)), 37 - 4 * hands)
      }
      renderer.render(office.scene, camera)
    } else if (t < 142) {
      arrivalAtBenjamin(t, camera, room1001Door, mouthAt)
      renderer.render(room1001Door.scene, camera)
    } else if (t < 160) {
      benjamin(t, camera, room1001, mouthAt)
      renderer.render(room1001.scene, camera)
    } else if (t < 166) {
      const room = t < 163 ? tubeppa : tyson
      montage(t, camera, room)
      renderer.render(room.scene, camera)
    } else if (t < 186) {
      luzurus(t, camera, room1007, mouthAt)
      renderer.render(room1007.scene, camera)
    } else if (t < 201) {
      basho(t, camera, hall, mouthAt)
      renderer.render(hall.scene, camera)
    } else if (t >= 221 && t < 232) {
      reply(t, camera, reader, mouthAt)
      renderer.render(reader.scene, camera)
    } else {
      vigil(t, camera, bedside, mouthAt)
      renderer.render(bedside.scene, camera)
    }
  }
}
