import * as THREE from 'three'
import { aspect, type Point } from '../geography'
import { coastDistance } from '../terrainField'
import { atlasKit } from './atlasKit'
import { groundHeight, oceanLevel, worldPoint } from './terrainSurface'

type Kit = ReturnType<typeof atlasKit>

function hull() {
  return new THREE.Shape()
    .moveTo(-1.06, 0)
    .quadraticCurveTo(-0.49, -0.5, 0.62, -0.35)
    .lineTo(0.9, -0.25)
    .lineTo(0.9, 0.25)
    .lineTo(0.62, 0.35)
    .quadraticCurveTo(-0.49, 0.5, -1.06, 0)
    .closePath()
}

function skiff(point: Point, bearing: number, paint: string) {
  const kit = atlasKit()
  kit.root.position.copy(worldPoint(point, oceanLevel + 0.012))
  kit.root.rotation.y = bearing
  const shape = hull()
  kit.mesh(
    'coque',
    () =>
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.15,
        bevelEnabled: true,
        bevelSize: 0.06,
        bevelThickness: 0.068,
        bevelSegments: 2,
      }),
    { color: paint, at: [0, -0.06, 0] },
  ).rotation.x = -Math.PI / 2
  kit
    .mesh('fond', () => new THREE.ShapeGeometry(shape), { color: '#5a493e', at: [0, 0.107, 0] })
    .rotateX(-Math.PI / 2)
    .scale.set(0.9, 0.77, 1)
  for (const x of [-0.46, 0.1, 0.58]) {
    kit.box('#b38a62', [0.115, 0.035, 0.57], [x, 0.15, 0])
  }
  kit.box('#947356', [1.32, 0.03, 0.055], [-0.16, 0.18, 0.1]).rotation.y = -0.28
  return kit.root
}

function addCoastStones(kit: Kit) {
  for (const [index, point] of [
    { x: 267.7, y: 380.3 },
    { x: 270.7, y: 375.35 },
    { x: 275.4, y: 373.4 },
    { x: 272.45, y: 367.85 },
    { x: 269.9, y: 365.1 },
    { x: 270.9, y: 355.75 },
  ].entries()) {
    if (coastDistance(point) < 0.36) continue
    const base = worldPoint(point)
    kit.ovoid(index % 2 ? '#796e64' : '#9a8877', [0.46, 0.28, 0.36], {
      at: [base.x, base.y + 0.04, base.z],
      angular: true,
    })
    kit.ovoid('#aca091', [0.21, 0.13, 0.17], {
      at: [base.x + 0.38, base.y - 0.02, base.z + 0.24],
      angular: true,
    })
  }
}

function addFoam(kit: Kit) {
  let previous: THREE.Vector3 | undefined
  for (let row = 0; row < 38; row++) {
    const y = 353.3 + row * 0.72
    let x = 270
    while (x < 281 && coastDistance({ x, y }) > -0.48) x += 0.15
    if (x >= 281 || coastDistance({ x, y }) < -1.8) {
      previous = undefined
      continue
    }
    const edge = worldPoint({ x, y }, oceanLevel + 0.018)
    if (previous && row % 7) {
      const gap = previous.distanceTo(edge)
      if (gap < 1.4) {
        const foam = kit.ovoid(
          row % 3 ? '#bed0c4' : '#dbe1cc',
          [0.046 + (row % 4) * 0.011, 0.004, gap * 0.57],
          { at: [(edge.x + previous.x) / 2, edge.y, (edge.z + previous.z) / 2] },
        )
        foam.rotation.y = Math.atan2(edge.x - previous.x, edge.z - previous.z)
      }
    }
    previous = edge
  }
}

function addQuaysidePaving(kit: Kit) {
  for (let row = 0; row < 7; row++) {
    const t = row / 7
    for (const side of [-1, 1]) {
      const point = { x: 265.9 - t * 1.52, y: 349.45 - t * 0.82 + side * 0.21 * aspect }
      const base = worldPoint(point, groundHeight(point) + 0.027)
      const slab = kit.box(
        row % 2 ? '#a69885' : '#ad9f8a',
        [0.215, 0.045, 0.375],
        [base.x, base.y, base.z],
      )
      slab.rotation.y = -0.33
      slab.receiveShadow = true
    }
  }
}

export function buildSoufrabiCoastScenery() {
  const kit = atlasKit()
  kit.root.name = 'Rivage et barques de Soufrabi'
  addCoastStones(kit)
  addFoam(kit)
  addQuaysidePaving(kit)
  kit.root.add(
    skiff({ x: 274.2, y: 360.4 }, 0.65, '#7b584a'),
    skiff({ x: 278.5, y: 369.75 }, -0.44, '#557076'),
  )
  return kit.root
}
