import * as T from 'three'
import { horizon, radial } from '../../community/scene/art'
import { stone } from './art'
import { stands } from './positions'

const gold = 0xb8874e,
  brass = 0xffdb91,
  marble = 0xefe2c4,
  black = 0x101926,
  oak = 0x573129,
  blue = 0x163342
type Triplet = [number, number, number]
type Shape = 'box' | 'pole' | 'globe' | 'strip' | 'frond'
type Instance = { matrix: T.Matrix4; color: T.Color }

class Detail {
  root = new T.Group()
  frame = new T.Object3D()
  parts: Record<Shape, Instance[]> = { box: [], pole: [], globe: [], strip: [], frond: [] }
  lamp = new T.SpriteMaterial({
    map: radial(),
    color: 0xffac49,
    blending: T.AdditiveBlending,
    transparent: true,
    opacity: 0.57,
    depthWrite: false,
  })
  set(x: number, z: number, yaw: number) {
    this.frame.position.set(x, 0, z)
    this.frame.rotation.y = yaw
    this.frame.updateMatrix()
  }
  put(shape: Shape, size: Triplet, part: { at: Triplet; color: number; turn?: Triplet }) {
    const obj = new T.Object3D()
    obj.scale.set(...size)
    obj.position.set(...part.at)
    if (part.turn) obj.rotation.set(...part.turn)
    obj.updateMatrix()
    this.parts[shape].push({
      matrix: obj.matrix.premultiply(this.frame.matrix),
      color: new T.Color(part.color),
    })
  }
  box(at: Triplet, size: Triplet, color: number) {
    this.put('box', size, { at, color })
  }
  rod(at: Triplet, size: Triplet, color: number) {
    this.put('pole', size, { at, color })
  }
  line(at: Triplet, size: Triplet) {
    this.put('strip', size, { at, color: 0xffda8b })
  }
  light(at: Triplet, r: number) {
    this.put('globe', [r, r, r], { at, color: 0xffe6a8 })
    const sprite = new T.Sprite(this.lamp)
    sprite.position.set(...at).applyMatrix4(this.frame.matrix)
    sprite.scale.setScalar(r * 7)
    this.root.add(sprite)
  }
  finish() {
    for (const shape of Object.keys(this.parts) as Shape[]) {
      const rows = this.parts[shape]
      if (!rows.length) continue
      const lit = shape === 'globe' || shape === 'strip'
      const material = lit
        ? new T.MeshBasicMaterial()
        : new T.MeshStandardMaterial({ roughness: 0.54, metalness: 0.18 })
      const mesh = new T.InstancedMesh(geometry(shape), material, rows.length)
      rows.forEach(({ matrix, color }, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      mesh.castShadow = !lit
      mesh.receiveShadow = !lit
      this.root.add(mesh)
    }
    return this.root
  }
}
function geometry(shape: Shape) {
  if (shape === 'pole') return new T.CylinderGeometry(0.5, 0.5, 1, 16)
  if (shape === 'globe') return new T.SphereGeometry(1, 14, 10)
  if (shape === 'frond') return new T.SphereGeometry(0.5, 7, 6)
  return new T.BoxGeometry()
}

function capital(b: Detail, x: number) {
  b.box([x, 3.54, -0.27], [0.44, 7.1, 0.56], black)
  b.rod([x, 3.5, 0.04], [0.36, 6.6, 0.36], gold)
  for (const dx of [-0.128, 0, 0.128]) b.rod([x + dx, 3.5, 0.165], [0.041, 6.1, 0.041], brass)
  for (const y of [0.22, 0.45, 6.45, 6.68, 6.88]) {
    b.box([x, y, 0.03], [0.56, 0.14, 0.62], gold)
    b.box([x, y + 0.067, 0.04], [0.58, 0.032, 0.64], brass)
  }
  b.box([x, 2.4, 0.375], [0.18, 0.15, 0.65], gold)
  b.rod([x, 2.5, 0.61], [0.23, 0.22, 0.23], brass)
  b.light([x, 2.82, 0.61], 0.24)
}
function plinth(b: Detail, width: number) {
  b.box([0, 0.31, 0.16], [width + 0.12, 0.62, 0.86], black)
  b.box([0, 0.09, 0.16], [width + 0.23, 0.12, 0.98], oak)
  b.box([0, 0.66, 0.16], [width + 0.26, 0.12, 1], marble)
  b.line([0, 0.57, 0.6], [width + 0.18, 0.026, 0.03])
  b.box([0, 0.42, 0.59], [width - 0.1, 0.036, 0.03], gold)
  for (const sign of [-1, 1]) {
    const x = sign * (width / 2 - 0.23)
    b.rod([x, 0.07, 1.18], [0.43, 0.14, 0.43], gold)
    b.rod([x, 0.55, 1.18], [0.075, 0.94, 0.075], gold)
    b.rod([x, 0.95, 1.18], [0.14, 0.12, 0.14], brass)
    b.put('frond', [0.15, 0.15, 0.15], { at: [x, 1.09, 1.18], color: brass })
  }
  const span = width - 0.46
  for (let i = 0; i < 20; i++) {
    const t = (i + 0.5) / 20
    b.put('box', [span / 19, 0.074, 0.074], {
      at: [(t - 0.5) * span, 0.98 - 0.34 * Math.sin(Math.PI * t), 1.18],
      turn: [0, 0, ((-0.34 * Math.PI) / span) * Math.cos(Math.PI * t)],
      color: 0x9b192d,
    })
  }
}
function bay(b: Detail, i: number) {
  const s = stands[i]
  b.set(s.x, s.z, s.yaw)
  const w = i === 0 ? 4.5 : 3.58
  b.box([0, 3.52, -0.35], [w + 0.68, 7.04, 0.4], blue)
  b.box([0, 3.55, -0.12], [w + 0.36, w * 1.325 + 0.42, 0.23], oak)
  for (const sign of [-1, 1]) {
    for (const d of [0, 0.115]) {
      const trim = d ? gold : brass
      b.box([sign * (w / 2 + d), 3.55, 0.026], [0.062, w * 1.325 + 0.28, 0.08], trim)
      b.box([0, 3.55 + sign * (w * 0.6625 + d), 0.026], [w + 2 * d, 0.062, 0.08], trim)
    }
    capital(b, sign * (w / 2 + 0.39))
  }
  for (const y of [6.9, 7.09, 7.29])
    b.box([0, y, -0.15], [w + 1, 0.12, 0.87], y === 7.09 ? blue : gold)
  b.line([0, 6.798, 0.23], [w + 0.65, 0.04, 0.05])
  b.box([0, 6.62, 0.38], [w * 0.67, 0.15, 0.38], gold)
  b.line([0, 6.52, 0.46], [w * 0.63, 0.075, 0.22])
  plinth(b, w)
}
function garden(b: Detail, x: number, z: number) {
  b.set(x, z, 0)
  b.rod([0, 0.38, 0], [0.76, 0.76, 0.76], blue)
  for (const y of [0.1, 0.66, 0.78]) b.rod([0, y, 0], [0.82, 0.062, 0.82], gold)
  for (let i = 0; i < 23; i++) {
    const angle = i * 2.4
    const h = 0.68 + (i % 7) * 0.18
    const r = 0.21 + Math.sin(i * 48) * 0.14
    b.put('frond', [0.23, h, 0.105], {
      at: [r * Math.cos(angle), 0.76 + h * 0.38, r * Math.sin(angle)],
      color: [0x1e5445, 0x307960, 0x628652][i % 3],
      turn: [Math.sin(angle) * 0.66, angle, -Math.cos(angle) * 0.7],
    })
  }
}

function arcade(b: Detail) {
  b.set(0, 0, 0)
  for (const z of [-8.75, -5.95, -0.65, 4.65, 9.95]) {
    for (let i = 0; i < 40; i++) {
      const theta = ((i + 0.5) * Math.PI) / 40
      const x = 7.65 * Math.cos(theta),
        y = 6.9 + 3.57 * Math.sin(theta)
      const w = (Math.hypot(7.65 * Math.sin(theta), 3.57 * Math.cos(theta)) * Math.PI) / 40
      const tilt = Math.atan2(3.57 * Math.cos(theta), -7.65 * Math.sin(theta))
      b.put('box', [w + 0.025, 0.25, 0.3], { at: [x, y, z], color: blue, turn: [0, 0, tilt] })
      b.put('strip', [w + 0.025, 0.033, 0.32], {
        at: [x, y - 0.124, z],
        color: 0xffd68e,
        turn: [0, 0, tilt],
      })
    }
  }
  for (let i = 1; i < 16; i++) {
    const a = (i * Math.PI) / 16
    b.box([7.65 * Math.cos(a), 6.95 + 3.57 * Math.sin(a), 0.45], [0.085, 0.11, 19.5], gold)
  }
  for (const z of [-5.95, -0.65, 4.65, 9.95]) {
    b.rod([0, 9.55, z], [0.06, 1.83, 0.06], gold)
    for (let i = 0; i < 14; i++) {
      const phi = (i * Math.PI) / 7
      const x = Math.cos(phi),
        f = z + Math.sin(phi)
      b.rod([x, 8.52, f], [0.065, 0.6, 0.065], brass)
      b.light([x, 8.19, f], 0.113)
      b.put('box', [0.49, 0.08, 0.08], {
        at: [x, 8.7, f],
        color: gold,
        turn: [0, -phi + Math.PI / 2, 0],
      })
    }
    b.light([0, 8.48, z], 0.41)
  }
}
function rail(b: Detail) {
  b.set(0, 10.05, Math.PI)
  for (const y of [0.16, 0.77, 1.18, 6.81, 7.13])
    b.box([0, y, 0], [15.4, 0.13, 0.26], y === 1.18 ? marble : gold)
  for (let i = -16; i <= 16; i++) b.rod([i * 0.46, 0.65, 0], [0.06, 1.24, 0.06], gold)
  for (let i = -3; i <= 3; i++) capital(b, i * 2.43)
  for (const s of [-1, 1]) {
    b.set(s * 7.65, 0, (-s * Math.PI) / 2)
    for (const y of [0.17, 0.86, 1.12, 6.88, 7.12]) b.box([0, y, 0], [20.1, 0.13, 0.25], gold)
    for (const z of [-0.65, 4.65]) garden(b, s * 6.58, z)
    garden(b, s * 2.46, 9.2)
    garden(b, s * 5.87, -5.15)
  }
}
export function architecture() {
  const walls = new Detail()
  const roof = new Detail()
  arcade(roof)
  rail(walls)
  for (const [i] of stands.entries()) bay(walls, i)
  const sky = new T.Mesh(
    new T.CylinderGeometry(82, 82, 108, 128, 1, true),
    new T.MeshBasicMaterial({ map: horizon(), side: T.BackSide, fog: false }),
  )
  sky.position.y = -1
  const floor = new T.Mesh(
    new T.PlaneGeometry(15.3, 19.6),
    new T.MeshStandardMaterial({ map: stone(), roughness: 0.53, metalness: 0.16 }),
  )
  floor.position.set(0, 0, 0.44)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  const root = walls.finish()
  const vault = roof.finish()
  root.add(sky, floor, vault)
  return {
    root,
    vault,
    dispose: () => {
      for (const b of [walls, roof]) {
        b.lamp.map?.dispose()
        b.lamp.dispose()
      }
    },
  }
}
