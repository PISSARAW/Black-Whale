import * as THREE from 'three'
import { doriasTurretHall } from '../doriasTrailDetails'
import { buildDoriasRoofTowers } from './atlasPlaces/tourelles-dorias'
import { approachStairs } from '../urbanApproach'
import {
  urbanDoor,
  urbanDoorWidth,
  urbanFloorRise,
  urbanPoint,
  type UrbanLot,
} from '../urbanLayout'
import { urbanFloorHeight, worldPoint } from './terrainSurface'
import { upstairsWindow, upstairsWindowWidth, urbanSections, urbanShell } from './urbanSections'

type Triple = [number, number, number]
type Shape = 'box' | 'gable' | 'hip' | 'dome'
type Part = { shape: Shape; at: Triple; size: Triple; color: string; rotation: number }

function gable() {
  const shape = new THREE.Shape([
    new THREE.Vector2(-0.5, -0.5),
    new THREE.Vector2(0, 0.5),
    new THREE.Vector2(0.5, -0.5),
  ])
  return new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)
}

const geometry = {
  box: new THREE.BoxGeometry(1, 1, 1),
  gable: gable(),
  hip: new THREE.CylinderGeometry(0.33, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  dome: new THREE.SphereGeometry(0.5, 14, 8, 0, 2 * Math.PI, 0, Math.PI / 2)
    .scale(1, 2, 1)
    .translate(0, -0.5, 0),
}
const masonry = new THREE.MeshStandardMaterial({ roughness: 0.86 })
const accents = {
  sill: '#e1c4a0',
  frame: '#765b49',
  pane: '#34494d',
}

type Build = { lot: UrbanLot; base: THREE.Vector3; parts: Part[] }

function put(build: Build, part: Omit<Part, 'shape' | 'rotation'> & { shape?: Shape }) {
  const { base, lot } = build
  const [x, y, z] = part.at
  const point = worldPoint(urbanPoint(lot, x, z), base.y + y)
  build.parts.push({
    ...part,
    shape: part.shape ?? 'box',
    rotation: lot.angle ?? 0,
    at: [point.x, point.y, point.z],
  })
}

function roof(build: Build) {
  const { width, height, depth, roof: color, ward } = build.lot
  const style = build.lot.shell ?? ward.plan.roof
  put(build, {
    at: [0, height - 0.045, 0],
    size: [width + 0.31, 0.17, depth + 0.29],
    color: accents.sill,
  })
  if (build.lot.name === doriasTurretHall) {
    put(build, { at: [0, height + 0.09, 0], size: [width + 0.18, 0.18, depth + 0.17], color })
    return
  }
  if (style === 'terrace') {
    put(build, { at: [0, height + 0.18, 0], size: [width + 0.21, 0.36, depth + 0.2], color })
    put(build, {
      at: [0.26, height + 0.55, -0.17],
      size: [width * 0.32, 0.54, depth * 0.39],
      color,
    })
    return
  }
  const rise = style === 'dome' ? width * 0.43 : width * 0.31
  put(build, {
    shape: style,
    at: [0, height + rise / 2, 0],
    size: [width + 0.35, rise, depth + 0.35],
    color,
  })
}

function windowAt(build: Build, at: Triple, side: boolean) {
  const [x, y, z] = at
  put(build, { at, size: side ? [0.08, 0.84, 0.68] : [0.68, 0.84, 0.08], color: accents.sill })
  const front = side ? Math.sign(x) * 0.046 : Math.sign(z) * 0.046
  put(build, {
    at: [x + (side ? front : 0), y + 0.03, z + (side ? 0 : front)],
    size: side ? [0.034, 0.66, 0.48] : [0.48, 0.66, 0.034],
    color: accents.pane,
  })
}

function frontDoor(build: Build) {
  const { depth, shop, roof: color } = build.lot
  const z = depth / 2 + 0.04
  const jamb = urbanDoorWidth(build.lot) / 2 + 0.05
  put(build, { at: [0, 2.23, z], size: [jamb * 2 + 0.14, 0.16, 0.15], color: accents.frame })
  for (const x of [-jamb, jamb]) {
    put(build, { at: [x, 1.15, z], size: [0.1, 2.15, 0.12], color: accents.frame })
  }
  if (!shop) return
  for (let stripe = -3; stripe <= 3; stripe++) {
    put(build, {
      at: [stripe * 0.219, 2.43, z + 0.36],
      size: [0.219, 0.11, 0.68],
      color: stripe % 2 ? accents.sill : color,
    })
    put(build, {
      at: [stripe * 0.219, 2.365, z + 0.693],
      size: [0.219, 0.18, 0.04],
      color: stripe % 2 ? accents.sill : color,
    })
  }
}

function upstairsCasings(build: Build, floor: number) {
  const { width, depth } = build.lot
  const { sill, head } = upstairsWindow
  const opening = upstairsWindowWidth(build.lot)
  const band = head - sill
  for (const z of [-depth / 2 - 0.03, depth / 2 + 0.03]) {
    for (const center of [-width / 4, width / 4]) {
      for (const y of [sill, head]) {
        put(build, {
          at: [center, floor + y, z],
          size: [opening + 0.14, 0.09, 0.12],
          color: accents.sill,
        })
      }
      for (const x of [center - opening / 2, center + opening / 2]) {
        put(build, {
          at: [x, floor + (sill + head) / 2, z],
          size: [0.075, band, 0.1],
          color: accents.sill,
        })
      }
    }
  }
}

function facade(build: Build) {
  const { width, depth, floors, height } = build.lot
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * urbanFloorRise
    put(build, {
      at: [0, y - 0.1, 0],
      size: [width + 0.12, 0.14, depth + 0.12],
      color: accents.sill,
    })
    upstairsCasings(build, y)
    windowAt(build, [-width / 2 - 0.03, Math.min(height - 0.55, y + 0.85), 0], true)
  }
  frontDoor(build)
  if (width > 3.2) {
    for (const x of [-width * 0.34, width * 0.34])
      windowAt(build, [x, 1.38, depth / 2 + 0.03], false)
  }
}

function sign(lot: UrbanLot) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 100
  const context = canvas.getContext('2d')!
  context.fillStyle = lot.roof
  context.fillRect(0, 0, 512, 100)
  context.strokeStyle = '#e2c29a'
  context.lineWidth = 5
  context.strokeRect(7, 7, 498, 86)
  context.font = 'bold 42px Georgia, serif'
  context.textBaseline = 'middle'
  context.textAlign = 'center'
  context.fillStyle = '#fff0d6'
  context.fillText(lot.name!, 256, 51, 470)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.min(lot.width - 0.2, 2.75), lot.shop ? 0.4 : 0.23),
    new THREE.MeshBasicMaterial({ map }),
  )
  plaque.name = lot.name!
  plaque.position.copy(
    worldPoint(
      urbanDoor(lot, lot.shop ? 0.058 : 0.13),
      urbanFloorHeight(lot) + (lot.shop ? 2.7 : 2.24),
    ),
  )
  plaque.rotation.y = (lot.angle ?? 0) + (lot.facing === 1 ? 0 : Math.PI)
  return plaque
}

function drawParts(root: THREE.Group, parts: Part[]) {
  const transform = new THREE.Object3D()
  const color = new THREE.Color()
  for (const shape of Object.keys(geometry) as Shape[]) {
    const batch = parts.filter((part) => part.shape === shape)
    if (!batch.length) continue
    const mesh = new THREE.InstancedMesh(geometry[shape].clone(), masonry.clone(), batch.length)
    mesh.castShadow = true
    mesh.receiveShadow = true
    batch.forEach((part, index) => {
      transform.position.set(...part.at)
      transform.scale.set(...part.size)
      transform.rotation.y = part.rotation
      transform.updateMatrix()
      mesh.setMatrixAt(index, transform.matrix)
      mesh.setColorAt(index, color.set(part.color))
    })
    root.add(mesh)
  }
}

function addDoriasRoof(root: THREE.Group, { lot, base }: Build) {
  if (lot.name !== doriasTurretHall) return
  const towers = buildDoriasRoofTowers(lot.width, lot.depth)
  towers.position.set(base.x, base.y + lot.height - 0.1, base.z)
  towers.rotation.y = lot.angle ?? 0
  root.add(towers)
}

export function addUrbanBuildings(root: THREE.Group, lots: UrbanLot[]) {
  const parts: Part[] = []
  for (const lot of lots) {
    const build = { lot, base: worldPoint(lot.center, urbanFloorHeight(lot)), parts }
    for (const piece of urbanShell(lot)) put(build, piece)
    roof(build)
    addDoriasRoof(root, build)
    facade(build)
    for (const piece of urbanSections(lot)) put(build, piece)
    for (const piece of approachStairs(lot)) put(build, piece)
    const addSign = () => {
      if (
        lot.shop ||
        (lot.streetFront && lot.use !== 'home') ||
        (lot.historic && (lot.use === 'hall' || lot.use === 'inn'))
      ) {
        root.add(sign(lot))
      }
    }
    addSign()
  }
  drawParts(root, parts)
}
