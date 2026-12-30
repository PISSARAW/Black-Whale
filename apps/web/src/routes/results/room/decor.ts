import * as T from 'three'
import { paint, radial } from '../../community/scene/art'
import { type P, mesh, ring, group, gold } from './model'
const brass = 0xb47c39,
  oak = 0x5b2b24,
  ebony = 0x231928,
  turquoise = 0x164047
type Shape = 'box' | 'round' | 'ball' | 'lamp' | 'strip' | 'bottle'
type Part = { matrix: T.Matrix4; color: T.Color }
class Batch {
  rows: Record<Shape, Part[]> = { box: [], round: [], ball: [], lamp: [], strip: [], bottle: [] }
  light = new T.SpriteMaterial({
    map: radial(),
    color: 0xff9a38,
    opacity: 0.44,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  constructor(public parent: T.Group) {}
  add(shape: Shape, at: P, { size, color, roll = 0 }: { size: P; color: number; roll?: number }) {
    const matrix = new T.Matrix4()
      .makeRotationZ(roll)
      .scale(new T.Vector3(...size))
      .setPosition(...at)
    this.rows[shape].push({ matrix, color: new T.Color(color) })
  }
  box(at: P, size: P, c: number) {
    this.add('box', at, { size, color: c })
  }
  cylinder(at: P, [r, h]: [number, number], c: number) {
    this.add('round', at, { size: [r, h, r], color: c })
  }
  bulb(at: P, r: number) {
    this.add('lamp', at, { size: [r, r * 1.1, r], color: 0xffe6ad })
    const glow = new T.Sprite(this.light)
    glow.scale.setScalar(r * 7)
    glow.position.set(...at)
    this.parent.add(glow)
  }
  finish() {
    const profile = [
      [0, 0],
      [0.97, 0],
      [1, 0.035],
      [1, 0.62],
      [0.98, 0.66],
      [0.46, 0.75],
      [0.37, 0.78],
      [0.37, 0.97],
      [0.45, 0.98],
      [0.45, 1],
      [0, 1],
    ]
    const shapes = {
      box: new T.BoxGeometry(),
      round: new T.CylinderGeometry(1, 1, 1, 24),
      ball: new T.SphereGeometry(1, 16, 12),
      lamp: new T.SphereGeometry(1, 20, 16),
      strip: new T.BoxGeometry(),
      bottle: new T.LatheGeometry(
        profile.map(([x, y]) => new T.Vector2(x, y)),
        16,
      ),
    }
    for (const shape of Object.keys(shapes) as Shape[]) {
      const rows = this.rows[shape]
      const mat =
        shape === 'lamp' || shape === 'strip'
          ? new T.MeshBasicMaterial()
          : new T.MeshStandardMaterial({
              roughness: shape === 'bottle' ? 0.23 : 0.58,
              metalness: 0.14,
            })
      const batch = new T.InstancedMesh(shapes[shape], mat, rows.length)
      rows.forEach(({ matrix, color }, i) => {
        batch.setMatrixAt(i, matrix)
        batch.setColorAt(i, color)
      })
      this.parent.add(batch)
    }
  }
}
function shelves(b: Batch) {
  const bottles = [0x147063, 0xa54e20, 0x296477, 0x6d2337, 0x362a42, 0x41694a]
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const y = 0.765 + i * 0.437
      b.box([s * 2.71, y, -1.47], [3.86, 0.049, 0.32], oak)
      b.box([s * 2.71, y + 0.016, -1.298], [3.86, 0.008, 0.024], brass)
      b.add('strip', [s * 2.71, y - 0.025, -1.42], { size: [3.83, 0.011, 0.036], color: 0xffbd63 })
      for (let j = 0; j < 28; j++) {
        if (j % 9 === 6) continue
        const n = i * 31 + j * 19 + s * 7 + 8
        const h = 0.216 + 0.028 * (n % 5),
          r = 0.037 + 0.005 * (n % 3)
        const x = s * (0.914 + j * 0.132)
        b.add('bottle', [x, y + 0.025, -1.43], { size: [r, h, r], color: bottles[n % 6] })
        b.cylinder(
          [x, y + 0.025 + h * 0.36, -1.43],
          [r + 0.0015, h * 0.31],
          n % 3 ? 0xffdda2 : 0xb48057,
        )
        b.cylinder([x, y + 0.025 + h, -1.43], [r * 0.47, 0.019], n % 2 ? gold : 0x852b24)
        b.add('strip', [x + r * 0.42, y + 0.025 + h * 0.42, -1.43 + r * 0.925], {
          size: [0.003, h * 0.34, 0.002],
          color: 0xffd791,
        })
        b.add('box', [x, y + 0.025 + h * 0.36, -1.43 + r + 0.002], {
          size: [0.021, 0.021, 0.002],
          color: n % 2 ? oak : turquoise,
          roll: Math.PI / 4,
        })
      }
    }
    for (const x of [0.78, 2.486, 3.682, 4.7]) {
      b.box([x * s, 1.58, -1.36], [0.086, 3.16, 0.41], oak)
      b.box([x * s, 1.58, -1.146], [0.016, 3.16, 0.022], gold)
    }
  }
}
function sky() {
  return paint(1200, 1200, (c) => {
    let seed = 312
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const g = c.createLinearGradient(0, 0, 0, 1200)
    for (const [i, t] of [
      '#0c1935',
      '#234678',
      '#38839b',
      '#f78e62',
      '#14354e',
      '#08162b',
    ].entries())
      g.addColorStop(i / 5, t)
    c.fillStyle = g
    c.fillRect(0, 0, 1200, 1200)
    c.fillStyle = '#ffedb9'
    for (let i = 0; i < 470; i++)
      c.fillRect(random() * 1200, random() * 630, random() * 3 + 1, random() * 3 + 1)
    const halo = c.createRadialGradient(753, 282, 60, 753, 282, 280)
    halo.addColorStop(0, '#ffecacaa')
    halo.addColorStop(1, '#ffeca800')
    c.fillStyle = halo
    c.fillRect(450, 0, 600, 600)
    c.fillStyle = '#fff4c4'
    c.beginPath()
    c.arc(753, 282, 73, 0, Math.PI * 2)
    c.fill()
    for (let i = 0; i < 95; i++) {
      const x = random() * 1200,
        y = 530 + random() * 190
      c.fillStyle = '#162c48'
      c.fillRect(x, y, 25, 760 - y)
      c.fillStyle = '#ffc170'
      for (let a = y + 8; a < 743; a += 16) if (random() < 0.57) c.fillRect(x + 6, a, 4, 5)
    }
    c.fillStyle = '#183859'
    c.fillRect(0, 748, 1200, 460)
    for (let i = 0; i < 1700; i++) {
      const x = random() * 1200,
        y = random() * 450
      c.fillStyle = Math.abs(x - 726) < 65 + y * 0.16 ? '#ffcd85ab' : '#589dba66'
      c.fillRect(x, 750 + y, random() * 60, 1 + random() * 4)
    }
  })
}
function surround(b: Batch) {
  b.box([0, 1.57, -1.75], [10, 3.25, 0.1], ebony)
  b.box([0, 3.19, 1.86], [10, 0.15, 7.36], turquoise)
  for (const z of [-1, 0.6, 2.2, 3.8, 5.4]) b.box([0, 3.065, z], [10, 0.14, 0.12], oak)
  const port = mesh(b.parent, new T.CircleGeometry(0.732, 90), {
    color: new T.MeshBasicMaterial({ map: sky() }),
    at: [0, 1.854, -1.36],
  })
  for (const [i, r] of [0.737, 0.773, 0.806].entries())
    ring(port, [0, 0, 0], { r, width: i === 1 ? 0.028 : 0.012, color: i === 1 ? oak : gold })
  for (let i = 0; i < 32; i++) {
    const a = (2 * Math.PI * i) / 32
    b.add('ball', [0.774 * Math.sin(a), 1.854 + 0.774 * Math.cos(a), -1.328], {
      size: [0.011, 0.011, 0.011],
      color: gold,
    })
  }
  for (const x of [-0.54, 0.54]) b.box([x, 1.854, -1.315], [0.014, 1, 0.021], brass)
  windows(b)
}
function windows(b: Batch) {
  const sideView = new T.MeshBasicMaterial({ map: sky(), side: T.DoubleSide })
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const z = -0.82 + i * 1.79
      mesh(b.parent, new T.PlaneGeometry(1.82, 2.38), {
        color: sideView,
        at: [s * 4.74, 1.82, z],
      }).rotation.y = Math.PI / 2
      b.box([s * 4.73, 1.51, z - 0.9], [0.18, 3.15, 0.12], oak)
      b.box([s * 4.59, 1.51, z - 0.9], [0.05, 3.15, 0.032], brass)
    }
    b.box([s * 4.72, 0.35, 1.9], [0.18, 0.74, 7.7], ebony)
    b.box([s * 4.68, 0.735, 1.9], [0.22, 0.048, 7.7], gold)
  }
  for (let i = -14; i <= 14; i++) {
    b.box([i * 0.34, -0.03, 1.9], [0.338, 0.06, 7.75], i % 2 ? 0x462928 : 0x53332d)
    b.box([i * 0.34, 1.55, 5.64], [0.337, 3.12, 0.1], i % 2 ? 0x13444b : 0x15404a)
    b.box([i * 0.34, 1.55, 5.58], [0.012, 3.12, 0.03], brass)
  }
}
function counter(b: Batch) {
  b.box([0, 0.5, 0.56], [8, 0.988, 0.53], turquoise)
  b.box([0, 1.003, 0.565], [8.22, 0.098, 0.78], oak)
  for (const y of [0.133, 0.87, 0.966, 1.033]) b.box([0, y, 0.955], [8.18, 0.018, 0.014], brass)
  for (let i = -5; i <= 5; i++) {
    b.box([i * 0.734, 0.49, 0.833], [0.642, 0.652, 0.02], oak)
    b.box([i * 0.734, 0.49, 0.846], [0.576, 0.596, 0.02], ebony)
    b.add('box', [i * 0.734, 0.49, 0.867], {
      size: [0.23, 0.23, 0.012],
      color: brass,
      roll: Math.PI / 4,
    })
    b.add('box', [i * 0.734, 0.49, 0.875], {
      size: [0.206, 0.206, 0.014],
      color: turquoise,
      roll: Math.PI / 4,
    })
  }
  for (const z of [0.19, 0.209, 0.896, 0.927]) b.box([0, 1.054, z], [8.18, 0.002, 0.006], gold)
  const wood = paint(1600, 320, (c) => {
    c.fillStyle = '#744035'
    c.fillRect(0, 0, 1600, 320)
    for (let i = 0; i < 350; i++) {
      c.strokeStyle = i % 3 ? '#3e25212d' : '#c4845c52'
      c.beginPath()
      c.moveTo(0, i)
      c.bezierCurveTo(510, i + 16 * Math.sin(i / 15), 1120, i - 24 * Math.sin(i / 34), 1600, i)
      c.stroke()
    }
  })
  mesh(b.parent, new T.PlaneGeometry(8.21, 0.779), {
    color: new T.MeshStandardMaterial({ map: wood, roughness: 0.36 }),
    at: [0, 1.053, 0.565],
  }).rotation.x = -Math.PI / 2
  for (const x of [-3.34, -2.36, -1.38, 1.38, 2.36, 3.34]) {
    b.cylinder([x, 0.038, 1.3], [0.205, 0.07], ebony)
    b.cylinder([x, 0.35, 1.3], [0.046, 0.69], brass)
    b.cylinder([x, 0.66, 1.3], [0.206, 0.025], gold)
    b.cylinder([x, 0.712, 1.3], [0.21, 0.088], 0x8c2935)
  }
}
function fixtures(b: Batch) {
  for (const s of [-1, 1]) {
    for (const x of [0.674, 1.84, 3.14]) {
      const z = x < 1 ? -0.61 : -0.11
      b.cylinder([s * x, 2.61, z], [0.007, 0.99], brass)
      b.cylinder([s * x, 2.149, z], [0.044, 0.09], oak)
      b.bulb([s * x, 2.048, z], 0.116)
      for (const y of [2.135, 1.96]) b.cylinder([s * x, y, z], [0.088, 0.016], gold)
    }
    const x = s * 0.631
    b.cylinder([x, 1.071, 0.4], [0.083, 0.03], brass)
    b.cylinder([x, 1.148, 0.4], [0.021, 0.161], brass)
    b.bulb([x, 1.267, 0.4], 0.091)
    b.cylinder([x, 1.342, 0.4], [0.069, 0.016], brass)
    b.add('ball', [x, 1.368, 0.4], { size: [0.018, 0.027, 0.018], color: gold })
  }
  for (let i = 0; i < 3; i++) {
    const x = 0.406 + i * 0.079
    b.cylinder([x, 1.06, 0.512], [0.038, 0.009], brass)
    b.cylinder([x, 1.114, 0.512], [0.003, 0.104], gold)
    b.add('ball', [x, 1.18, 0.512], {
      size: [0.037, 0.048, 0.037],
      color: i === 0 ? 0xa73a42 : 0x277875,
    })
    b.cylinder([x, 1.207, 0.512], [0.033, 0.005], gold)
  }
  for (const x of [-0.497, -0.407]) {
    b.add('bottle', [x, 1.056, 0.43], {
      size: [0.042, x < -0.45 ? 0.26 : 0.19, 0.042],
      color: x < -0.45 ? 0x18443d : 0x9b4424,
    })
    b.cylinder([x, 1.14, 0.43], [0.043, 0.068], 0xf5c880)
  }
}
export function lounge(scene: T.Scene) {
  const b = new Batch(group(scene))
  surround(b)
  shelves(b)
  counter(b)
  fixtures(b)
  b.finish()
  return () => {
    b.light.map?.dispose()
    b.light.dispose()
  }
}
