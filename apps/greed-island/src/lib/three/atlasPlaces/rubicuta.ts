import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const paving = ['#b2ad93', '#c4bca1', '#a7a78e', '#8f9580', '#b6b19a', '#c8c0aa']
const foliage = ['#365c3b', '#4b7748', '#648950', '#729450', '#527b45']

// Rubicuta, 2011 episode 62. The fronts and parapet face the same paved terrace.
// The ends of the street and the building depths are inferred from the framed views.
export function build(onTerrain = false): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Rubicuta'
  const batches = new Map<string, THREE.BufferGeometry[]>()
  const transform = new THREE.Object3D()
  let seed = 620916
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function piece(
    geometry: THREE.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    pitch = 0,
    yaw = 0,
    roll = 0,
  ) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry
    if (flat !== geometry) geometry.dispose()
    transform.position.set(x, y, z)
    transform.rotation.set(pitch, yaw, roll)
    transform.updateMatrix()
    flat.applyMatrix4(transform.matrix)
    const batch = batches.get(color)
    if (batch) batch.push(flat)
    else batches.set(color, [flat])
  }

  function box(
    width: number,
    height: number,
    depth: number,
    color: string,
    x: number,
    y: number,
    z: number,
    pitch = 0,
  ) {
    piece(new THREE.BoxGeometry(width, height, depth), color, x, y, z, pitch)
  }

  box(26, 0.3, 10.4, '#a09578', 0, -0.15, -1.6)
  box(24.4, 0.06, 7.5, '#66634f', 0, -0.025, -0.15)
  box(25.8, 0.35, 3.8, '#5c6742', 0, -0.195, 4.65)

  for (let row = 0; row < 12; row++) {
    const z = -3.72 + row * 0.61
    let left = -12.1 + (row % 2) * 0.34
    while (left < 11.9) {
      const width = Math.min(0.54 + random() * 0.68, 12.15 - left)
      const depth = 0.52 + random() * 0.08
      const kink = random() * 0.11
      const x = left + width / 2
      left += width
      if (x > -8.7 && x < -7.05 && z > 1.65) continue
      const a = width / 2 - 0.03
      const b = depth / 2
      const outline = new THREE.Shape()
      outline.moveTo(-a + 0.09, -b + kink)
      outline.lineTo(a - 0.1, -b + 0.025)
      outline.lineTo(a, -b * 0.52)
      outline.lineTo(a - kink, b - 0.11)
      outline.lineTo(a - 0.15, b)
      outline.lineTo(-a + 0.1 + kink, b - 0.015)
      outline.lineTo(-a, b * 0.42)
      outline.lineTo(-a + 0.015, -b + 0.1)
      outline.closePath()
      const color = paving[Math.floor(random() * paving.length)]
      piece(new THREE.ShapeGeometry(outline), color, x, 0.005 + random() * 0.014, z, -Math.PI / 2)
    }
  }
  box(1.63, 0.075, 1.63, '#736449', -8.02, -0.004, 2.64)

  const timber = '#4c3028'
  const timberEdge = '#65473a'
  function windowAt(x: number, y: number, z: number, width: number, height: number) {
    box(width + 0.18, height + 0.17, 0.08, timber, x, y, z)
    box(width, height, 0.035, '#7896a0', x, y, z + 0.053)
    for (const h of [-0.25, 0, 0.25]) {
      box(width, 0.037, 0.03, '#e1d8b8', x, y + h * height, z + 0.081)
    }
    box(0.044, height, 0.03, '#e1d8b8', x, y, z + 0.081)
    box(width + 0.12, 0.075, 0.14, '#bbae91', x, y - height / 2 - 0.06, z + 0.037)
  }
  function house(
    x: number,
    width: number,
    y: number,
    front: number,
    wall: string,
    roof: string,
    dormer = false,
  ) {
    const depth = 3.95
    const back = front - depth
    if (
      onTerrain &&
      storeAtlasHouse(root, {
        at: [x, (front + back) / 2],
        size: [width, y, depth],
        wall,
        roof,
        floors: 2,
        use: dormer ? 'inn' : 'shop',
      })
    )
      return
    box(width, y, depth, wall, x, y / 2, (front + back) / 2)
    box(width, 0.43, 0.15, '#9d977d', x, 0.215, front + 0.02)
    for (const h of [0.53, y * 0.49, y - 0.09]) {
      box(width + 0.05, 0.18, 0.12, timber, x, h, front + 0.035)
    }
    for (const side of [-1, 1]) {
      box(0.18, y, 0.18, timber, x + side * (width / 2 - 0.068), y / 2, front + 0.025)
      box(0.12, y * 0.48, 0.15, timberEdge, x + side * width * 0.18, y * 0.74, front + 0.029)
      windowAt(x + side * width * 0.245, y * 0.74, front + 0.095, 0.68, 0.9)
    }
    windowAt(x + width * 0.245, y * 0.26, front + 0.095, 0.77, 0.97)
    const doorX = x - width * 0.23
    box(1.02, 2.09, 0.095, timber, doorX, 1.045, front + 0.045)
    box(0.8, 1.96, 0.046, '#74533c', doorX, 0.98, front + 0.105)
    box(1.1, 0.1, 0.26, '#b0a182', doorX, 0.05, front + 0.18)
    const slope = 0.56
    const span = 2.36
    const center = (front + back) / 2
    for (const side of [-1, 1]) {
      const end = new THREE.Shape()
      end.moveTo(-span, -0.07)
      end.lineTo(span, -0.07)
      end.lineTo(0, 0.63 + (span / 2) * Math.tan(slope))
      end.closePath()
      piece(
        new THREE.ShapeGeometry(end),
        wall,
        x + (width / 2) * side,
        y,
        center,
        0,
        (Math.PI / 2) * side,
      )
    }
    for (const side of [-1, 1]) {
      box(
        width + 0.45,
        0.17,
        span / Math.cos(slope),
        roof,
        x,
        y + 0.63,
        center + (side * span) / 2,
        side * slope,
      )
      for (let rank = 1; rank < 7; rank++) {
        const run = (rank / 7) * span
        const lineY = y + 0.63 + (span / 2 - run) * Math.tan(slope) + 0.079
        box(width + 0.44, 0.035, 0.044, '#774537', x, lineY, center + side * run, side * slope)
      }
    }
    box(width + 0.53, 0.13, 0.14, '#884c3a', x, y + 1.4, center)
    if (dormer) {
      box(1.16, 0.77, 0.71, wall, x + 0.29, y + 1.04, center + 1.01)
      windowAt(x + 0.29, y + 1.08, center + 1.37, 0.49, 0.42)
      box(1.34, 0.12, 0.95, roof, x + 0.29, y + 1.48, center + 1.01, 0.32)
    }
  }

  house(-9.85, 4.4, 5.26, -3.93, '#e6d9aa', '#996047', true)
  house(-5.4, 4.39, 5.64, -3.84, '#e0cf9f', '#99533e')
  house(-0.88, 4.6, 5.99, -3.97, '#eee0b4', '#994e3a', true)
  house(3.96, 4.98, 5.58, -4.01, '#ded4a9', '#a56845')
  house(9.08, 4.76, 5.91, -3.81, '#e8dcb3', '#8f4e3e', true)

  for (let index = 0; index < 19; index++) {
    const x = -11.85 + index * 1.32
    const light = index % 4 === 1 ? '#cabc9d' : '#d6c9ac'
    box(1.306, 0.48, 0.52, light, x, 0.24, 3.42)
    box(1.306, 0.21, 0.65, '#ede0bd', x, 0.584, 3.42)
  }

  function tree(x: number, z: number, size: number) {
    piece(
      new THREE.CylinderGeometry(0.12 * size, 0.25 * size, 2.6 * size, 8),
      '#684c37',
      x,
      1.3 * size,
      z,
    )
    for (const side of [-1, 1]) {
      piece(
        new THREE.CylinderGeometry(0.07 * size, 0.14 * size, 1.3 * size, 6),
        '#684c37',
        x + side * 0.25 * size,
        2.22 * size,
        z,
        -0.19,
        0,
        side * -0.46,
      )
    }
    for (let index = 0; index < 9; index++) {
      const angle = index * 2.4
      const crown = new THREE.IcosahedronGeometry(size * (0.62 + random() * 0.34), 1)
      crown.scale(1.2, 0.79, 1)
      piece(
        crown,
        foliage[index % foliage.length],
        x + Math.sin(angle) * size * 0.66,
        size * (2.64 + random() * 0.63),
        z + Math.cos(angle) * size * 0.67,
        0,
        angle,
      )
    }
  }
  tree(-8.04, 2.66, 1.56)
  tree(-11.25, 5.15, 1.09)
  tree(-5.52, 5.29, 0.97)
  tree(-2.87, 5.08, 1.13)
  tree(0.75, 5.5, 1.25)
  tree(4.01, 4.95, 1.01)
  tree(7.81, 5.45, 1.27)
  tree(11.02, 4.99, 0.99)

  for (const [color, shapes] of batches) {
    const mesh = new THREE.Mesh(
      mergeGeometries(shapes),
      new THREE.MeshStandardMaterial({ color, roughness: 0.89 }),
    )
    shapes.forEach((shape) => shape.dispose())
    mesh.castShadow = true
    mesh.receiveShadow = true
    root.add(mesh)
  }
  return root
}
