import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { buildLaunchPod, LIFEBOAT_BAY } from '../../src/lib/tour/lifeboatBayView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import type { Structure, WallSegment } from '@black-whale/scene-kit/tour/types'
import { ease } from './cast'
import { movingHatch } from './podFarewellSet'

const port = LIFEBOAT_BAY
const origin = [121, -30] as const
const gateX = -7.85
const mouthAtHull = [133, -32.25] as const
const portalWidth = 3.52
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const steel = new THREE.MeshStandardMaterial({ color: 0x62626a, roughness: 0.58, metalness: 0.15 })
const warm = new THREE.MeshStandardMaterial({ color: 0x948776, roughness: 0.62, metalness: 0.25 })

function solid(options: {
  size: [number, number, number]
  at: [number, number, number]
  material: THREE.Material
  into: THREE.Group
}) {
  const { size, at, material, into } = options
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  mesh.position.set(...at)
  into.add(mesh)
  return mesh
}

function plate() {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 160
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#372028'
  ink.fillRect(0, 0, 640, 160)
  ink.strokeStyle = '#c6a988'
  ink.lineWidth = 8
  ink.strokeRect(12, 12, 616, 136)
  ink.fillStyle = '#f5ded1'
  ink.font = 'bold 61px Arial'
  ink.textAlign = 'center'
  ink.fillText('EMERGENCY', 320, 100)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return new THREE.Mesh(
    new THREE.PlaneGeometry(1.03, 0.258),
    new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }),
  )
}

function emergencyGate() {
  const root = new THREE.Group()
  const leaves = new THREE.Group()
  root.position.set(gateX, 0, 0)
  const cutout = 1.05
  for (const side of [-1, 1]) {
    solid({ size: [0.17, 3.35, 0.92], at: [0, 1.675, side * 1.55], material: steel, into: root })
    solid({
      size: [0.225, 2.18, 0.083],
      at: [-0.041, 1.08, side * cutout],
      material: warm,
      into: root,
    })
    const leaf = solid({
      size: [0.095, 2.15, cutout],
      at: [0.028, 1.074, (side * cutout) / 2],
      material: steel,
      into: leaves,
    })
    leaf.userData.side = side
  }
  solid({ size: [0.18, 1.21, 2.1], at: [0, 2.755, 0], material: steel, into: root })
  solid({ size: [0.231, 0.085, 2.16], at: [-0.041, 2.17, 0], material: warm, into: root })
  const panel = solid({
    size: [0.065, 0.24, 0.161],
    at: [-0.117, 1.31, 0.91],
    material: warm,
    into: root,
  })
  const button = new THREE.Mesh(
    new THREE.CylinderGeometry(0.041, 0.048, 0.034, 16),
    new THREE.MeshStandardMaterial({
      color: 0xbe6050,
      roughness: 0.44,
      emissive: 0x5a1b12,
      emissiveIntensity: 0.7,
    }),
  )
  button.rotation.z = Math.PI / 2
  button.position.set(-0.051, 0.008, 0.006)
  panel.add(button)
  const sign = plate()
  sign.position.set(-0.105, 1.82, 0.51)
  sign.rotation.y = -Math.PI / 2
  root.add(sign, leaves)
  return {
    root,
    button,
    pose(t: number) {
      const opens = ease(4.91, 6.55, t)
      for (const leaf of leaves.children)
        leaf.position.z = leaf.userData.side * (cutout / 2 + 1.04 * opens)
      const pressed = ease(4.67, 4.8, t) * (1 - ease(4.97, 5.15, t))
      button.position.x = -0.051 + 0.018 * pressed
      button.material.emissiveIntensity = 0.7 + 1.5 * opens
    },
  }
}

function pod(placement: Structure, animateHatch: boolean) {
  const { root, cradle, closed, hatchAt } = buildLaunchPod(THREE, placement)
  root.position.set(placement.at[0] - origin[0], 0, placement.at[1] - origin[1])
  const hatch = animateHatch
    ? movingHatch({ centre: v(hatchAt[0], 1.58, hatchAt[1] + 0.082), inside: false })
    : undefined
  if (hatch) root.add(hatch.root)
  return { root, hatch, closed, cradle }
}

export function escapePodAtSea() {
  const placement = theShip()
    .plans.get('tier-1-c')!
    .structures.find((item) => item.spaceId === port && item.kind === 'lifeboat')!
  const boat = pod(placement, false)
  boat.cradle.removeFromParent()
  return boat.root
}

function openHullWall(wall: WallSegment): WallSegment[] {
  if (
    wall.spaceId !== port ||
    wall.structureId ||
    wall.start[0] !== mouthAtHull[0] ||
    wall.end[0] !== mouthAtHull[0]
  )
    return [wall]
  const below = mouthAtHull[1] - portalWidth / 2
  const above = mouthAtHull[1] + portalWidth / 2
  const lo = Math.min(wall.start[1], wall.end[1])
  const hi = Math.max(wall.start[1], wall.end[1])
  if (lo >= above || hi <= below) return [wall]
  const ranges = [
    [lo, Math.min(hi, below)],
    [Math.max(lo, above), hi],
  ]
  return ranges
    .filter(([a, b]) => a! < b!)
    .map(([a, b]) => ({
      ...wall,
      start: [mouthAtHull[0], wall.start[1] < wall.end[1] ? a! : b!],
      end: [mouthAtHull[0], wall.start[1] < wall.end[1] ? b! : a!],
    }))
}

function baySurface(launchOpening: boolean) {
  const native = theShip()
  const plan = native.plans.get('tier-1-c')!
  const original = native.spaces.get(port)!
  const room = original
  const pods = plan.structures.filter((item) => item.spaceId === port && item.kind === 'lifeboat')
  const ids = new Set(pods.map(({ id }) => id))
  const builtPlan = {
    ...plan,
    spaces: plan.spaces.map((item) => (item.id === port ? room : item)),
    structures: plan.structures.filter(({ id }) => !ids.has(id)),
    walls: plan.walls
      .filter(({ structureId }) => !structureId || !ids.has(structureId))
      .flatMap((wall) => (launchOpening ? openHullWall(wall) : [wall])),
  }
  const ship = {
    ...native,
    spaces: new Map(native.spaces).set(port, room),
    plans: new Map(native.plans).set(plan.tier.id, builtPlan),
  }
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship,
    world: EMPTY_WORLD,
    tierId: plan.tier.id,
    reveal: false,
    dustScale: 0,
  })
  for (const part of built.rooms) {
    for (const object of [
      part.mesh,
      part.fittings,
      part.details,
      part.patterns,
      part.panes,
      part.doors,
    ]) {
      if (object) object.visible = part.spaceId === port
    }
    part.edges.visible = false
    part.seams.visible = false
  }
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.set(-origin[0], -floorOf(room, plan.tier), -origin[1])
  return { root: built.root, pods }
}

function launchPortal(scene: THREE.Scene) {
  const detail = new BanquetDetailBuilder(THREE)
  const x = mouthAtHull[0] - origin[0]
  const z = mouthAtHull[1] - origin[1]
  for (const side of [-1, 1]) {
    detail.box([0.31, 4.4, 0.145], {
      at: [x - 0.11, 2.2, z + side * portalWidth * 0.5],
      colour: 0x767a82,
    })
    detail.box([0.054, 0.48, 0.046], {
      at: [x - 0.36, 3.38, z + side * (portalWidth * 0.5 - 0.09)],
      colour: 0xbe9d65,
      glow: true,
    })
  }
  detail.box([0.31, 1.08, portalWidth], { at: [x - 0.11, 3.94, z], colour: 0x585965 })
  detail.box([0.39, 0.12, portalWidth], { at: [x - 0.095, 0.021, z], colour: 0x585965 })
  scene.add(detail.finish('port-launch-opening'))
  const outside = new THREE.Mesh(
    new THREE.PlaneGeometry(230, 80),
    new THREE.MeshBasicMaterial({ color: 0x131e32 }),
  )
  outside.position.set(33, -7, z)
  outside.rotation.y = -Math.PI / 2
  scene.add(outside)
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(132, 112, 100, 70),
    new THREE.MeshStandardMaterial({
      color: 0x23324a,
      roughness: 0.75,
      metalness: 0.16,
      flatShading: true,
      emissive: 0x141c2b,
    }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.set(59, -3.6, z)
  const verts = water.geometry.attributes.position!
  for (let i = 0; i < verts.count; i++) {
    const h =
      0.19 * Math.sin(0.83 * verts.getX(i) + 0.27 * verts.getY(i)) +
      0.11 * Math.cos(0.79 * verts.getY(i) - 0.19 * verts.getX(i))
    verts.setZ(i, h)
  }
  water.geometry.computeVertexNormals()
  scene.add(water)
}

export function launchBaySet(animateHatch = false, launchOpening = false) {
  const { root, pods } = baySurface(launchOpening)
  const gate = emergencyGate()
  const scene = new THREE.Scene()
  const boats = pods.map((placement, index) => pod(placement, animateHatch && index === 0))
  scene.background = new THREE.Color(0x1c1d23)
  scene.add(
    root,
    gate.root,
    ...boats.map(({ root }) => root),
    new THREE.HemisphereLight(0xe6e4db, 0x695f70, 1.12),
  )
  for (const [x, z, power] of [
    [-7.66, 0.53, 12],
    [-4.4, -1.43, 17],
    [-1.3, 1.25, 20],
    [3.6, 3.5, 13],
    [0, -2.82, 11],
  ]) {
    const lamp = new THREE.PointLight(0xffe4c1, power, 10, 1.58)
    lamp.position.copy(v(x, 3.78, z))
    scene.add(lamp)
  }
  if (launchOpening) launchPortal(scene)
  return { scene, gate, hero: boats[0]! }
}
