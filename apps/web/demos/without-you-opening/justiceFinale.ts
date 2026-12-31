import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, type Performer } from './cast'
import { duration, fps } from './justiceFinaleScore.json'
import {
  bashoVisit,
  benjaminEntry,
  benjaminVisit,
  envelope,
  interviews,
  kurapikaLetter,
  luzurusVisit,
  otherVisit,
  point as v,
  strategy,
} from './justiceFinaleSets'
import { arc, progress, walk, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { touch } from './wormMotion'
import { vigil, vigilStage } from './justiceVigil'
import { discussions, interview } from './justiceDiscussions'

export const halfTurn = Math.PI

const lastFrame = duration - 1 / fps

export function frame(
  camera: THREE.PerspectiveCamera,
  position: THREE.Vector3,
  { target, fov }: { target: THREE.Vector3; fov: number },
) {
  camera.position.copy(position)
  camera.up.set(0, 1, 0)
  camera.lookAt(target)
  camera.fov = fov
  camera.updateProjectionMatrix()
}

export const eyes = (actor: Performer, drop = 0.065) =>
  actor.head.getWorldPosition(v()).add(v(0, -drop, 0))

const grip = (actor: Performer, side: number) =>
  humanJointSlots(actor.rig).hands[side]!.localToWorld(v(0, -0.067, 0.016))

export function looks(
  actor: Performer,
  speaker: string,
  {
    mouthAt,
    t,
    brow = 0.36,
    look = 0,
  }: { mouthAt: MouthAt; t: number; brow?: number; look?: number },
) {
  face(actor, { t, look, mouth: mouthAt(speaker), details: { brow, mouthPress: 0.13 } })
}

export function reach(
  actor: Performer,
  side: number,
  { target, amount, toward = -1 }: { target: THREE.Vector3; amount: number; toward?: number },
) {
  touch(actor, side, {
    point: target,
    amount,
    fingers: v(0.13, -0.15, toward * 0.97),
    palm: v(0.03, -0.97, 0.16),
    pole: actor.root.localToWorld(v(side === 0 ? -0.43 : 0.43, 0.81, 0.19)),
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
  const seat = actor.rig.figure.worldToLocal(v(1.6, 0.525, 1.68)).y
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i)
    const z = vertices.getZ(i)
    const fold = 1 - ease(hem, waist * 0.94, y)
    const lap = ease(-0.035, 0.16, z)
    const front = z + 0.27 * lap * fold
    const drop = 0.18 * ease(0.26, 0.36, front)
    vertices.setXYZ(i, vertices.getX(i), Math.max(y, seat + 0.007 - drop), front)
  }
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  skirt.geometry = geometry
}

function arrivalAtBenjamin(
  t: number,
  c: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: ReturnType<typeof benjaminEntry>; mouthAt: MouthAt },
) {
  const { fugetsu, kaiser, butch } = stage
  const step = progress(t, [133.5, 138.24, 1.0])
  for (const actor of [fugetsu, kaiser, butch]) reset(actor, t)
  fugetsu.root.position.z = -1.61 + 0.87 * step
  kaiser.root.position.z = -1.21 + 0.91 * step
  walk(fugetsu, 0.87 * step, arc(t, [134, 134.7, 137.42, 138.24]))
  walk(kaiser, 0.91 * step, arc(t, [134, 134.69, 137.48, 138.37]))
  looks(kaiser, 'kaiser', { mouthAt, t, brow: 0.37 })
  looks(fugetsu, 'fugetsu', { mouthAt, t: t + 0.5, brow: 0.45 })
  looks(butch, 'butch', { mouthAt, t: t + 1.1 })
  lockedShot(c, { from: [-1.15, 1.51, -1.67], at: eyes(butch, 0.19), fov: 51 })
}

type Visit = ReturnType<typeof benjaminVisit>

function delivery(
  t: number,
  stage: Pick<Visit, 'prince' | 'fugetsu' | 'letter'>,
  { times, reachFactor = 1 }: { times: [number, number, number, number]; reachFactor?: number },
) {
  const { prince, fugetsu, letter } = stage
  const [start, extend, receives, down] = times
  const offered = ease(start, extend, t)
  const taken = ease(extend, receives, t)
  const lowers = ease(receives, down, t)
  const from = fugetsu.root.localToWorld(v(-0.12, 0.94, 0.24))
  const centre = from.clone().lerp(prince.root.localToWorld(v(0.1, 1.01, 0.24)), 0.53)
  const reading = prince.root.localToWorld(v(0.12, 1.02, 0.25))
  letter.position.copy(from.lerp(centre, offered).lerp(reading, taken))
  letter.position.y -= 0.069 * lowers
  letter.rotation.set(-1.12 + 0.83 * taken, 0.32 * (1 - taken), 0.13 + 0.12 * taken)
  reach(fugetsu, 0, {
    target: letter.position.clone().add(v(0.055, -0.01, 0)),
    amount: reachFactor * (1 - taken) * (0.67 + 0.29 * offered),
  })
  reach(prince, 1, {
    target: letter.position.clone().add(v(-0.057, -0.04, -0.013)),
    amount: reachFactor * taken,
  })
  prince.head.rotation.x += 0.18 * taken
  fugetsu.head.rotation.x += 0.085 * offered
}

function benjamin(
  t: number,
  c: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: Visit; mouthAt: MouthAt },
) {
  const { prince, fugetsu, kaiser } = stage
  for (const actor of [prince, fugetsu, kaiser]) reset(actor, t)
  const approach = progress(t, [142, 146.37, 0.98])
  fugetsu.root.position.set(1.57 - 0.71 * approach, 0, 1.37 - 0.58 * approach)
  walk(fugetsu, 0.92 * approach, arc(t, [142, 142.6, 145.72, 146.4]))
  delivery(t, stage, { times: [145.1, 146.65, 148.23, 150.06] })
  const offer = arc(t, [145.2, 146.36, 147.3, 147.85])
  const accept = arc(t, [146.52, 147.16, 148.36, 149.25])
  reach(fugetsu, 0, {
    target: stage.letter.position.clone().add(v(0.07, -0.01, 0.018)),
    amount: 0.94 * offer,
  })
  reach(prince, 1, {
    target: stage.letter.position.clone().add(v(-0.068, -0.027, -0.022)),
    amount: 0.97 * accept,
  })
  const assesses = arc(t, [141.8, 143.1, 144.1, 145.53])
  const tired = arc(t, [144.6, 146.35, 148.74, 151.14])
  prince.head.rotation.x += 0.071 * assesses
  fugetsu.rig.figure.rotation.x += 0.069 * tired
  fugetsu.head.rotation.x += 0.075 * tired
  face(prince, {
    t: t + 0.65,
    mouth: mouthAt('benjamin'),
    look: 0.52 * assesses,
    details: { brow: 0.51 + 0.19 * assesses, gazeY: -0.013 * assesses },
  })
  face(fugetsu, {
    t: t + 0.33,
    mouth: mouthAt('fugetsu'),
    details: { brow: 0.44, eye: 0.92 - 0.18 * tired, pallor: 0.22, mouthPress: 0.1 },
  })
  looks(kaiser, 'kaiser', { mouthAt, t: t + 0.87, brow: 0.37 })
  if (t < 146.47)
    lockedShot(c, {
      from: [-0.99, 1.58, 1.33],
      at: eyes(prince, 0.2).lerp(eyes(fugetsu, 0.19), 0.46),
      fov: 52,
    })
  else if (t < 148.32) {
    const focus = stage.letter.position
      .clone()
      .lerp(grip(fugetsu, 0).lerp(grip(prince, 1), 0.5), 0.21)
    frame(c, focus.clone().add(v(0.16, 0.43, 0.72)), { target: focus, fov: 32 })
  } else if (t < 157.9) lockedShot(c, { from: [0.94, 1.43, 1.38], at: eyes(prince), fov: 38 })
  else frame(c, v(0.67, 1.59, 0.51), { target: eyes(kaiser), fov: 44 })
}

function montage(t: number, c: THREE.PerspectiveCamera, stage: ReturnType<typeof otherVisit>) {
  const { prince, fugetsu, letter } = stage
  reset(prince, t)
  reset(fugetsu, t + 0.4)
  const start = t < 163 ? 160 : 163.25
  delivery(t, stage, { times: [start, start + 0.67, start + 1.89, start + 2.7] })
  face(prince, { t, details: { brow: 0.29 } })
  face(fugetsu, { t, details: { brow: 0.44, eye: 0.82 } })
  if (t < 163) lockedShot(c, { from: [0.69, 1.55, 1.95], at: eyes(prince, 0.29), fov: 46 })
  else
    frame(c, v(0.6, 1.31, 1.66), {
      target: letter.position.clone().lerp(eyes(prince, 0.14), 0.36),
      fov: 38,
    })
}

function luzurus(
  t: number,
  c: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: ReturnType<typeof luzurusVisit>; mouthAt: MouthAt },
) {
  const { prince, fugetsu, kaiser, letter } = stage
  for (const actor of [prince, fugetsu, kaiser]) reset(actor, t)
  delivery(t, stage, { times: [167.36, 169.35, 171.82, 173.5], reachFactor: 0.89 })
  const givesBack = ease(182.43, 184.6, t)
  const turned = v(0.68, 0.98, 0.87).lerp(v(1.14, 1.12, 0.98), givesBack)
  if (t > 182.4) {
    letter.position.lerp(turned, givesBack)
    reach(kaiser, 0, {
      target: letter.position.clone().add(v(0.03, -0.028, 0.022)),
      amount: givesBack * 0.91,
    })
    reach(prince, 1, {
      target: letter.position.clone().add(v(-0.04, -0.024, -0.015)),
      amount: (1 - givesBack) * 0.86,
    })
    letter.position.copy(grip(prince, 1).lerp(grip(kaiser, 0), givesBack))
  }
  prince.root.rotation.y = -halfTurn / 2 - 0.68 * ease(166.1, 168.72, t)
  prince.head.rotation.y += 1.35 * ease(166, 169.85, t) - 0.39 * givesBack
  prince.rig.figure.rotation.z += 0.1 * arc(t, [166.33, 168.51, 171.23, 173.06])
  looks(prince, 'luzurus', { mouthAt, t: t + 0.41, brow: 0.33 + 0.14 * givesBack })
  looks(fugetsu, 'fugetsu', { mouthAt, t: t + 0.9, brow: 0.43 })
  looks(kaiser, 'kaiser', { mouthAt, t: t + 1.5, brow: 0.37 })
  if (t < 174)
    lockedShot(c, {
      from: [-1.19, 1.58, -0.86],
      at: eyes(prince).lerp(eyes(fugetsu), 0.36),
      fov: 46,
    })
  else if (t >= 183.1)
    frame(c, v(0.83, 1.35, -0.75), {
      target: letter.position.clone().lerp(eyes(kaiser, 0.25), 0.22),
      fov: 43,
    })
  else if (t < 177) lockedShot(c, { from: [0.66, 1.38, 0.08], at: eyes(fugetsu, 0.045), fov: 41 })
  else lockedShot(c, { from: [-1.23, 1.38, 0.43], at: eyes(prince, 0.04), fov: 41 })
}

function basho(
  t: number,
  c: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: ReturnType<typeof bashoVisit>; mouthAt: MouthAt },
) {
  const { fugetsu, kaiser, basho, charm } = stage
  for (const actor of [fugetsu, kaiser, basho]) reset(actor, t)
  const step = progress(t, [185.75, 190.61, 1.0])
  const closing = arc(t, [193.62, 195.18, 196.22, 197.16])
  fugetsu.root.position.x = -0.36 + 1.22 * step + 0.086 * closing
  kaiser.root.position.x = 0.43 + 0.76 * step
  kaiser.root.position.z = -0.3 - 0.26 * ease(190.61, 193.65, t)
  basho.root.position.x = 2.16 - 0.43 * ease(192.22, 194.41, t) - 0.07 * closing
  walk(fugetsu, 1.13 * step, arc(t, [186, 186.55, 189.85, 190.64]))
  walk(kaiser, 0.76 * step, arc(t, [186, 186.51, 189.65, 190.65]))
  const thanks = ease(197.24, 198.38, t)
  const seesCharm = arc(t, [193.94, 194.91, 196.8, 197.8])
  fugetsu.head.rotation.x += 0.092 + 0.105 * seesCharm - 0.15 * thanks
  fugetsu.head.rotation.y -= 0.43 * thanks
  kaiser.head.rotation.y = -0.54
  basho.head.rotation.y = -0.24
  face(fugetsu, {
    t,
    mouth: mouthAt('fugetsu'),
    look: -0.22 * thanks,
    smile: 0.24 * thanks,
    details: {
      brow: 0.43 - 0.19 * thanks,
      gazeY: 0.005 * thanks - 0.014 * seesCharm,
      mouthPress: 0.08,
      eye: 0.87 + 0.09 * thanks,
      pallor: 0.17,
    },
  })
  looks(kaiser, 'kaiser', { mouthAt, t: t + 0.42, brow: 0.46 })
  looks(basho, 'basho', { mouthAt, t: t + 0.95, brow: 0.37 })
  const offered = ease(194.0, 195.19, t)
  const lowered = ease(196.15, 197.14, t)
  const replaces = ease(195.7, 196.0, t)
  const meeting = v(1.25, 1.075, 0.03)
  const giver = meeting
    .clone()
    .add(v(-0.074, 0, -0.017))
    .lerp(v(1.53, 1.015, 0.18), 1 - offered)
  const recipient = meeting
    .clone()
    .add(v(0.085, 0.025, 0.015))
    .lerp(v(0.99, 0.98, -0.04), lowered)
  const giverFingers = v(-0.84, -0.32, -0.43)
  const recipientFingers = v(0.84, -0.28, 0.46)
  touch(basho, 1, {
    point: giver.clone().addScaledVector(giverFingers, -0.062),
    amount: arc(t, [193.22, 194.0, 195.92, 196.83]),
    fingers: giverFingers,
    palm: v(-0.25, -0.96, 0.09),
    pole: v(1.73, 0.91, 0.54),
    pose: 'book',
  })
  touch(fugetsu, 0, {
    point: recipient.clone().addScaledVector(recipientFingers, -0.062),
    amount: ease(194.74, 195.75, t),
    fingers: recipientFingers,
    palm: v(0.22, -0.97, 0.06),
    pole: v(0.79, 0.88, 0.23),
    pose: 'book',
  })
  charm.visible = t >= 194
  charm.rotation.set(-0.21 + 0.27 * lowered, 0.15, -0.15 + 0.23 * lowered)
  charm.position.copy(
    grip(basho, 1)
      .add(v(-0.01, -0.049, -0.004))
      .lerp(grip(fugetsu, 0).add(v(0.014, -0.049, -0.004)), replaces),
  )
  if (t < 194)
    frame(c, v(-0.53 + 0.31 * step, 1.53, 0.68), {
      target: eyes(fugetsu, 0.16).lerp(eyes(basho, 0.13), 0.49),
      fov: 50,
    })
  else if (t < 197.3) {
    const attention = ease(194, 195.51, t)
    const focus = charm.position.clone().lerp(grip(basho, 1).lerp(grip(fugetsu, 0), 0.5), 0.29)
    frame(c, focus.clone().add(v(-0.15 + 0.063 * attention, 0.29, 0.55 - 0.11 * attention)), {
      target: focus.add(v(0, 0.009, 0)),
      fov: 42 - 9 * attention,
    })
  } else frame(c, v(1.56, 1.36, 0.71), { target: eyes(fugetsu, 0.065), fov: 33 })
}

function reply(
  t: number,
  c: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: ReturnType<typeof kurapikaLetter>; mouthAt: MouthAt },
) {
  const { kurapika, oito, letter } = stage
  reset(kurapika, t)
  reset(oito, t + 0.31)
  const lowers = ease(229.28, 231.72, t)
  const steadies = ease(221.04, 222.03, t)
  letter.position.set(0.058, 1.033 - 0.13 * lowers + 0.012 * steadies, 1.132 - 0.055 * lowers)
  letter.rotation.set(-0.28 - 0.91 * lowers, halfTurn + 0.28, -0.1 + 0.057 * steadies)
  for (const side of [0, 1]) {
    const edge = side === 0 ? -1 : 1
    touch(kurapika, side, {
      point: letter.localToWorld(v(edge * 0.112, -0.055, -0.018)),
      amount: 0.99,
      fingers: v(edge * 0.8, 0.29, -0.38),
      palm: v(edge * 0.27, -0.04, -0.96),
      pole: kurapika.root.localToWorld(v(edge * 0.36, 0.81, 0.19)),
      pose: 'book',
    })
  }
  kurapika.head.rotation.x += 0.16 * (1 - lowers)
  oito.head.rotation.y -= 0.29 * lowers
  looks(kurapika, 'kurapika', { mouthAt, t: t + 0.16, brow: 0.41 })
  looks(oito, 'oito', { mouthAt, t: t + 0.84, brow: 0.37 })
  if (t < 222.08)
    frame(c, v(-0.24, 1.4, 0.57), {
      target: letter.position.clone().add(v(0.018, 0.031, 0)),
      fov: 37,
    })
  else frame(c, v(-0.45, 1.5, -0.72), { target: eyes(kurapika).lerp(eyes(oito), 0.45), fov: 51 })
}

export function justiceFinale(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const visit = interviews()
  const office = strategy()
  office.kacho.root.position.set(1.6, 0.129, 1.68)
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
      interview(t, camera, { stage: visit, mouthAt })
      renderer.render(visit.scene, camera)
    } else if (t < 134 || (t >= 201 && t < 212)) {
      discussions(t, camera, { stage: office, mouthAt })
      letter.visible = t >= 131 && t < 134
      if (letter.visible) {
        letter.position.set(1.11, 0.943, 1.25)
        letter.rotation.set(-0.82, 0.28, 0.17)
        const hands = ease(131.1, 132.5, t)
        touch(office.kacho, 0, {
          point: letter.localToWorld(v(-0.077, -0.034, 0.021)),
          amount: 0.98,
          fingers: v(0.61, -0.13, -0.78),
          palm: v(0.04, -0.83, -0.55),
          pole: office.kacho.root.localToWorld(v(-0.33, 0.79, 0.16)),
          pose: 'book',
        })
        touch(office.kacho, 1, {
          point: letter.localToWorld(v(0.075, -0.032, 0.019)),
          amount: 0.93 * hands,
          fingers: v(-0.74, -0.18, -0.64),
          palm: v(-0.11, -0.91, -0.38),
          pole: office.kacho.root.localToWorld(v(0.39, 0.79, 0.18)),
          pose: 'book',
        })
        frame(camera, v(0.92, 1.36, 1.79 - 0.085 * hands), {
          target: letter.position.clone().add(v(0.012, -0.008, 0)),
          fov: 37 - 4 * hands,
        })
      }
      renderer.render(office.scene, camera)
    } else if (t < 142) {
      arrivalAtBenjamin(t, camera, { stage: room1001Door, mouthAt })
      renderer.render(room1001Door.scene, camera)
    } else if (t < 160) {
      benjamin(t, camera, { stage: room1001, mouthAt })
      renderer.render(room1001.scene, camera)
    } else if (t < 166) {
      const room = t < 163 ? tubeppa : tyson
      montage(t, camera, room)
      renderer.render(room.scene, camera)
    } else if (t < 186) {
      luzurus(t, camera, { stage: room1007, mouthAt })
      renderer.render(room1007.scene, camera)
    } else if (t < 201) {
      basho(t, camera, { stage: hall, mouthAt })
      renderer.render(hall.scene, camera)
    } else if (t >= 221 && t < 232) {
      reply(t, camera, { stage: reader, mouthAt })
      renderer.render(reader.scene, camera)
    } else {
      vigil(t, camera, { stage: bedside, mouthAt })
      renderer.render(bedside.scene, camera)
    }
  }
}
