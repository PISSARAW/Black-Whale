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

  function piece({
    geometry,
    color,
    x,
    y,
    z,
    pitch = 0,
    yaw = 0,
    roll = 0,
  }: {
    geometry: THREE.BufferGeometry
    color: string
    x: number
    y: number
    z: number
    pitch?: number
    yaw?: number
    roll?: number
  }) {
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

  function box({
    width,
    height,
    depth,
    color,
    x,
    y,
    z,
    pitch = 0,
  }: {
    width: number
    height: number
    depth: number
    color: string
    x: number
    y: number
    z: number
    pitch?: number
  }) {
    piece({ geometry: new THREE.BoxGeometry(width, height, depth), color, x, y, z, pitch })
  }

  box({ width: 26, height: 0.3, depth: 10.4, color: '#a09578', x: 0, y: -0.15, z: -1.6 })
  box({ width: 24.4, height: 0.06, depth: 7.5, color: '#66634f', x: 0, y: -0.025, z: -0.15 })
  box({ width: 25.8, height: 0.35, depth: 3.8, color: '#5c6742', x: 0, y: -0.195, z: 4.65 })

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
      piece({
        geometry: new THREE.ShapeGeometry(outline),
        color,
        x,
        y: 0.005 + random() * 0.014,
        z,
        pitch: -Math.PI / 2,
      })
    }
  }
  box({ width: 1.63, height: 0.075, depth: 1.63, color: '#736449', x: -8.02, y: -0.004, z: 2.64 })

  const timber = '#4c3028'
  const timberEdge = '#65473a'
  function windowAt({
    x,
    y,
    z,
    width,
    height,
  }: {
    x: number
    y: number
    z: number
    width: number
    height: number
  }) {
    box({ width: width + 0.18, height: height + 0.17, depth: 0.08, color: timber, x, y, z })
    box({ width, height, depth: 0.035, color: '#7896a0', x, y, z: z + 0.053 })
    for (const h of [-0.25, 0, 0.25]) {
      box({
        width,
        height: 0.037,
        depth: 0.03,
        color: '#e1d8b8',
        x,
        y: y + h * height,
        z: z + 0.081,
      })
    }
    box({ width: 0.044, height, depth: 0.03, color: '#e1d8b8', x, y, z: z + 0.081 })
    box({
      width: width + 0.12,
      height: 0.075,
      depth: 0.14,
      color: '#bbae91',
      x,
      y: y - height / 2 - 0.06,
      z: z + 0.037,
    })
  }
  function house({
    x,
    width,
    y,
    front,
    wall,
    roof,
    dormer = false,
  }: {
    x: number
    width: number
    y: number
    front: number
    wall: string
    roof: string
    dormer?: boolean
  }) {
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
    box({ width, height: y, depth, color: wall, x, y: y / 2, z: (front + back) / 2 })
    box({ width, height: 0.43, depth: 0.15, color: '#9d977d', x, y: 0.215, z: front + 0.02 })
    for (const h of [0.53, y * 0.49, y - 0.09]) {
      box({
        width: width + 0.05,
        height: 0.18,
        depth: 0.12,
        color: timber,
        x,
        y: h,
        z: front + 0.035,
      })
    }
    for (const side of [-1, 1]) {
      box({
        width: 0.18,
        height: y,
        depth: 0.18,
        color: timber,
        x: x + side * (width / 2 - 0.068),
        y: y / 2,
        z: front + 0.025,
      })
      box({
        width: 0.12,
        height: y * 0.48,
        depth: 0.15,
        color: timberEdge,
        x: x + side * width * 0.18,
        y: y * 0.74,
        z: front + 0.029,
      })
      windowAt({
        x: x + side * width * 0.245,
        y: y * 0.74,
        z: front + 0.095,
        width: 0.68,
        height: 0.9,
      })
    }
    windowAt({ x: x + width * 0.245, y: y * 0.26, z: front + 0.095, width: 0.77, height: 0.97 })
    const doorX = x - width * 0.23
    box({
      width: 1.02,
      height: 2.09,
      depth: 0.095,
      color: timber,
      x: doorX,
      y: 1.045,
      z: front + 0.045,
    })
    box({
      width: 0.8,
      height: 1.96,
      depth: 0.046,
      color: '#74533c',
      x: doorX,
      y: 0.98,
      z: front + 0.105,
    })
    box({
      width: 1.1,
      height: 0.1,
      depth: 0.26,
      color: '#b0a182',
      x: doorX,
      y: 0.05,
      z: front + 0.18,
    })
    const slope = 0.56
    const span = 2.36
    const center = (front + back) / 2

    function buildHouseRoof() {
      for (const side of [-1, 1]) {
        const end = new THREE.Shape()
        end.moveTo(-span, -0.07)
        end.lineTo(span, -0.07)
        end.lineTo(0, 0.63 + (span / 2) * Math.tan(slope))
        end.closePath()
        piece({
          geometry: new THREE.ShapeGeometry(end),
          color: wall,
          x: x + (width / 2) * side,
          y,
          z: center,
          pitch: 0,
          yaw: (Math.PI / 2) * side,
        })
      }
      for (const side of [-1, 1]) {
        box({
          width: width + 0.45,
          height: 0.17,
          depth: span / Math.cos(slope),
          color: roof,
          x,
          y: y + 0.63,
          z: center + (side * span) / 2,
          pitch: side * slope,
        })
        for (let rank = 1; rank < 7; rank++) {
          const run = (rank / 7) * span
          const lineY = y + 0.63 + (span / 2 - run) * Math.tan(slope) + 0.079
          box({
            width: width + 0.44,
            height: 0.035,
            depth: 0.044,
            color: '#774537',
            x,
            y: lineY,
            z: center + side * run,
            pitch: side * slope,
          })
        }
      }
      box({
        width: width + 0.53,
        height: 0.13,
        depth: 0.14,
        color: '#884c3a',
        x,
        y: y + 1.4,
        z: center,
      })
      if (dormer) {
        box({
          width: 1.16,
          height: 0.77,
          depth: 0.71,
          color: wall,
          x: x + 0.29,
          y: y + 1.04,
          z: center + 1.01,
        })
        windowAt({ x: x + 0.29, y: y + 1.08, z: center + 1.37, width: 0.49, height: 0.42 })
        box({
          width: 1.34,
          height: 0.12,
          depth: 0.95,
          color: roof,
          x: x + 0.29,
          y: y + 1.48,
          z: center + 1.01,
          pitch: 0.32,
        })
      }
    }
    buildHouseRoof()
  }

  house({
    x: -9.85,
    width: 4.4,
    y: 5.26,
    front: -3.93,
    wall: '#e6d9aa',
    roof: '#996047',
    dormer: true,
  })
  house({ x: -5.4, width: 4.39, y: 5.64, front: -3.84, wall: '#e0cf9f', roof: '#99533e' })
  house({
    x: -0.88,
    width: 4.6,
    y: 5.99,
    front: -3.97,
    wall: '#eee0b4',
    roof: '#994e3a',
    dormer: true,
  })
  house({ x: 3.96, width: 4.98, y: 5.58, front: -4.01, wall: '#ded4a9', roof: '#a56845' })
  house({
    x: 9.08,
    width: 4.76,
    y: 5.91,
    front: -3.81,
    wall: '#e8dcb3',
    roof: '#8f4e3e',
    dormer: true,
  })

  for (let index = 0; index < 19; index++) {
    const x = -11.85 + index * 1.32
    const light = index % 4 === 1 ? '#cabc9d' : '#d6c9ac'
    box({ width: 1.306, height: 0.48, depth: 0.52, color: light, x, y: 0.24, z: 3.42 })
    box({ width: 1.306, height: 0.21, depth: 0.65, color: '#ede0bd', x, y: 0.584, z: 3.42 })
  }

  function tree(x: number, z: number, size: number) {
    piece({
      geometry: new THREE.CylinderGeometry(0.12 * size, 0.25 * size, 2.6 * size, 8),
      color: '#684c37',
      x,
      y: 1.3 * size,
      z,
    })
    for (const side of [-1, 1]) {
      piece({
        geometry: new THREE.CylinderGeometry(0.07 * size, 0.14 * size, 1.3 * size, 6),
        color: '#684c37',
        x: x + side * 0.25 * size,
        y: 2.22 * size,
        z,
        pitch: -0.19,
        yaw: 0,
        roll: side * -0.46,
      })
    }
    for (let index = 0; index < 9; index++) {
      const angle = index * 2.4
      const crown = new THREE.IcosahedronGeometry(size * (0.62 + random() * 0.34), 1)
      crown.scale(1.2, 0.79, 1)
      piece({
        geometry: crown,
        color: foliage[index % foliage.length],
        x: x + Math.sin(angle) * size * 0.66,
        y: size * (2.64 + random() * 0.63),
        z: z + Math.cos(angle) * size * 0.67,
        pitch: 0,
        yaw: angle,
      })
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
