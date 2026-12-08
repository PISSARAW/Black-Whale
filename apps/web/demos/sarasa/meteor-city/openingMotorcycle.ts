import * as THREE from 'three'
import { box } from './openingSet'

type Point = readonly [number, number, number]
const palette = {
  paint: 0x556b63,
  wornPaint: 0x818b70,
  rubber: 0x272b2c,
  alloy: 0x7d8179,
  frame: 0x49494a,
  exhaust: 0x665f55,
}

function solid(geometry: THREE.BufferGeometry, colour: number, at: Point) {
  const part = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: colour, roughness: 0.79 }),
  )
  part.position.set(...at)
  part.castShadow = true
  part.receiveShadow = true
  return part
}

function tube([a, b]: [Point, Point], radius: number, colour: number) {
  const first = new THREE.Vector3(...a)
  const last = new THREE.Vector3(...b)
  const axis = last.clone().sub(first)
  const part = solid(
    new THREE.CylinderGeometry(radius, radius, axis.length(), 8),
    colour,
    [0, 0, 0],
  )
  part.position.copy(first.lerp(last, 0.5))
  part.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP, axis.normalize())
  return part
}

function across(
  [y, z]: [number, number],
  radius: number,
  { width, colour }: { width: number; colour: number },
) {
  return tube(
    [
      [-width / 2, y, z],
      [width / 2, y, z],
    ],
    radius,
    colour,
  )
}

function wheel(route: number) {
  const rim = new THREE.Group()
  rim.position.set(0, 0.275, route)
  const tyre = solid(new THREE.TorusGeometry(0.223, 0.053, 10, 40), palette.rubber, [0, 0, 0])
  const lip = solid(new THREE.TorusGeometry(0.18, 0.013, 8, 28), palette.alloy, [0, 0, 0])
  tyre.rotation.y = Math.PI / 2
  lip.rotation.y = Math.PI / 2
  rim.add(tyre, lip, across([0, 0], 0.052, { width: 0.13, colour: palette.frame }))
  for (let index = 0; index < 12; index++) {
    const angle = (index / 12) * Math.PI * 2
    rim.add(
      tube(
        [
          [index % 2 ? -0.035 : 0.035, 0, 0],
          [0, 0.186 * Math.cos(angle), 0.186 * Math.sin(angle)],
        ],
        0.0045,
        palette.alloy,
      ),
    )
  }
  for (let index = 0; index < 24; index++) {
    const angle = (index / 24) * Math.PI * 2
    const lug = box(
      [0.081, 0.013, 0.035],
      [0, 0.269 * Math.cos(angle), 0.269 * Math.sin(angle)],
      palette.rubber,
    )
    lug.rotation.x = angle
    rim.add(lug)
  }
  return rim
}

function chassis() {
  const body = new THREE.Group()
  body.add(
    tube(
      [
        [0, 0.27, -0.5],
        [0, 0.66, 0.35],
      ],
      0.025,
      palette.frame,
    ),
    tube(
      [
        [0, 0.29, -0.43],
        [0, 0.27, 0.35],
      ],
      0.024,
      palette.frame,
    ),
    tube(
      [
        [0, 0.27, 0.34],
        [0, 0.72, 0.4],
      ],
      0.025,
      palette.frame,
    ),
    solid(
      new THREE.DodecahedronGeometry(1, 0).scale(0.172, 0.118, 0.247),
      palette.paint,
      [0, 0.647, 0.235],
    ),
    box([0.24, 0.031, 0.78], [0, 0.666, -0.24], 0x3e3a34),
    box([0.214, 0.058, 0.755], [0, 0.7, -0.24], 0x3e3a34),
    box([0.22, 0.105, 0.43], [0, 0.566, -0.4], palette.paint),
    box([0.19, 0.237, 0.255], [0, 0.399, 0.1], palette.frame),
    box([0.108, 0.037, 0.053], [0, 0.591, -0.658], 0x895745),
    tube(
      [
        [-0.135, 0.38, 0.18],
        [-0.168, 0.35, -0.57],
      ],
      0.035,
      palette.exhaust,
    ),
    tube(
      [
        [-0.168, 0.35, -0.24],
        [-0.168, 0.35, -0.68],
      ],
      0.048,
      palette.exhaust,
    ),
  )
  for (let i = 0; i < 5; i++)
    body.add(box([0.211, 0.011, 0.21], [0, 0.351 + 0.024 * i, 0.125], palette.alloy))
  for (const side of [-1, 1]) {
    const x = side * 0.127
    body.add(
      tube(
        [
          [x, 0.32, -0.55],
          [x, 0.57, -0.28],
        ],
        0.036,
        palette.alloy,
      ),
      tube(
        [
          [x, 0.34, -0.55],
          [x, 0.53, -0.34],
        ],
        0.043,
        palette.frame,
      ),
    )
  }
  for (const side of [-1, 1]) {
    for (let stripe = 0; stripe < 3; stripe++) {
      const enamel = box(
        [0.009, 0.052, 0.023],
        [side * 0.15, 0.661, 0.157 + stripe * 0.035],
        0xcbac73,
      )
      enamel.rotation.x = -0.42
      body.add(enamel)
    }
  }
  body.add(across([0.332, -0.055], 0.025, { width: 0.39, colour: palette.rubber }))
  body.add(across([0.361, -0.42], 0.02, { width: 0.34, colour: palette.rubber }))
  return body
}

function frontAssembly() {
  const fork = new THREE.Group()
  fork.position.z = 0.49
  const front = wheel(0.105)
  fork.add(front)
  for (const side of [-1, 1]) {
    const x = side * 0.105
    fork.add(
      tube(
        [
          [x, 0.272, 0.106],
          [x * 0.64, 0.821, -0.126],
        ],
        0.019,
        palette.alloy,
      ),
      tube(
        [
          [x * 0.83, 0.51, 0.011],
          [x * 0.7, 0.762, -0.11],
        ],
        0.028,
        palette.frame,
      ),
      tube(
        [
          [0, 0.828, -0.125],
          [side * 0.232, 0.944, -0.168],
        ],
        0.015,
        palette.alloy,
      ),
      tube(
        [
          [side * 0.192, 0.925, -0.162],
          [side * 0.271, 0.953, -0.181],
        ],
        0.026,
        palette.rubber,
      ),
    )
  }
  const lamp = solid(
    new THREE.CylinderGeometry(0.083, 0.083, 0.11, 12),
    palette.frame,
    [0, 0.745, -0.016],
  )
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.073, 12),
    new THREE.MeshBasicMaterial({ color: 0xb5aa78 }),
  )
  lamp.rotation.x = Math.PI / 2
  glass.position.set(0, 0.745, 0.044)
  const fender = solid(
    new THREE.DodecahedronGeometry(1, 0).scale(0.102, 0.036, 0.196),
    palette.wornPaint,
    [0, 0.548, 0.113],
  )
  fork.add(lamp, glass, fender)
  return { fork, front }
}

export function addRidingGoggles(head: THREE.Object3D) {
  const goggles = new THREE.Group()
  goggles.name = 'lunettes-de-moto-de-phinks'
  goggles.position.set(0, 0.157, 0.155)
  goggles.rotation.x = -0.14
  const strap = solid(
    new THREE.CylinderGeometry(0.184, 0.185, 0.021, 28, 1, true),
    0x332c26,
    [0, -0.002, -0.155],
  )
  strap.scale.z = 0.88
  goggles.add(strap, box([0.048, 0.016, 0.025], [0, -0.002, 0.019], 0x322924))
  for (const side of [-1, 1]) {
    const lens = new THREE.Group()
    lens.position.set(side * 0.076, 0, 0.003)
    lens.rotation.y = side * 0.26
    const frame = solid(new THREE.TorusGeometry(0.045, 0.009, 8, 24), 0x302b26, [0, 0, 0.026])
    frame.scale.set(1.34, 0.92, 0.78)
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 18, 12).scale(1.28, 0.84, 0.27),
      new THREE.MeshPhysicalMaterial({
        color: 0xbb7333,
        roughness: 0.21,
        metalness: 0.21,
        clearcoat: 0.85,
        emissive: 0x8c4c22,
        emissiveIntensity: 0.1,
      }),
    )
    glass.position.z = 0.025
    const glint = solid(
      new THREE.SphereGeometry(1, 8, 6).scale(0.021, 0.004, 0.002),
      0xe9bd74,
      [-0.017, 0.012, 0.033],
    )
    glint.rotation.z = -0.23
    lens.add(frame, glass, glint)
    goggles.add(lens)
  }
  head.add(goggles)
}

export function buildOpeningMotorcycle(scene: THREE.Scene) {
  const root = new THREE.Group()
  root.name = 'moto-de-phinks'
  const body = chassis()
  const back = wheel(-0.585)
  const { fork, front } = frontAssembly()
  root.add(body, back, fork)
  scene.add(root)
  return { root, back, front, fork }
}
