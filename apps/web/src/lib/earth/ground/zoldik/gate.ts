import * as T from 'three'
import { type SetPiece, hash } from '../exam/kit'
import type { XYZ } from '../whale/shapes'
import type { Eye } from '../render'
const slate = 0x34353f,
  bronze = 0x455b56,
  edge = 0x616475,
  pale = 0xadb1ba
const heights = [4.2, 6.6, 9.5, 13, 17.4, 23.1, 30.5]
function panel(p: SetPiece, i: number, s: number) {
  const h = heights[i]!,
    w = h * 0.32,
    prev = heights[i - 1]!,
    inner = prev * 0.32
  const face = i % 2 ? 0x8c909b : 0x9ca0ad
  p.box([(s * (w + inner)) / 2, prev / 2, 0], [w - inner, prev, 1.04], face)
  p.box([(s * w) / 2, (h + prev) / 2, 0], [w - 0.034, h - prev, 1.04], face)
  p.box([s * (w - 0.08), h / 2, -0.57], [0.16, h, 0.22], edge)
  p.box([(s * w) / 2, h - 0.08, -0.57], [w, 0.16, 0.22], edge)
  p.box([s * inner, (prev - 0.14) / 2, -0.66], [0.079, prev - 0.14, 0.13], pale)
  p.box([(s * inner) / 2, prev, -0.66], [inner, 0.072, 0.13], pale)
  const y = (h + prev) / 2,
    r = (h - prev) * 0.22
  p.beam([s * 0.07, y + r, -0.63], [s * r, y - r * 0.27, -0.63], {
    radius: (0.041 * h) / 10,
    color: slate,
  })
  p.beam([s * r, y - r * 0.27, -0.63], [s * r, y + r * 0.73, -0.63], {
    radius: (0.041 * h) / 10,
    color: slate,
  })
  for (let j = 1; j <= 6; j++)
    p.add('round', [s * (w - 0.29), (h * j) / 7, -0.56], {
      size: [0.088, 0.088, 0.085],
      color: edge,
    })
}
function dragon(p: SetPiece, s: number) {
  const points: XYZ[] = []
  for (let j = 0; j <= 68; j++) {
    const t = j / 68,
      x = 5.1 + 27 * t,
      y = 33 + 10 * t + 1.23 * Math.sin(t * 21)
    const a: XYZ = [s * x, y, -1.69]
    if (j) p.beam(points[j - 1]!, a, { radius: 1.03 - t * 0.56, color: bronze })
    points.push(a)
    if (j % 2 === 0)
      p.add('cone', [s * x, y + 1.04 - t * 0.47, -1.67], {
        size: [0.35, 1.42 - t * 0.53, 0.35],
        color: slate,
        rotation: [0, 0, -s * 0.44],
      })
    p.add('round', [s * x, y - 0.13, -2.36 + t * 0.44], {
      size: [0.36, 0.4, 0.32],
      color: j % 2 ? 0x66776d : 0x46534f,
    })
  }
  p.add('round', [s * 5.15, 33.55, -1.92], { size: [2.12, 1.76, 1.55], color: bronze })
  p.add('round', [s * 3.47, 33.42, -2.15], { size: [1.68, 0.74, 1.26], color: 0x526962 })
  p.add('round', [s * 4.74, 34.05, -3.36], { size: [0.35, 0.2, 0.13], color: 0xe8c578 })
  p.beam([s * 5.18, 34.5, -2.5], [s * 7.53, 37.9, -2.69], { radius: 0.53, color: bronze, tip: 0 })
  p.beam([s * 4.56, 34.5, -2.16], [s * 5.66, 37.28, -2.5], { radius: 0.4, color: bronze, tip: 0 })
  for (let k = 0; k < 4; k++)
    p.add('cone', [s * (2.5 + k * 0.55), 32.76, -3], {
      size: [0.14, 0.59, 0.14],
      color: 0xe2d6ad,
      rotation: [0, 0, Math.PI],
    })
}
function wall(p: SetPiece, s: number) {
  for (let j = 0; j < 10; j++) {
    const x = s * (14.3 + j * 5.36),
      h = 32 + Math.min(11, j * 2.52)
    p.box([x, h / 2, 0.74], [5.4, h, 2.52], j % 2 ? 0xb7a69b : 0xc2b1a4)
    p.box([x, h, 0.74], [5.46, 0.53, 3.04], slate)
    p.box([x - s * 2.64, h / 2, -0.54], [0.31, h, 0.37], 0x857a77)
    for (let k = 0; k < 42; k++)
      p.box(
        [x + (hash(j, k) - 0.5) * 4.65, h * hash(k, j), -0.528],
        [0.12 + hash(j, k + 9) * 0.8, 0.26, 0.022],
        0xac9f98,
      )
  }
  p.box([s * 10.79, 16, 0], [2.05, 32, 2.8], slate)
  for (let k = 0; k < 28; k++) {
    const y = 1 + k * 1.1
    for (const d of [-1, 1])
      p.add('box', [s * 10.79 + d * 0.4, y, -1.44], {
        size: [0.27, 1.41, 0.2],
        color: bronze,
        rotation: [0, 0, d * 0.64],
      })
  }
  dragon(p, s)
}
function leaf(s: number) {
  const hinge = new T.Group()
  hinge.name = 'gate-leaf'
  hinge.position.x = s * heights[0]! * 0.32
  const door = new T.Mesh(
    new T.BoxGeometry(1.33, 4.18, 1.03),
    new T.MeshLambertMaterial({ color: 0x737886 }),
  )
  door.position.set(-s * 0.67, 2.09, 0)
  hinge.add(door)
  const handle = new T.Mesh(
    new T.TorusGeometry(0.144, 0.032, 7, 18),
    new T.MeshLambertMaterial({ color: 0xe6b968 }),
  )
  handle.position.set(-s * 1.07, 1.4, -0.54)
  hinge.add(handle)
  return hinge
}
// Open only the smallest leaves when walking up to the threshold, on either side.
export function testingGate(p: SetPiece) {
  const hinges = [leaf(-1), leaf(1)]
  p.root.add(...hinges)
  for (const s of [-1, 1]) {
    wall(p, s)
    for (let i = 1; i < heights.length; i++) panel(p, i, s)
  }
  p.box([0, 31.31, 0], [21.5, 1.62, 2.66], slate)
  p.box([0, 32.36, 0], [23, 0.53, 3.23], bronze)
  let angle = 0,
    last = 0
  const area = p.limit
  p.limit = (x, z) => area(x, z) && (Math.abs(z) > 1.64 || (angle > 1.3 && Math.abs(x) < 0.87))
  return ({ x, z, height }: Eye) => {
    const now = performance.now(),
      dt = Math.min(0.09, (now - last) / 1000)
    last = now
    const nearby = Math.abs(x) < 2.1 && Math.abs(z) < 5 && height < 4
    const keepOpen = angle > 0 && Math.abs(z) < 2.1 && Math.abs(x) < 2
    angle = T.MathUtils.clamp(angle + (nearby || keepOpen ? 1 : -1) * dt * 2.6, 0, Math.PI / 2)
    hinges[0]!.rotation.y = -angle
    hinges[1]!.rotation.y = angle
  }
}
