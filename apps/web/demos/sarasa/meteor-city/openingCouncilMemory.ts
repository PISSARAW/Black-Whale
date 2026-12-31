import * as THREE from 'three'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import {
  buildSupporting,
  type CastModel,
} from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { ensembleSupporting } from '../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { box } from './openingSet'
import { placeKuroroFoot as placeFoot } from './kuroroFootPlacement'
import { councilReveal as councilCut } from './openingCemeteryPanorama'

export { councilCut }
export const backToNave = 137.37
const table = new THREE.Vector3(6.68, 0.822, -14.88)
const { lerp, smoothstep } = THREE.MathUtils

function elder(scene: THREE.Scene, id: string) {
  const cast = buildSupporting(ensembleSupporting.find((item) => item.id === id)!)
  const replacements = new Map<THREE.Material, THREE.Material>()
  const subdued = (material: THREE.Material) => {
    if (!(material instanceof THREE.MeshBasicMaterial)) return material
    const existing = replacements.get(material)
    if (existing) return existing
    const shaded = material.clone()
    shaded.color.multiply(new THREE.Color(0.43, 0.39, 0.34))
    replacements.set(material, shaded)
    return shaded
  }
  cast.model.lod.near.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    part.castShadow = true
    part.material = Array.isArray(part.material)
      ? part.material.map(subdued)
      : subdued(part.material)
  })
  scene.add(cast.model.root)
  return cast
}

function page(side: number) {
  const panel = new THREE.Group()
  panel.add(
    box([0.174, 0.016, 0.27], [side * 0.088, 0, 0], 0x50342e),
    box([0.157, 0.017, 0.243], [side * 0.084, 0.016, 0], 0xb9a687),
  )
  for (let row = 0; row < 7; row++) {
    panel.add(
      box(
        [0.051 + 0.025 * (row % 3), 0.0015, 0.004],
        [side * 0.084, 0.026, -0.084 + row * 0.026],
        0x65594d,
      ),
    )
  }
  return panel
}

function ledger() {
  const document = new THREE.Group()
  const cover = page(-1)
  document.name = 'registre-du-conseil'
  document.add(page(1), cover)
  // The left board hinges along the spine and folds over the right-hand pages.
  cover.position.y = 0.027
  return { document, cover }
}

export function prepareCouncilMemory(scene: THREE.Scene) {
  const casts = [
    elder(scene, 'council-senior'),
    elder(scene, 'council-reader'),
    elder(scene, 'council-elder-woman'),
  ]
  const { document: record, cover } = ledger()
  const lantern = new THREE.PointLight(0xffb66a, 0, 4.3, 1.8)
  const edge = new THREE.PointLight(0x8caaa9, 0, 3.9, 1.7)
  const readingLight = new THREE.PointLight(0xffce97, 0, 2.1, 1.9)
  readingLight.position.set(6.22, 1.23, -14.29)
  lantern.position.set(6.49, 1.21, -15.42)
  edge.position.set(7.32, 2.63, -16.06)
  const candle = new THREE.Group()
  candle.position.copy(table).add(new THREE.Vector3(-0.19, 0.016, -0.62))
  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.063, 0.071, 0.025, 12),
    new THREE.MeshStandardMaterial({ color: 0x7d654a }),
  )
  const wax = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.02, 0.17, 10),
    new THREE.MeshStandardMaterial({ color: 0xcdad83 }),
  )
  wax.position.y = 0.096
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(1, 10, 8).scale(0.016, 0.034, 0.014),
    new THREE.MeshBasicMaterial({ color: 0xffc181 }),
  )
  flame.position.y = 0.206
  candle.add(foot, wax, flame)
  scene.add(record, lantern, edge, readingLight, candle)
  return { casts, record, cover, lantern, edge, readingLight, candle, flame }
}
type CouncilMemory = ReturnType<typeof prepareCouncilMemory>

const chairs = [
  { x: 7.84, z: -15.43, yaw: -1.37 },
  { x: 5.52, z: -14.31, yaw: 1.52 },
  { x: 5.49, z: -15.45, yaw: 1.26 },
]

function sit(cast: CastModel, t: number, index: number) {
  const { model } = cast
  const anchor = chairs[index]
  const oath = smoothstep(t, 127.98 + index * 0.11, 130.07 + index * 0.14)
  const checkDoor = smoothstep(t, 125.35, 126.22) * (1 - smoothstep(t, 127.78, 128.64))
  const breath = Math.sin(t * 2.02 + index)
  model.root.position.set(anchor.x, -0.294, anchor.z)
  model.root.rotation.y = anchor.yaw
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.065 + 0.047 * oath
      rig.torso.rotation.y += 0.087 * oath
      rig.head.rotation.x += 0.24 - 0.13 * oath + 0.018 * breath
      rig.head.rotation.y +=
        -0.19 * (1 - oath) - index * 0.09 + (index === 0 ? 0.64 : -0.41) * checkDoor
      rig.arms.forEach((arm, side) => {
        arm.rotation.x -= 0.19 + 0.089 * oath
        model.joints.elbows[side].rotation.x -= 0.44 + 0.06 * oath
      })
      rig.legs.forEach((leg, side) => {
        leg.rotation.x -= 1.4
        rig.knees[side].rotation.x += 1.47
      })
    },
  })
  const inward = index === 0 ? -1 : 1
  for (const side of [0, 1]) {
    const point = new THREE.Vector3(
      anchor.x + inward * 0.34,
      0.05,
      anchor.z + (side ? 0.103 : -0.103),
    )
    placeFoot(cast, { point, yaw: anchor.yaw, pitch: 0 }, side)
  }
}

function restHand(cast: CastModel, target: THREE.Vector3, side: number) {
  const chain = {
    root: cast.rig.arms[side],
    hinge: cast.model.joints.elbows[side],
    end: cast.model.joints.hands[side],
  }
  const start = chain.root.getWorldPosition(new THREE.Vector3())
  const pole = new THREE.Vector3(start.x, 1.04, start.z + (side ? 0.4 : -0.39))
  reachHumanLimb(chain, target, { pole, reference: chain.root.quaternion.clone() })
}

export function playCouncilMemory(stage: CouncilMemory, t: number) {
  const active = t >= councilCut && t < backToNave
  stage.casts.forEach(({ model }) => {
    model.root.visible = active
  })
  stage.record.visible = stage.candle.visible = active
  stage.lantern.intensity = active ? 1.92 + 0.13 * Math.sin(t * 25.7) : 0
  stage.edge.intensity = active ? 2.08 : 0
  stage.readingLight.intensity = active ? 0.89 : 0
  if (!active) return
  stage.flame.scale.y = 0.93 + 0.11 * Math.sin(t * 27.1)
  stage.casts.forEach((cast, index) => sit(cast, t, index))
  const trace = smoothstep(t, 123.11, 125.45)
  const close = smoothstep(t, 133.95, 135.53)
  const release = smoothstep(t, 134.73, 135.38)
  stage.record.position.set(table.x - 0.458, table.y + 0.008, table.z + 0.655)
  stage.record.rotation.y = Math.PI / 2
  stage.cover.rotation.z = -3.07 * close
  for (const [index, cast] of stage.casts.entries()) {
    const { x, z } = chairs[index]
    const inward = index === 0 ? -1 : 1
    restHand(cast, new THREE.Vector3(x + inward * 0.22, 0.726, z - 0.153 * inward), 1)
    const atEdge = new THREE.Vector3(x + inward * 0.31, table.y + 0.136, z + 0.078 * inward)
    if (index === 1) {
      const touch = stage.cover.localToWorld(
        new THREE.Vector3(-0.175, 0.056, lerp(0.096, -0.086, trace)),
      )
      atEdge.lerp(touch, 1 - release)
    }
    restHand(cast, atEdge, 0)
  }
}

export function councilMemoryCamera(
  camera: THREE.PerspectiveCamera,
  stage: CouncilMemory,
  t: number,
) {
  const push = smoothstep(t, councilCut, backToNave)
  if (t >= 133.95) {
    camera.position.set(6.18 + 0.12 * push, 1.44 - 0.078 * push, -13.52 - 0.11 * push)
    camera.lookAt(stage.record.position.x + 0.08, 0.93, stage.record.position.z)
    return 49
  }
  camera.position.set(6.49 - 0.07 * push, 1.42 - 0.1 * push, -12.18 - 0.31 * push)
  camera.lookAt(6.62 - 0.036 * push, 1.07 + 0.023 * push, -15.13 - 0.08 * push)
  return lerp(31, 33, push)
}
