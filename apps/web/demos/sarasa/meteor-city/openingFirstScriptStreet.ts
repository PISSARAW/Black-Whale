import * as THREE from 'three'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import {
  invitationStreetCamera,
  playInvitationStreet,
  prepareInvitationStreet,
} from './openingInvitationStreet'
import { accent, pacePaku } from './openingInvitationMotion'
import { softenInvitationNeck } from './openingInvitationNeck'
import { holdDinoBook, prepareDinoBook } from './openingFirstScriptBook'

const { lerp, smoothstep } = THREE.MathUtils

export function prepareFirstScriptStreet() {
  const base = prepareInvitationStreet()
  const book = prepareDinoBook(base.sheera.cast)
  return { ...base, book }
}
type Street = ReturnType<typeof prepareFirstScriptStreet>
type Walker = Street['paku']
type Voice = readonly (number | undefined)[]

const walkStart = 2.77
// Shift toward the open lane while the street is still wide, before the cart's shafts.
const pakuRoute = {
  keys: [
    [walkStart, 0.05, -1.2, 0, 0],
    [3.43, -0.15, -1.52, -0.65, -0.73],
    [4.7, -0.88, -2.57, -0.52, -1.04],
    [6.24, -1.31, -4.18, -0.12, -1.11],
    [8.58, -1.47, -6.68, -0.045, -1.0],
  ],
  contacts: [2.91, 3.26, 3.66, 4.12, 4.57, 5.02, 5.47, 5.93, 6.38, 6.84, 7.3, 7.78, 8.25, 8.72],
  rush: [30, 31, 32, 33],
  heading: [2.54, -3.08],
} as const
const sheeraRoute = {
  keys: [
    [walkStart, 0.84, -2.3, 0, 0],
    [3.43, 0.64, -2.62, -0.64, -0.75],
    [4.72, -0.09, -3.73, -0.48, -1.03],
    [6.24, -0.56, -5.31, -0.12, -1.01],
    [8.58, -0.69, -7.69, -0.024, -0.96],
  ],
  contacts: [2.94, 3.3, 3.71, 4.15, 4.59, 5.04, 5.5, 5.96, 6.42, 6.9, 7.39, 7.86, 8.34, 8.81],
  rush: [30, 31, 32, 33],
  heading: [-0.74, -3.1],
} as const
const salassaRoute = {
  keys: [
    [walkStart, 1.59, -2.86, 0, 0],
    [3.43, 1.41, -3.11, -0.57, -0.69],
    [4.72, 0.69, -4.09, -0.5, -0.97],
    [6.24, 0.12, -5.6, -0.16, -1.01],
    [8.58, -0.04, -7.88, -0.022, -0.94],
  ],
  contacts: [2.87, 3.21, 3.59, 3.99, 4.4, 4.81, 5.22, 5.64, 6.05, 6.47, 6.9, 7.33, 7.76, 8.2, 8.64],
  rush: [30, 31, 32, 33],
  heading: [-1.08, -3.1],
} as const

function talk(actor: Walker, t: number, expression: Partial<typeof EXPRESSION_REST>) {
  const blink = Math.max(0, 1 - Math.abs((t % 2.89) - 0.58) / 0.102)
  drawExpressionFace(
    actor.face,
    {
      ...EXPRESSION_REST,
      ...expression,
      eye: (expression.eye ?? 0.91) * (1 - 0.89 * blink),
    },
    t + 200,
  )
}

function walkingPaku(stage: Street, t: number, jaw: number) {
  const { paku } = stage
  pacePaku(paku.cast, t, { route: pakuRoute, glance: 0, relaxedWalk: true })
  const interest = Math.max(accent(t, [2.35, 2.66, 3.3, 3.7]), accent(t, [4.57, 4.93, 5.95, 6.35]))
  paku.cast.rig.torso.rotation.y -= 0.21 * interest
  paku.cast.rig.head.rotation.y -= 0.48 * interest
  paku.cast.rig.head.rotation.x += 0.13 * interest
  softenInvitationNeck(paku.cast)
  talk(paku, t, {
    jaw,
    eye: 0.86 + 0.15 * interest,
    smile: 0.22 + 0.24 * interest,
    gaze: -0.25 * interest,
  })
}

function walkingSheera(stage: Street, t: number, jaw: number) {
  const { sheera, book } = stage
  pacePaku(sheera.cast, t, { route: sheeraRoute, glance: 0, relaxedWalk: true })
  const title = accent(t, [0.57, 1.42, 2.83, 4.25])
  const dream = Math.max(accent(t, [3.19, 3.59, 4.56, 4.94]), accent(t, [5.87, 6.34, 7.97, 8.29]))
  const { rig } = sheera.cast
  const stumble = accent(t, [6.64, 6.89, 7.07, 7.62])
  const toss = Math.sin(Math.PI * smoothstep(t, 6.67, 7.32))
  rig.head.rotation.y += 0.44 * title + 0.17 * dream
  rig.head.rotation.x -= 0.24 * dream
  rig.head.rotation.z -= 0.083 * dream
  rig.torso.rotation.y += 0.14 * title
  softenInvitationNeck(sheera.cast)
  if (t >= 6.65 && t < 7.31) {
    book.position.set(-0.02 + 0.11 * toss, 0.99 + 0.57 * toss, 0.27 + 0.12 * toss)
    book.rotation.set(-0.16 - 2.22 * toss, 0.13, 0.64 * toss)
    rig.arms[0].rotation.x -= 1.12 * stumble
    rig.arms[1].rotation.x -= 0.87 * stumble
  } else holdDinoBook(sheera.cast, book, title)
  rig.figure.rotation.x += 0.52 * stumble
  rig.torso.rotation.x += 0.56 * stumble
  rig.legs[0].rotation.x -= 0.49 * stumble
  rig.legs[1].rotation.x -= 0.35 * stumble
  rig.knees[0].rotation.x += 0.65 * stumble
  rig.knees[1].rotation.x += 0.49 * stumble
  sheera.cast.model.root.position.y -= 0.24 * stumble
  talk(sheera, t, {
    jaw,
    eye: 0.84 + 0.19 * dream,
    brow: 0.26 * dream,
    gazeY: 0.31 * dream,
    smile: 0.23 + 0.6 * dream,
    cheekRaise: 0.25 * dream,
  })
}

function walkingSalassa(stage: Street, t: number, jaw: number) {
  const { salassa } = stage
  pacePaku(salassa.cast, t, { route: salassaRoute, glance: 0, relaxedWalk: true })
  const listen = accent(t, [4.17, 4.64, 6.21, 7.22])
  const { rig } = salassa.cast
  rig.torso.rotation.y += 0.24 * listen
  rig.head.rotation.y += 0.44 * listen
  rig.head.rotation.z += 0.1 * listen
  softenInvitationNeck(salassa.cast)
  talk(salassa, t, { jaw, brow: 0.32 * listen, smile: 0.25 + 0.47 * listen, gaze: 0.25 * listen })
}

export function playFirstScriptStreet(stage: Street, t: number, voice: Voice) {
  if (t <= walkStart) {
    playInvitationStreet(stage, 19.95, [])
    const { sheera, paku, book } = stage
    const reveal = smoothstep(t, 0.57, 1.42)
    holdDinoBook(sheera.cast, book, reveal)
    talk(paku, t, { jaw: voice[6] ?? 0, smile: 0.28, gazeY: -0.19 * reveal })
    talk(sheera, t, { jaw: voice[8] ?? 0, smile: 0.22 * reveal, gazeY: -0.28 * reveal })
    return
  }
  walkingPaku(stage, t, voice[6] ?? 0)
  walkingSheera(stage, t, voice[8] ?? 0)
  walkingSalassa(stage, t, voice[9] ?? 0)
}

export function firstScriptStreetCamera(camera: THREE.PerspectiveCamera, stage: Street, t: number) {
  camera.up.set(0, 1, 0)
  if (t < 0.45) return invitationStreetCamera(camera, stage, 19.95)
  if (t < 2.35) {
    const lean = smoothstep(t, 0.45, 2.35)
    const { book } = stage
    camera.position.copy(
      book.localToWorld(new THREE.Vector3(0.13 - 0.09 * lean, 0.25, 0.66 - 0.12 * lean)),
    )
    const bookTop = book.localToWorld(new THREE.Vector3(0, 1, 0))
    camera.up.copy(bookTop.sub(book.getWorldPosition(new THREE.Vector3())).normalize())
    camera.lookAt(book.localToWorld(new THREE.Vector3(0.006, 0.025, 0)))
    return 32
  }
  const at = stage.sheera.cast.model.root.position
  if (t < 2.63 || (t >= 3.58 && t < 4.83)) {
    // Stay on the same side of the book as Sheera turns into the lane.
    const track = smoothstep(t, 3.58, 4.83)
    camera.position.set(at.x - 0.79 + 0.07 * track, 1.36 - 0.03 * track, at.z - 1.15 - 0.1 * track)
    camera.lookAt(at.x + 0.01, 1.2 + 0.026 * track, at.z + 0.015)
    return lerp(44, 43, track)
  }
  if (t >= 6.61 && t < 7.58) {
    camera.position.set(at.x - 1.28, 1.29, at.z - 1.91)
    camera.lookAt(at.x + 0.02, 0.92, at.z - 0.06)
    return 32
  }
  if (t < 7.66) {
    const drift = smoothstep(t, 4.29, 7.66)
    camera.position.set(-1.64 + 0.14 * drift, 1.43 - 0.13 * drift, at.z - 2.99 + 0.15 * drift)
    camera.lookAt(at.x + 0.16, 0.91, at.z + 0.16)
    return lerp(27, 30, drift)
  }
  const along = smoothstep(t, 7.27, 8.29)
  camera.position.set(-2.31 + 0.12 * along, 1.48 - 0.07 * along, -9.98 - 0.29 * along)
  camera.lookAt(0.1 - 0.11 * along, 0.9, -7.02 - 0.38 * along)
  return lerp(23, 24, along)
}
