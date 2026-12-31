import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { buildAvRoom } from '../../../src/lib/scenery/meteor-city/avRoom'
import { BanquetDetailBuilder } from '../../../src/lib/tour/banquetDetailBuilder'
import { buildFounder, type CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { buildMourningFlowers } from '../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { placeKuroroFoot } from './kuroroFootPlacement'
import { box } from './openingSet'

export const avCut = 139.46
export const encounterEnd = 144.55
const corridorStart = 134.88
const roomReveal = 140.72
const recognitionCut = 141.48
const greetingCut = 143.18
const pakuSeatZ = -1.28
const pakuX = 0.62

function corridorTime(t: number) {
  return corridorStart + (t - avCut) * 2.58
}

function thresholdTime(t: number) {
  return Math.min(corridorTime(t), 140.08)
}
const { smoothstep, lerp, clamp } = THREE.MathUtils
const doorX = -2.02
const turnKnob = 137.06
const steps = [
  134.58, 134.9, 135.24, 135.58, 135.91, 136.23, 136.56, 136.86, 137.09, 138.44, 138.75, 139.1,
  139.48, 139.92, 140.27,
]

function buildChild(scene: THREE.Scene, id: string) {
  const cast = buildFounder(
    foundersKuroro.find((entry) => entry.id === id)!,
    'child',
  )
  const { model, rig } = cast
  model.lod.near.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  scene.add(model.root)
  const face = createExpressionFace({
    THREE,
    head: rig.head,
    skin: cast.profile.skin,
    mouth: rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
  })
  return { cast, face }
}

function corridor(scene: THREE.Scene) {
  scene.add(
    box([3.68, 0.13, 5.3], [doorX, -0.07, 5.83], 0x9d8b73),
    box([0.24, 3.2, 5.3], [doorX - 1.77, 1.59, 5.85], 0x9e8d77),
    box([0.24, 3.2, 5.3], [doorX + 1.77, 1.59, 5.85], 0x9b8973),
    box([3.4, 0.1, 5.4], [doorX, 3.14, 5.87], 0xa5957d),
  )
  for (const x of [doorX - 1.58, doorX + 1.58]) {
    scene.add(box([0.075, 0.11, 5.1], [x, 0.055, 5.81], 0x79614b))
    for (const z of [4.08, 5.97, 7.65]) {
      scene.add(box([0.17, 3.06, 0.24], [x, 1.53, z], 0x81705e))
    }
  }
  for (let i = 0; i < 10; i++) {
    scene.add(
      box([3.18, 0.003, 0.44], [doorX, 0.001, 3.51 + i * 0.46], i % 2 ? 0xa08c75 : 0x9e8b73),
    )
  }
}

function classroom() {
  const desks = new BanquetDetailBuilder(THREE)
  const chairs = new BanquetDetailBuilder(THREE)
  for (const [x, z] of [
    [-2.37, 1.03],
    [-2.37, -0.29],
    [-2.37, -1.64],
    [-0.89, -0.45],
    [-0.89, -1.89],
    [pakuX, -1.86],
    [1.73, -2.22],
  ]) {
    desks.box([0.98, 0.059, 0.52], { at: [x, 0.687, z], colour: 0x997c5e })
    desks.box([0.9, 0.129, 0.052], { at: [x, 0.598, z - 0.225], colour: 0x785c48 })
    for (const side of [-1, 1]) {
      for (const depth of [-1, 1]) {
        desks.box([0.053, 0.635, 0.053], {
          at: [x + 0.417 * side, 0.32, z + 0.203 * depth],
          colour: 0x5d503e,
        })
      }
    }
    const backRow = x === pakuX
    const seatZ = backRow ? pakuSeatZ : z + 0.53
    const seatBack = seatZ + (backRow ? -0.15 : 0.15)
    chairs.box([0.36, 0.057, 0.35], { at: [x, 0.367, seatZ], colour: 0x8c6e51 })
    chairs.box([0.38, 0.22, 0.052], { at: [x, 0.62, seatBack], colour: 0x8c6e51 })
    for (const side of [-1, 1]) {
      chairs.box([0.042, 0.72, 0.044], { at: [x + 0.156 * side, 0.36, seatBack], colour: 0x5d503e })
      chairs.box([0.042, 0.35, 0.044], {
        at: [x + 0.156 * side, 0.18, seatZ * 2 - seatBack],
        colour: 0x5d503e,
      })
    }
  }
  const furniture = new THREE.Group()
  furniture.add(desks.finish('av-classroom-desks'), chairs.finish('av-classroom-chairs'))
  return furniture
}

export function prepareAvEncounter() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x5c5148)
  const room = buildAvRoom()
  const door = room.getObjectByName('av-room-door-leaf')!
  door.rotation.y = 0
  door.add(box([0.048, 0.121, 0.017], [0.86, 1.05, 0.043], 0x726857))
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 12, 8),
    new THREE.MeshStandardMaterial({ color: 0xae8a56, roughness: 0.42 }),
  )
  knob.position.set(0.86, 1.06, 0.071)
  door.add(knob)
  room.add(classroom())
  scene.add(room)
  corridor(scene)
  room.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    part.receiveShadow = true
    part.castShadow = true
  })
  const kuroro = buildChild(scene, 'chrollo-lucilfer')
  const paku = buildChild(scene, 'pakunoda')
  const bouquet = buildMourningFlowers()
  bouquet.scale.setScalar(1.61)
  bouquet.position.set(0.022, -0.049, 0.048)
  kuroro.cast.model.joints.hands[1].add(bouquet)
  const ambience = new THREE.HemisphereLight(0xdfdfdc, 0x625448, 1.17)
  const window = new THREE.PointLight(0xf7cb99, 14.3, 10.1, 1.56)
  window.position.set(-0.19, 2.98, 0.26)
  const hall = new THREE.PointLight(0xb1b5b4, 13.2, 8.8, 1.52)
  hall.position.set(doorX - 0.2, 2.52, 5.68)
  const back = new THREE.PointLight(0xabb9c5, 6.5, 7.7, 1.66)
  back.position.set(2.59, 2.16, -1.05)
  scene.add(ambience, window, hall, back)
  return { scene, room, door, kuroro, paku, bouquet }
}
type AvEncounter = ReturnType<typeof prepareAvEncounter>

function hallZ(t: number) {
  const elapsed = clamp((t - 134.6) / 2.43, 0, 1)
  const approach = elapsed + 0.27 * Math.sin(elapsed * Math.PI)
  return 3.67 + 2.76 * (1 - approach) - 1.14 * smoothstep(t, 138.02, 140.03)
}

function footfall(t: number, side: number) {
  const track = steps.filter((_, index) => index % 2 === side)
  const index = Math.max(
    0,
    track.findLastIndex((step) => step <= t),
  )
  const time = track[index]
  const next = track[index + 1]
  const rest = time === 137.09 ? 138.51 : time === 136.86 ? 138.14 : time + 0.374
  const x = doorX + (side ? -0.084 : 0.084)
  const point = new THREE.Vector3(x, 0.046, hallZ(time + 0.12))
  if (!next || t < rest) return { point, yaw: Math.PI, pitch: 0 }
  const u = smoothstep(t, rest, next)
  point.z = lerp(point.z, hallZ(next + 0.12), u)
  point.y += 0.063 * Math.sin(Math.PI * u)
  return { point, yaw: Math.PI, pitch: lerp(0.16, -0.095, u) }
}

function handTo(cast: CastModel, target: THREE.Vector3, weight: number) {
  const { model, rig } = cast
  const chain = { root: rig.arms[0], hinge: model.joints.elbows[0], end: model.joints.hands[0] }
  reachHumanLimb(chain, target, { weight, reference: chain.root.quaternion.clone() })
  humanHandRig(chain.end)?.pose('fist', 0.44 * weight)
}

function playHallKuroro(stage: AvEncounter, t: number, jaw: number) {
  const {
    cast: { model },
    face,
  } = stage.kuroro
  const reach = smoothstep(t, 136.44, 137.13) * (1 - smoothstep(t, 137.9, 138.67))
  const moving = 1 - smoothstep(t, 136.34, 137.08) * (1 - smoothstep(t, 138.06, 138.6))
  const listen = smoothstep(t, 138.44, 139.66)
  const stride = 0.29 * moving * Math.sin((t - corridorStart) * 9.0)
  model.root.position.set(doorX, 0, hallZ(t))
  model.root.rotation.y = Math.PI + 0.1 * reach - 0.23 * listen
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.026 + 0.12 * reach
      rig.figure.rotation.z += 0.034 * stride + 0.042 * reach
      rig.arms[0].rotation.x += stride - 0.52 * reach
      model.joints.elbows[0].rotation.x -= 0.24 + 0.53 * reach
      rig.arms[1].rotation.set(-0.38 + 0.061 * stride, -0.14, 0.14)
      model.joints.elbows[1].rotation.x = -1.04 + 0.04 * stride
      rig.head.rotation.x += 0.18 * reach - 0.13 * listen
      rig.head.rotation.y += 0.22 * reach - 0.4 * listen
    },
  })
  settleOn(model.root, model.joints.feet)
  model.root.position.y -= 0.023 * moving
  for (const side of [0, 1]) placeKuroroFoot(stage.kuroro.cast, footfall(t, side), side)
  const knob = stage.door.localToWorld(new THREE.Vector3(0.86, 1.06, 0.071))
  handTo(stage.kuroro.cast, knob, reach)
  const palm = model.joints.hands[1]
  humanHandRig(palm)?.pose('fist', 0.5)
  const upright = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(-0.28 + 0.083 * stride, 0, -0.16),
  )
  stage.bouquet.quaternion.copy(
    palm.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(upright),
  )
  drawExpressionFace(
    face,
    {
      ...EXPRESSION_REST,
      jaw,
      smile: 0.65 * listen,
      eye: 0.95 + 0.16 * listen,
      gazeY: -0.51 * reach + 0.18 * listen,
      gaze: -0.42 * listen,
      brow: 0.22 * reach - 0.13 * listen,
    },
    t,
  )
}

function playPaku(stage: AvEncounter, t: number, jaw: number) {
  const { cast, face } = stage.paku
  const { model } = cast
  const recognizes = smoothstep(t, 141.59, 142.6)
  const rise = smoothstep(t, 144.07, encounterEnd)
  const wave = smoothstep(t, 143.15, 143.5) * (1 - smoothstep(t, 143.94, 144.42))
  const sway = Math.sin((t - 143.35) * 13.4) * wave
  model.root.position.set(pakuX, lerp(-0.25, 0.025, rise), pakuSeatZ + 0.19 * rise)
  model.root.rotation.y = -0.57 - 0.24 * recognizes
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.1 * (1 - rise)
      rig.head.rotation.y -= 0.26 * recognizes
      rig.head.rotation.x -= 0.11 * recognizes
      for (const side of [0, 1]) {
        rig.legs[side].rotation.x -= 1.32 * (1 - rise)
        rig.knees[side].rotation.x += 1.55 * (1 - rise)
      }
      rig.arms[0].rotation.set(-0.23 - 1.27 * wave, 0, -0.26 - 0.47 * wave + 0.14 * sway)
      model.joints.elbows[0].rotation.x = -0.43 - 0.93 * wave
      rig.arms[1].rotation.x -= 0.56 * (1 - rise)
      model.joints.elbows[1].rotation.x -= 0.81 * (1 - rise)
    },
  })
  for (const side of [0, 1]) {
    const point = model.root.localToWorld(
      new THREE.Vector3(side ? 0.11 : -0.11, 0, 0.27 - 0.12 * rise),
    )
    point.y = 0.047
    placeKuroroFoot(cast, { point, yaw: model.root.rotation.y, pitch: 0 }, side)
  }
  humanHandRig(model.joints.hands[0])?.pose('guard', 0.04 * wave)
  drawExpressionFace(
    face,
    {
      ...EXPRESSION_REST,
      eye: 0.93 + 0.14 * recognizes,
      jaw,
      gaze: -0.44 * recognizes,
      smile: 0.63 * recognizes,
      brow: 0.13 - 0.29 * recognizes,
    },
    t,
  )
}

export function playAvEncounter(
  stage: AvEncounter,
  t: number,
  voice: readonly (number | undefined)[],
) {
  const motion = thresholdTime(t)
  stage.door.rotation.y = 1.38 * smoothstep(motion, turnKnob, 138.84)
  playHallKuroro(stage, motion, voice[2] ?? 0)
  playPaku(stage, t, voice[6] ?? 0)
}

export function avEncounterCamera(camera: THREE.PerspectiveCamera, stage: AvEncounter, t: number) {
  const at = stage.kuroro.cast.model.root.position
  const motion = corridorTime(t)
  if (motion < 136.5) {
    const follow = smoothstep(motion, corridorStart, 136.5)
    camera.position.set(
      at.x + 0.92 - 0.52 * follow,
      1.09 + 0.21 * follow,
      at.z + 1.38 + 0.2 * follow,
    )
    camera.lookAt(doorX - 0.1, 1.23, lerp(at.z - 1.08, 3.24, follow))
    return lerp(33, 39, follow)
  }
  if (t < roomReveal) {
    const knob = stage.door.localToWorld(new THREE.Vector3(0.86, 1.06, 0.035))
    camera.position.set(knob.x + 0.76, 1.24, knob.z + 0.91)
    camera.lookAt(knob.x - 0.1, knob.y + 0.015, knob.z + 0.11)
    return 57
  }
  if (t < recognitionCut) {
    camera.position.set(-1.91, 1.43, 3.27)
    camera.lookAt(-0.24, 0.92, -0.76)
    return 23
  }
  if (t < greetingCut) {
    camera.position.set(at.x + 0.72, 1.43, at.z - 1.29)
    camera.lookAt(at.x + 0.02, 1.3, at.z)
    return 55
  }
  const paku = stage.paku.cast.model.root.position
  camera.position.set(paku.x - 1.29, 1.24, paku.z + 1.65)
  camera.lookAt(paku.x + 0.015, 1.04 + 0.14 * smoothstep(t, 144.07, encounterEnd), paku.z)
  return 48
}
