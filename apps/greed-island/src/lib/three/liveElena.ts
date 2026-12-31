import * as THREE from 'three'
import {
  elenaTower as tower,
  towerOutline,
  towerStairRails,
  towerSteps,
  towerWalls,
} from '@black-whale/island-kit/harborInteriors'
import { offset } from '@black-whale/island-kit/placeLayout'
import type { Building } from '../worldBuildings'
import { buildElenaTerminal } from '@black-whale/island-kit/three/atlasPlaces/bureau-quai-tour-elena'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { markAtlasModel } from './atlasPlacement'
import { interiorPortal } from './interiorPortals'
import { guideSign } from '@black-whale/island-kit/three/props'
import { foundationHeight, groundHeight, worldPoint } from './terrainSurface'

type Kit = ReturnType<typeof atlasKit>

const limestone = '#c9b9a2'
const iron = '#243240'
const silver = '#b7c8ca'
const floor = 0.075

function octagon(kit: Kit, [scale, height, y]: [number, number, number], color: string) {
  const shape = new THREE.Shape(
    towerOutline.map(([x, z]) => new THREE.Vector2(x * scale, -z * scale)),
  )
  return kit.mesh(
    `slab ${scale} ${height}`,
    () =>
      new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }).rotateX(
        -Math.PI / 2,
      ),
    { color, at: [0, y, 0] },
  )
}

function roofAndFloor(kit: Kit, source: THREE.Group) {
  const floorMesh = octagon(kit, [1.01, 0.17, floor - 0.17], iron)
  floorMesh.receiveShadow = true
  const cap = octagon(kit, [1.095, 0.22, tower.ceiling], limestone)
  cap.castShadow = true

  const base = source.getObjectByName('Soubassement de la tour d’Elena')!
  base.position.y = -0.12
  const slab = source.getObjectByName('Dalle du terminal d’Elena') as THREE.Mesh
  slab.position.y = floor - 0.07
  slab.receiveShadow = true

  const roof = source.getObjectByName('Toiture de la tour d’Elena')!
  const courses = roof.children.slice(0, -1) as THREE.Mesh<THREE.CylinderGeometry, THREE.Material>[]
  const opposite = new THREE.Group()
  opposite.name = 'Versant opposé de la toiture'
  opposite.rotation.y = Math.PI
  const { thetaStart, thetaLength } = courses[0].geometry.parameters
  const angle = thetaStart + thetaLength / 2
  const normal = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle))
  for (const piece of courses) {
    const other = piece.clone()
    for (const [part, sign] of [
      [piece, 1],
      [other, -1],
    ] as const) {
      const keep = normal.clone().multiplyScalar(sign)
      // The reference is a little wider than a half-circle. Clip the overlap
      // at a common seam so both halves can meet without a double surface.
      const material = part.material.clone()
      material.clippingPlanes = [
        new THREE.Plane().setFromNormalAndCoplanarPoint(keep, kit.root.position),
      ]
      material.clipShadows = true
      part.material = material
      part.castShadow = true
    }
    opposite.add(other)
  }
  roof.position.y = 0.45
  roof.add(opposite)
  kit.root.add(base, slab, roof)
}

function wrapTerminalWalls(source: THREE.Group) {
  const shell = source.getObjectByName('Mur, parement et trois anneaux du terminal')!
  const half = tower.width / 2
  const corner = half - tower.bevel
  for (const [index, panel] of shell.children.entries()) {
    if (!(panel instanceof THREE.Mesh)) continue
    // Refit the radial section to the same eight faces used by movement.
    // The sourced rings keep their cross-sections and follow the new perimeter.
    const geometry = panel.geometry.clone()
    const vertices = geometry.getAttribute('position')
    for (let vertex = 0; vertex < vertices.count; vertex++) {
      const x = vertices.getX(vertex)
      const z = vertices.getZ(vertex)
      const radius = Math.hypot(x, z)
      const square = Math.max(Math.abs(x), Math.abs(z)) / half
      const bevel = (Math.abs(x) + Math.abs(z)) / (half + corner)
      const scale = 1 / Math.max(square, bevel) + (0.114 + (radius - 3.04) * 1.35) / radius
      vertices.setX(vertex, x * scale)
      vertices.setZ(vertex, z * scale)
    }
    geometry.computeVertexNormals()
    panel.geometry = geometry
    panel.position.y = floor + (panel.position.y - 0.29) * 1.13
    panel.scale.y = index === 0 ? (tower.ceiling - floor) / 3.71 : 1.13
    panel.castShadow = true
    panel.receiveShadow = true
  }
  return shell
}

function threshold(kit: Kit, building: Building) {
  const { box, root, ovoid } = kit
  const z = tower.depth / 2
  root.add(
    interiorPortal(
      { axis: 'z', x: 0, z, opening: tower.doorway, height: tower.doorHeight },
      { ceiling: tower.ceiling, wall: kit.surface(limestone), trim: kit.surface('#a0a9a7') },
    ),
  )
  for (const side of [-1, 1]) {
    const leaf = new THREE.Group()
    leaf.position.set(side * 0.83, 0, z + 0.21)
    leaf.rotation.y = side * 1.43
    root.add(leaf)
    leaf.add(box(iron, [0.68, 2.04, 0.09], [-side * 0.345, 1.42, 0]))
    leaf.add(box('#627786', [0.55, 1.75, 0.095], [-side * 0.345, 1.42, 0.02]))
    leaf.add(box('#c3a87c', [0.07, 0.17, 0.11], [-side * 0.59, 1.38, 0.045]))
  }
  kit.mesh('medallion rim', () => new THREE.TorusGeometry(0.22, 0.025, 6, 32), {
    color: '#a5805d',
    at: [0, 3.23, z + 0.13],
  })
  for (let index = 0; index < 12; index++) {
    const angle = (index * Math.PI) / 6
    ovoid(silver, [0.018, 0.018, 0.014], {
      at: [Math.cos(angle) * 0.159, 3.23 + Math.sin(angle) * 0.159, z + 0.15],
    })
  }
  for (const { x, z, width, depth, height } of towerStairRails) {
    box(iron, [width, height, depth], [x, height / 2 + floor, z])
    box('#8eabad', [width + 0.035, 0.065, depth], [x, height + floor, z])
  }
  const base = foundationHeight(building.center)
  for (const step of towerSteps) {
    const height = floor + step.rise
    const end = groundHeight(offset(building.center, 0, step.z + step.depth / 2 + 0.012)) - base
    const slab = step.z > z ? Math.max(height + 0.05, height - end + 0.09) : height
    box('#8c9da1', [tower.landing.width, slab, step.depth], [0, height - slab / 2, step.z])
    box(
      silver,
      [tower.landing.width - 0.075, 0.014, 0.032],
      [0, height + 0.004, step.z - step.depth / 2 + 0.032],
    )
  }
}

function quayApproach(kit: Kit, building: Building) {
  const approach = new THREE.QuadraticBezierCurve(
    new THREE.Vector2(0, 4.05),
    new THREE.Vector2(0, 8.6),
    new THREE.Vector2(-4.48, 10.5),
  )
  const base = foundationHeight(building.center)
  const stone = ['#9b9d92', '#b4b1a2', '#a8a99d']
  for (let row = 0; row < 17; row++) {
    for (const [column, side] of [-1, 0, 1].entries()) {
      const corners = [
        [-1, 0],
        [1, 0],
        [1, 0.96],
        [-1, 0.96],
      ].map(([edge, end]) => {
        const t = (row + end) / 17
        const { x, y } = approach.getPoint(t)
        const normal = approach.getTangent(t)
        const spread = side * 0.57 + edge * 0.275
        const px = x + normal.y * spread
        const pz = y - normal.x * spread
        const height = groundHeight(offset(building.center, px, pz)) - base + 0.036
        return [px, height, pz]
      })
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners.flat(), 3))
      geometry.setIndex([0, 2, 1, 0, 3, 2])
      geometry.computeVertexNormals()
      const paver = new THREE.Mesh(geometry, kit.surface(stone[(row + column * 2) % 3]))
      paver.receiveShadow = true
      kit.root.add(paver)
    }
  }
}

function mountFrieze(frieze: THREE.Object3D) {
  for (const [index, piece] of frieze.children.entries()) {
    const { x, z } = piece.position
    const radius = Math.hypot(x, z)
    const direction = new THREE.Vector2(x / radius, z / radius)
    let nearest:
      { distance: number; wall: (typeof towerWalls)[number]; normal: THREE.Vector2 } | undefined
    for (const wall of towerWalls) {
      const normal = new THREE.Vector2(Math.sin(wall.angle), -Math.cos(wall.angle))
      const alignment = direction.dot(normal)
      if (alignment <= 0) continue
      const distance = (wall.x * normal.x + wall.z * normal.y) / alignment
      if (!nearest || distance < nearest.distance) nearest = { distance, wall, normal }
    }
    if (!nearest) continue
    const { distance, wall, normal } = nearest
    const outside = index >= 104
    const inset = outside ? 0.138 : -0.314
    piece.position.set(
      direction.x * distance + normal.x * inset,
      piece.position.y + (outside ? 0 : 0.08),
      direction.y * distance + normal.y * inset,
    )
    piece.rotation.y = -wall.angle
  }
}

function terminal(kit: Kit, source: THREE.Group) {
  const { root } = kit
  const { x, z, width, depth } = tower.console
  const frieze = source.getObjectByName('Frises du terminal et losanges en façade')!
  const markings = source.getObjectByName('Disque et anneaux du sol')!
  const console = source.getObjectByName('Console du terminal')!
  const display = source.getObjectByName('Grand panneau mural')!
  const hatch = source.getObjectByName('Vantail scellé et marches')!

  mountFrieze(frieze)
  markings.position.set(0, floor - 0.478, 0)
  for (const piece of markings.children) {
    if (piece.position.z === 0.32) piece.position.z = tower.disk.z
  }
  const bounds = new THREE.Box3().setFromObject(console)
  const center = bounds.getCenter(new THREE.Vector3())
  const size = bounds.getSize(new THREE.Vector3())
  console.scale.set(width / size.x, 1, depth / size.z)
  console.position.set(
    x - center.x * console.scale.x,
    floor - bounds.min.y,
    z - center.z * console.scale.z,
  )
  display.scale.set(1.11, 1.24, 1)
  display.position.set(0.1, 0.32, -0.67)
  hatch.position.set(-2.39, 0.61, -2.37)
  hatch.rotation.y = Math.PI / 4
  hatch.scale.setScalar(0.85)
  root.add(frieze, markings, console, display, hatch)
  kit
    .tube({ color: '#c3dcdf', top: 0.61, bottom: 0.58, height: 0.12, at: [0, 4.18, 0], sides: 24 })
    .material.emissive.set('#6e858c')
  const overhead = new THREE.PointLight('#d1f6ff', 27, 7.2, 1.65)
  overhead.position.set(0, 3.75, 0.54)
  const consoleLight = new THREE.PointLight('#8adfed', 4.8, 3.2)
  consoleLight.position.set(x, 1.58, z + 0.33)
  root.add(overhead, consoleLight)
}

export function makeElenaTower(building: Building) {
  const kit = atlasKit()
  kit.root.position.copy(worldPoint(building.center, foundationHeight(building.center)))
  const source = buildElenaTerminal(true)
  source.position.set(0, 0, 0)
  roofAndFloor(kit, source)
  kit.root.add(wrapTerminalWalls(source))
  threshold(kit, building)
  quayApproach(kit, building)
  terminal(kit, source)
  const sign = guideSign({ label: tower.label, arrow: '↑', width: 1.75, color: '#365465' })
  sign.position.copy(worldPoint(offset(building.center, 1.51, 3.66)).sub(kit.root.position))
  kit.root.add(sign)
  return markAtlasModel(kit.root, tower.entry)
}
