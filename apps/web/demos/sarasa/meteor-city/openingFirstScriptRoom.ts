import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import {
  buildFounder,
  buildSupporting,
  type CastModel,
} from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { namedSupporting } from './cast/namedSupporting'
import { addInvitationActor } from './openingInvitationStreet'
import { softenInvitationNeck } from './openingInvitationNeck'
import { accent } from './openingInvitationMotion'
import { holdDinoBook, prepareDinoBook } from './openingFirstScriptBook'
import { buildRehearsal } from '../../../src/lib/scenery/meteor-city/rehearsal'
import { box } from './openingSet'

export const rehearsalCut = 8.29
const { smoothstep, lerp } = THREE.MathUtils
const stackAt = new THREE.Vector3(-0.295, 0.801, 0.489)
type Voice = readonly (number | undefined)[]

function makeWorktable() {
  const table = new THREE.Group()
  table.name = 'rehearsal-reading-table'
  table.add(box([1.13, 0.058, 0.79], [0.18, 0.754, 0.29], 0x856446))
  table.add(box([1.08, 0.069, 0.72], [0.18, 0.697, 0.29], 0x644933))
  for (const x of [-0.32, 0.68]) {
    for (const z of [-0.047, 0.63]) table.add(box([0.066, 0.69, 0.058], [x, 0.345, z], 0x604633))
  }
  return table
}

export function makeRangerPages() {
  const bundle = new THREE.Group()
  const back = box([0.241, 0.019, 0.319], [0, -0.006, 0], 0xcbb28a)
  bundle.add(back)
  for (let layer = 0; layer < 4; layer++) {
    const paper = box(
      [0.236, 0.0023, 0.315],
      [0.0014 * layer, 0.0043 + 0.0021 * layer, 0],
      0xe9dbb9,
    )
    paper.rotation.y = 0.012 * layer
    bundle.add(paper)
  }
  const canvas = document.createElement('canvas')
  canvas.width = 380
  canvas.height = 504
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ede1c0'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#3d3228'
  ctx.font = '23px monospace'
  ctx.fillText('CLEAN RANGERS', 50, 64)
  ctx.font = '16px monospace'
  for (const [i, line] of [
    'PINK',
    '  Ready when you are.',
    'ORANGE',
    '  Together, then.',
    'RED',
    '  On three.',
    '  One… two…',
  ].entries()) {
    ctx.fillText(line, 54 + (i % 3), 117 + 39 * i)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const writing = new THREE.Mesh(
    new THREE.PlaneGeometry(0.226, 0.305),
    new THREE.MeshBasicMaterial({ map }),
  )
  writing.rotation.x = -Math.PI / 2
  writing.position.y = 0.015
  bundle.add(writing)
  return bundle
}

export function prepareFirstScriptRoom() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x5d5145)
  const room = buildRehearsal()
  const table = makeWorktable()
  const pages = makeRangerPages()
  for (const root of [room, table])
    root.traverse((part) => {
      if (part instanceof THREE.Mesh) part.receiveShadow = true
    })
  const window = new THREE.DirectionalLight(0xffdec0, 2.45)
  window.position.set(-5.4, 6.0, 1.65)
  window.castShadow = true
  window.shadow.mapSize.set(1024, 1024)
  window.shadow.camera.top = 4
  window.shadow.camera.bottom = -4
  window.shadow.normalBias = 0.018
  const bounce = new THREE.PointLight(0xd0d8dd, 6.7, 7.1, 1.53)
  bounce.position.set(1.43, 2.6, -0.92)
  scene.add(room, table, pages, window, bounce, new THREE.HemisphereLight(0xf0dfc7, 0x626174, 1.55))
  const kuroro = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find((it) => it.id === 'chrollo-lucilfer')!,
      'child',
    ),
  )
  const paku = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find((it) => it.id === 'pakunoda')!,
      'child',
    ),
  )
  const sheera = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sheila')!),
  )
  const salassa = addInvitationActor(
    scene,
    buildSupporting(namedSupporting.find((it) => it.id === 'sarasa')!),
  )
  const book = prepareDinoBook(sheera.cast)
  return { scene, pages, kuroro, paku, sheera, salassa, book }
}
type Room = ReturnType<typeof prepareFirstScriptRoom>
type Actor = Room['kuroro']

function face(actor: Actor, t: number, expression: Partial<typeof EXPRESSION_REST>) {
  softenInvitationNeck(actor.cast)
  const blink = Math.max(0, 1 - Math.abs((t % 3.04) - 1.17) / 0.113)
  drawExpressionFace(
    actor.face,
    {
      ...EXPRESSION_REST,
      ...expression,
      eye: (expression.eye ?? 0.91) * (1 - 0.87 * blink),
    },
    t + 200,
  )
}

function handTo(
  cast: CastModel,
  action: {
    side: number
    point: THREE.Vector3
    weight: number
    pose: HumanHandPose
    pole?: THREE.Vector3
  },
) {
  const { side, point, weight, pose, pole } = action
  const root = cast.rig.arms[side]
  const hinge = cast.model.joints.elbows[side]
  const end = cast.model.joints.hands[side]
  reachHumanLimb({ root, hinge, end }, point, { weight, pole, reference: root.quaternion.clone() })
  humanHandRig(end)?.pose(pose, weight)
}

function kuroroWithScript(stage: Room, t: number, jaw: number) {
  const { kuroro, pages } = stage
  const { cast } = kuroro
  const { model } = cast
  const pitch = accent(t, [9.02, 9.67, 10.48, 11.28])
  const offer = smoothstep(t, 9.38, 10.74)
  const letGo = smoothstep(t, 11.05, 11.31)
  const proud = accent(t, [11.69, 12.3, 12.95, 13.95])
  const reminder = accent(t, [13.35, 13.81, 14.72, 15.26])
  const answer = smoothstep(t, 17.24, 17.91)
  model.root.position.set(-0.682, 0, 0.279)
  model.root.rotation.y = 1.4 + 0.31 * proud - 0.28 * answer
  model.animate(200 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.13 * offer * (1 - letGo) + 0.065 * pitch
      rig.torso.rotation.y += 0.24 * pitch - 0.19 * answer
      rig.head.rotation.x += 0.14 * pitch + 0.15 * proud - 0.095 * answer
      rig.head.rotation.y += 0.42 * proud + 0.39 * reminder - 0.22 * answer
      rig.head.rotation.z -= 0.083 * answer
      rig.arms[0].rotation.set(-0.3 - 0.42 * answer - 0.4 * reminder, 0.14, -0.19 - 0.1 * answer)
      model.joints.elbows[0].rotation.x = -0.52 - 0.59 * answer - 0.45 * reminder
      rig.arms[1].rotation.set(-0.5 + 0.28 * letGo, -0.08, 0.17)
      model.joints.elbows[1].rotation.x = -1.02 + 0.61 * letGo
    },
  })
  settleOn(model.root, model.joints.feet)
  const receive = smoothstep(t, 11.31, 12.35)
  const lower = smoothstep(t, 14.06, 14.75)
  pages.position.set(
    lerp(lerp(-0.452, -0.15, offer) + 0.25 * receive, stackAt.x + 0.324, lower),
    lerp(1.012 + 0.075 * offer + 0.025 * receive, stackAt.y, lower),
    lerp(lerp(0.351, 0.55, offer) + 0.14 * receive, stackAt.z + 0.077, lower),
  )
  pages.rotation.set(
    (0.16 - 0.35 * receive) * (1 - lower),
    -0.34 + 0.04 * receive,
    -0.13 * (1 - lower),
  )
  handTo(cast, {
    side: 1,
    point: pages.localToWorld(new THREE.Vector3(-0.092, -0.018, 0.046)),
    weight: 1 - letGo,
    pose: 'book',
  })
  face(kuroro, t, {
    jaw,
    eye: 0.86 + 0.15 * answer,
    smile: 0.22 + 0.26 * proud + 0.34 * answer,
    gazeY: -0.22 * pitch,
  })
}

function pakuReads(stage: Room, t: number, jaw: number) {
  const { paku, pages } = stage
  const { cast } = paku
  const { model } = cast
  const read = accent(t, [10.33, 11.1, 11.62, 12.4])
  const amaze = accent(t, [11.31, 11.98, 12.72, 13.52])
  const reach = accent(t, [10.26, 10.94, 14.75, 15.08])
  const notice = smoothstep(t, 14.74, 16.06)
  model.root.position.set(0.13, 0, 0.984)
  model.root.rotation.y = -2.72 + 0.26 * notice
  model.animate(200 + t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.1 * read + 0.16 * reach - 0.078 * amaze
      rig.torso.rotation.y -= 0.24 * amaze + 0.16 * notice
      rig.head.rotation.x += 0.23 * read - 0.18 * amaze + 0.2 * reach
      rig.head.rotation.y -= 0.28 * notice
      rig.head.rotation.z += 0.11 * amaze
      rig.arms[0].rotation.set(-0.31 - 0.39 * amaze, 0.17, -0.22)
      model.joints.elbows[0].rotation.x = -0.45 - 0.69 * amaze
      rig.arms[1].rotation.set(-0.24 - 0.68 * reach, -0.19, 0.13)
      model.joints.elbows[1].rotation.x = -0.51 - 0.63 * reach
    },
  })
  settleOn(model.root, model.joints.feet)
  handTo(cast, {
    side: 0,
    point: model.root.localToWorld(new THREE.Vector3(-0.19, 0.67 + 0.16 * amaze, 0.07)),
    pole: model.root.localToWorld(new THREE.Vector3(-0.33, 0.71, -0.08)),
    weight: 0.97,
    pose: 'relaxed',
  })
  handTo(cast, {
    side: 1,
    point: pages.localToWorld(new THREE.Vector3(0.079, -0.017, 0.119)),
    weight: reach,
    pose: 'book',
  })
  face(paku, t, {
    jaw,
    eye: 0.87 + 0.26 * amaze,
    brow: 0.49 * amaze,
    gazeY: -0.38 * read - 0.29 * reach,
    smile: 0.19 + 0.47 * amaze + 0.19 * notice,
    cheekRaise: 0.33 * amaze,
  })
}

function sheeraListens(stage: Room, t: number, jaw: number) {
  const actor = stage.sheera
  const { model } = actor.cast
  const look = accent(t, [11.95, 13.06, 14.82, 15.58])
  const pleased = smoothstep(t, 15.39, 16.85)
  model.root.position.set(0.907, 0, -0.412)
  model.root.rotation.y = -0.92 + 0.16 * look - 0.27 * pleased
  model.animate(t + 200, 'idle', {
    motion(rig) {
      rig.torso.rotation.y += 0.19 * look
      rig.head.rotation.x += 0.24 * look - 0.14 * pleased
      rig.head.rotation.y += 0.22 * pleased
      rig.arms[0].rotation.set(-0.6, 0.12, -0.2)
      model.joints.elbows[0].rotation.x = -0.98
      rig.arms[1].rotation.x -= 0.32 * look
      model.joints.elbows[1].rotation.x -= 0.55 * look
    },
  })
  settleOn(model.root, model.joints.feet)
  holdDinoBook(actor.cast, stage.book, 0)
  face(actor, t, {
    jaw,
    eye: 0.81 + 0.19 * pleased,
    smile: 0.16 + 0.45 * pleased,
    gazeY: -0.42 * look,
  })
}

function salassaAsks(actor: Actor, t: number, jaw: number) {
  const { model } = actor.cast
  const read = accent(t, [12.49, 13.46, 14.28, 15.1])
  const raise = accent(t, [15.96, 16.57, 17.49, 18.12])
  const receive = smoothstep(t, 17.44, 18.73)
  const nod = accent(t, [18.52, 18.76, 18.88, 19.27])
  model.root.position.set(-0.12, 0, -0.545)
  model.root.rotation.y = -0.4 - 0.15 * raise
  model.animate(t + 200, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.17 * read - 0.09 * raise + 0.052 * receive
      rig.figure.rotation.z -= 0.08 * raise
      rig.torso.rotation.y += 0.18 * read - 0.21 * raise
      rig.head.rotation.x += 0.27 * read - 0.18 * raise + 0.16 * nod
      rig.head.rotation.y -= 0.16 * raise + 0.11 * receive
      rig.arms[0].rotation.set(-0.22 - 2.28 * raise, 0.13, -0.2 - 0.34 * raise)
      model.joints.elbows[0].rotation.x = -0.65 + 0.32 * raise
      rig.arms[1].rotation.set(-0.3 - 0.49 * receive, -0.09, 0.18)
      model.joints.elbows[1].rotation.x = -0.48 - 0.53 * receive
    },
  })
  settleOn(model.root, model.joints.feet)
  humanHandRig(model.joints.hands[0])?.pose('relaxed', raise)
  face(actor, t, {
    jaw,
    eye: 0.87 + 0.23 * raise,
    brow: 0.49 * raise,
    gazeY: -0.37 * read + 0.16 * raise,
    smile: 0.26 + 0.47 * raise + 0.22 * receive,
    cheekRaise: 0.38 * raise + 0.25 * receive,
  })
}

export function playFirstScriptRoom(stage: Room, t: number, voice: Voice) {
  kuroroWithScript(stage, t, voice[2] ?? 0)
  pakuReads(stage, t, voice[6] ?? 0)
  sheeraListens(stage, t, voice[8] ?? 0)
  salassaAsks(stage.salassa, t, voice[9] ?? 0)
}

export function firstScriptRoomCamera(camera: THREE.PerspectiveCamera, stage: Room, t: number) {
  camera.up.set(0, 1, 0)
  if (t < 10.5) {
    const fall = smoothstep(t, rehearsalCut, 10.5)
    camera.position.set(2.45 - 0.15 * fall, 2.61 - 0.54 * fall, 1.55 - 0.28 * fall)
    camera.lookAt(0.03, 1.01, 0.19)
    return lerp(35, 38, fall)
  }
  if (t < 11.65) {
    const follow = smoothstep(t, 10.5, 11.65)
    const at = stage.pages.position
    camera.position.set(0.61 + 0.07 * follow, 1.64 - 0.09 * follow, 0.39 + 0.08 * follow)
    camera.lookAt(at.x + 0.028, at.y, at.z)
    return 43
  }
  if (t < 13.5 || (t >= 15.26 && t < 16.42)) {
    camera.position.set(-0.36, 1.37, -0.36)
    camera.lookAt(0.1, 1.24, 0.96)
    return 48
  }
  if (t < 15.26) {
    camera.position.set(2.35, 1.75, 1.29)
    camera.lookAt(0.11, 1.11, 0.05)
    return 37
  }
  if (t < 17.87) {
    const emerge = smoothstep(t, 16.42, 17.65)
    camera.position.set(-0.68 + 0.18 * emerge, 1.31 + 0.12 * emerge, 0.86 + 0.14 * emerge)
    camera.lookAt(-0.13, 1.13 + 0.11 * emerge, -0.52)
    return lerp(41, 46, emerge)
  }
  const response = smoothstep(t, 17.87, 19.9)
  camera.position.set(1.05 - 0.1 * response, 1.44 - 0.07 * response, 0.47 + 0.15 * response)
  camera.lookAt(-0.62, 1.26, 0.24)
  return 45
}
