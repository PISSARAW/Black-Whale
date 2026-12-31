import * as THREE from 'three'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'

type Point = readonly [number, number, number]
type Paint = (color: number, opacity: number) => THREE.MeshBasicMaterial
type Portrait = { head: THREE.Object3D; profile: HumanProfile; version: number; paint: Paint }

function solid(geometry: THREE.BufferGeometry, material: THREE.Material, at: Point) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...at)
  return mesh
}

function line(points: readonly Point[], material: THREE.Material, width = 0.0015) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)))
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 12, width, 5, false), material)
}

function faceShell({ head, profile, paint }: Portrait) {
  const stations = [
    [0, -0.233],
    [0.034, -0.226],
    [0.062, -0.206],
    [0.093, -0.159],
    [0.114, -0.115],
    [0.132, -0.058],
    [0.144, 0.013],
    [0.144, 0.065],
    [0.138, 0.117],
    [0.124, 0.16],
    [0.084, 0.194],
    [0, 0.218],
  ]
  const shape = new THREE.LatheGeometry(
    stations.map(([r, y]) => new THREE.Vector2(r, y)),
    40,
  )
  const position = shape.getAttribute('position')
  const tones: number[] = []
  for (let i = 0; i < position.count; i++) {
    const { x, y, z } = new THREE.Vector3().fromBufferAttribute(position, i)
    const forward = z > 0
    const radius = forward ? 1.29 : 0.91
    const depth = z * radius
    const side = Math.abs(x) > 0.097 || !forward
    const tone = side ? (x > 0 ? 0.73 : 0.88) : y < -0.17 ? 0.91 : 1
    position.setZ(i, depth)
    tones.push(tone, tone * 0.991, tone * 0.985)
  }
  shape.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3))
  shape.computeVertexNormals()
  const skin = new THREE.MeshBasicMaterial({ color: profile.skin, vertexColors: true })
  const edge = paint(0x282222, 1).clone()
  edge.side = THREE.BackSide
  const ink = new THREE.Mesh(shape, edge)
  ink.scale.set(1.023, 1.008, 1.018)
  head.add(ink, new THREE.Mesh(shape, skin))
}

function eyes({ head, paint }: Portrait) {
  const ink = paint(0x362b2b, 1)
  const white = paint(0xeee9e2, 1)
  for (const sign of [-1, 1]) {
    const socket = [
      [0.041, 0.014],
      [0.061, 0.026],
      [0.092, 0.029],
      [0.114, 0.024],
      [0.098, 0.013],
      [0.07, 0.009],
    ].map(([x, y]) => new THREE.Vector2(sign * x, y))
    const eye = new THREE.ShapeGeometry(new THREE.Shape(socket))
    head.add(solid(eye, white, [0, 0, 0.172]))
    head.add(solid(new THREE.CircleGeometry(0.0065, 12), ink, [sign * 0.082, 0.02, 0.175]))
    head.add(
      line(
        [
          [sign * 0.04, 0.015, 0.176],
          [sign * 0.072, 0.03, 0.178],
          [sign * 0.115, 0.024, 0.174],
        ],
        ink,
        0.0017,
      ),
    )
    head.add(
      line(
        [
          [sign * 0.03, 0.047, 0.18],
          [sign * 0.078, 0.06, 0.182],
          [sign * 0.118, 0.05, 0.172],
        ],
        ink,
        0.0021,
      ),
    )
  }
}

function noseAndMouth({ head, profile, paint }: Portrait) {
  const tone = new THREE.Color(profile.skin)
  const shade = paint(tone.clone().multiplyScalar(0.71).getHex(), 1)
  const lit = paint(tone.clone().multiplyScalar(1.07).getHex(), 1)
  const ink = paint(tone.clone().multiplyScalar(0.36).getHex(), 1)
  const ridge: Point = [0, 0.019, 0.182]
  const tip: Point = [0.008, -0.081, 0.233]
  const base: Point = [-0.005, -0.098, 0.172]
  for (const sign of [-1, 1]) {
    const cheek: Point = [sign * 0.024, -0.077, 0.163]
    const positions =
      sign === -1 ? [ridge, cheek, tip, tip, cheek, base] : [tip, cheek, ridge, base, cheek, tip]
    const panel = new THREE.BufferGeometry()
    panel.setAttribute('position', new THREE.Float32BufferAttribute(positions.flat(), 3))
    head.add(new THREE.Mesh(panel, sign === -1 ? lit : shade))
  }
  head.add(
    line(
      [
        [0.021, -0.085, 0.183],
        [0.009, -0.092, 0.205],
        [-0.008, -0.094, 0.178],
      ],
      ink,
      0.00165,
    ),
    line(
      [
        [-0.036, -0.129, 0.139],
        [-0.012, -0.123, 0.152],
        [0.008, -0.125, 0.152],
        [0.034, -0.128, 0.14],
      ],
      ink,
      0.0018,
    ),
    line(
      [
        [-0.018, -0.146, 0.141],
        [0.009, -0.149, 0.148],
        [0.024, -0.145, 0.136],
      ],
      shade,
      0.0018,
    ),
  )
}

function ears({ head, profile, paint }: Portrait) {
  const skin = paint(profile.skin, 1)
  const ink = paint(new THREE.Color(profile.skin).multiplyScalar(0.54).getHex(), 1)
  for (const sign of [-1, 1]) {
    const ear = solid(new THREE.SphereGeometry(1, 12, 10), skin, [sign * 0.143, -0.035, 0.007])
    ear.scale.set(0.026, 0.039, 0.037)
    ear.rotation.z = sign * -0.19
    head.add(
      ear,
      line(
        [
          [sign * 0.157, -0.012, 0.037],
          [sign * 0.165, -0.026, 0.041],
          [sign * 0.151, -0.05, 0.038],
        ],
        ink,
        0.0015,
      ),
    )
  }
}

type Lock = { start: Point; bend: Point; tip: Point; width: number }
const locks: readonly Lock[] = [
  {
    start: [-0.122, 0.102, 0.069],
    bend: [-0.155, 0.178, 0.08],
    tip: [-0.181, 0.23, 0.055],
    width: 0.04,
  },
  {
    start: [-0.098, 0.123, 0.121],
    bend: [-0.148, 0.205, 0.117],
    tip: [-0.182, 0.292, 0.053],
    width: 0.049,
  },
  {
    start: [-0.067, 0.123, 0.132],
    bend: [-0.109, 0.234, 0.128],
    tip: [-0.109, 0.34, 0.054],
    width: 0.052,
  },
  {
    start: [-0.031, 0.133, 0.137],
    bend: [-0.056, 0.242, 0.097],
    tip: [-0.037, 0.363, 0.018],
    width: 0.056,
  },
  {
    start: [0.013, 0.126, 0.133],
    bend: [0.001, 0.233, 0.094],
    tip: [0.021, 0.331, 0.014],
    width: 0.052,
  },
  {
    start: [0.053, 0.133, 0.111],
    bend: [0.051, 0.219, 0.08],
    tip: [0.084, 0.302, -0.017],
    width: 0.054,
  },
  {
    start: [0.087, 0.116, 0.089],
    bend: [0.115, 0.193, 0.038],
    tip: [0.155, 0.263, -0.044],
    width: 0.061,
  },
  {
    start: [0.119, 0.09, 0.04],
    bend: [0.151, 0.155, 0.006],
    tip: [0.182, 0.215, -0.089],
    width: 0.054,
  },
  {
    start: [0.11, 0.056, -0.014],
    bend: [0.153, 0.111, -0.051],
    tip: [0.156, 0.168, -0.144],
    width: 0.042,
  },
]

function strand(lock: Lock, colors: readonly THREE.Color[]) {
  const path = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(...lock.start),
    new THREE.Vector3(...lock.bend),
    new THREE.Vector3(...lock.tip),
  )
  const positions: number[] = [],
    color: number[] = [],
    index: number[] = []
  for (let cross = 0; cross < 5; cross++) {
    const t = cross / 4
    const center = path.getPoint(t)
    const scale = lock.width * Math.max(0.024, (1 - t) ** 0.74)
    const base = colors[0].clone().lerp(colors[1], Math.min(1, t * 1.5))
    for (const [x, z, tone] of [
      [-1, 0, 0.66],
      [0, 0.54, 1.08],
      [1, 0, 0.89],
      [0, -0.38, 0.83],
    ]) {
      positions.push(center.x + x * scale, center.y, center.z + z * scale)
      color.push(base.r * tone, base.g * tone, base.b * tone)
    }
    if (cross === 4) continue
    for (let edge = 0; edge < 4; edge++) {
      const a = cross * 4 + edge,
        b = cross * 4 + ((edge + 1) % 4)
      index.push(a, b, a + 4, b, b + 4, a + 4)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3))
  geometry.setIndex(index)
  return geometry
}

function hair({ head, profile, version, paint }: Portrait) {
  const color = new THREE.Color(profile.hair)
  const root = color.clone().multiplyScalar(version === 2 ? 0.31 : 0.55)
  const cap = solid(
    new THREE.SphereGeometry(1, 24, 16),
    paint(root.getHex(), 1),
    [0, 0.122, -0.042],
  )
  cap.scale.set(0.143, 0.102, 0.137)
  head.add(cap)
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
  const sweep = version === 1 ? -0.037 : 0
  const lift = version === 2 ? 0.035 : 0
  for (const lock of locks) {
    const [x, y, z] = lock.tip
    const tip: Point = [x + sweep, y + lift, z - lift]
    head.add(new THREE.Mesh(strand({ ...lock, tip }, [root, color]), material))
  }
  if (version === 1) {
    head.add(
      line(
        [
          [-0.093, 0.138, 0.131],
          [-0.133, 0.096, 0.161],
          [-0.136, 0.045, 0.147],
          [-0.122, -0.003, 0.14],
        ],
        paint(profile.hair, 1),
        0.0037,
      ),
    )
  }
}

export function sculptGenthruHead(options: Portrait) {
  const { head } = options
  head.clear()
  faceShell(options)
  eyes(options)
  noseAndMouth(options)
  ears(options)
  hair(options)
  head.name = 'genthru-portrait'
}
