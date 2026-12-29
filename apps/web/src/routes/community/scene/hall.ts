import * as T from 'three'
import { rooms, type Place } from '../rooms'
import { display } from './exhibits'
import { compass, horizon, mural, radial } from './art'

const gilt = 0xc58b4d,
  brass = 0xf8d799,
  wood = 0x663b2b,
  navy = 0x132937,
  ink = 0x0c1b29,
  walnut = 0x38222a
const tau = Math.PI * 2
type V = [number, number, number]
type Part = { at: V; size: V; paint: number; tilt?: number }
type Form = 'block' | 'rod' | 'bulb' | 'strip' | 'leaf'
type Piece = { matrix: T.Matrix4; color: T.Color }

class Builder {
  root = new T.Group()
  frame = new T.Object3D()
  parts: Record<Form, Piece[]> = { block: [], rod: [], bulb: [], strip: [], leaf: [] }
  fog = radial()
  lamp = new T.SpriteMaterial({
    map: this.fog,
    color: 0xffac45,
    transparent: true,
    opacity: 0.46,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  orient(angle: number) {
    this.frame.rotation.y = -angle
    this.frame.updateMatrix()
  }
  put(form: Form, p: Part) {
    const local = new T.Object3D()
    local.position.set(...p.at)
    local.scale.set(...p.size)
    local.rotation.z = p.tilt ?? 0
    local.updateMatrix()
    this.parts[form].push({
      matrix: local.matrix.premultiply(this.frame.matrix),
      color: new T.Color(p.paint),
    })
  }
  box(at: V, size: V, paint: number) {
    this.put('block', { at, size, paint })
  }
  rod(at: V, size: V, paint: number) {
    this.put('rod', { at, size, paint })
  }
  light(at: V, size: V, paint = 0xffe6ac) {
    this.put('strip', { at, size, paint })
  }
  globe(at: V, r: number) {
    this.put('bulb', { at, size: [r, r, r], paint: 0xffe5a5 })
    const halo = new T.Sprite(this.lamp)
    halo.position.set(...at).applyMatrix4(this.frame.matrix)
    halo.scale.setScalar(r * 7)
    this.root.add(halo)
  }
  ring(r: number, y: number, options: { width: number; color: number; lit?: boolean }) {
    const mat = options.lit
      ? new T.MeshBasicMaterial({ color: options.color })
      : new T.MeshStandardMaterial({ color: options.color, metalness: 0.35, roughness: 0.43 })
    const mesh = new T.Mesh(new T.TorusGeometry(r, options.width, 8, 128), mat)
    mesh.rotation.x = Math.PI / 2
    mesh.position.y = y
    this.root.add(mesh)
  }
  finish() {
    for (const form of Object.keys(this.parts) as Form[]) {
      const batch = this.parts[form]
      if (!batch.length) continue
      const mat =
        form === 'bulb' || form === 'strip'
          ? new T.MeshBasicMaterial()
          : new T.MeshStandardMaterial({ roughness: 0.64, metalness: 0.2 })
      const mesh = new T.InstancedMesh(shape(form), mat, batch.length)
      batch.forEach((v, i) => {
        mesh.setMatrixAt(i, v.matrix)
        mesh.setColorAt(i, v.color)
      })
      mesh.receiveShadow = true
      mesh.castShadow = form === 'block' || form === 'rod' || form === 'leaf'
      this.root.add(mesh)
    }
    return this.root
  }
}
function shape(form: Form) {
  if (form === 'rod') return new T.CylinderGeometry(0.5, 0.5, 1, 16)
  if (form === 'bulb') return new T.SphereGeometry(1, 16, 10)
  if (form === 'leaf') return new T.SphereGeometry(0.5, 8, 6)
  return new T.BoxGeometry()
}

function panorama(b: Builder) {
  const world = new T.Mesh(
    new T.CylinderGeometry(82, 82, 123, 128, 1, true),
    new T.MeshBasicMaterial({ map: horizon(), side: T.BackSide, fog: false }),
  )
  world.position.y = -1
  b.root.add(world)
  const floor = new T.Mesh(
    new T.CircleGeometry(12, 160),
    new T.MeshStandardMaterial({ map: compass(), roughness: 0.55, metalness: 0.14 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  b.root.add(floor)
  for (const r of [5.45, 5.6, 8.23, 9.79, 11.67]) b.ring(r, 0.004, { width: 0.022, color: brass })
  for (const y of [0.11, 0.24, 0.92, 1.08, 5.52, 5.7, 6.12])
    b.ring(11.6, y, { width: y === 5.7 ? 0.22 : 0.052, color: gilt })
  b.ring(11.52, 5.45, { width: 0.035, color: 0xffce84, lit: true })
  for (let i = 0; i < 96; i++) {
    b.orient((i * tau) / 96)
    b.rod([0, 0.53, -11.6], [0.045, 1.06, 0.045], brass)
    if (i % 4) continue
    b.rod([0, 2.88, -11.6], [0.27, 5.76, 0.27], navy)
    for (const h of [0.14, 0.27, 0.87, 4.76, 5.16, 5.38])
      b.rod([0, h, -11.6], [0.43, 0.14, 0.43], gilt)
    b.light([0, 3, -11.445], [0.052, 2.91, 0.042], 0xffda92)
    b.put('block', { at: [0, 5.88, -11.6], size: [0.67, 0.42, 0.67], paint: wood })
  }
}
function portal(b: Builder, room: Place) {
  const tint = new T.Color(room.color).getHex()
  b.orient((room.angle * Math.PI) / 180)
  const width = room.id === 'cinema' ? 6.6 : 4.7
  b.box([0, 2.63, -10.67], [width, 5.26, 0.48], ink)
  for (const y of [0.14, 0.32, 4.95, 5.22, 5.55]) {
    b.box([0, y, -10.48], [width + 0.4, 0.16, 0.86], y === 5.22 ? walnut : gilt)
  }
  for (const s of [-1, 1]) {
    const x = s * width * 0.5
    b.rod([x, 2.74, -10.1], [0.5, 5.48, 0.5], wood)
    for (const h of [0.18, 0.52, 0.62, 3.98, 4.68, 5.12])
      b.rod([x, h, -10.1], [0.66, 0.1, 0.66], gilt)
    b.light([x, 2.36, -9.84], [0.069, 2.88, 0.055], tint)
    b.globe([x, 4.34, -9.85], 0.21)
    b.box([x * 0.86, 2.82, -10.36], [0.12, 3.96, 0.14], gilt)
  }
  for (const h of [0.84, 4.78]) {
    b.box([0, h, -10.36], [width * 0.86, 0.11, 0.14], brass)
    b.light([0, h + 0.075, -10.28], [width * 0.83, 0.028, 0.03], tint)
  }
  for (let n = -5; n <= 5; n++) b.globe([width * n * 0.08, 5.21, -10.015], 0.056)
  if (room.id === 'cinema') {
    const screen = new T.Mesh(
      new T.PlaneGeometry(5.58, 3.84),
      new T.MeshBasicMaterial({ map: mural() }),
    )
    screen.position.set(0, 2.81, -10.24)
    b.root.add(screen)
  } else {
    if (room.id === 'theories') shelves(b, room)
    else {
      const picture = new T.Mesh(
        new T.PlaneGeometry(3.96, 3.8),
        new T.MeshBasicMaterial({ map: display(room.id) }),
      )
      picture.position.set(0, 2.81, -10.24)
      picture.applyMatrix4(b.frame.matrix)
      b.root.add(picture)
    }
    counter(b)
  }
}
function shelves(b: Builder, room: Place) {
  const rand = (n: number) => Math.abs(Math.sin(n * 72.133))
  const shades = [0xa15143, 0xefbc7f, 0x337481, 0x9c7658, 0x325865, 0xd19351]
  for (let i = 0; i < 5; i++) {
    const y = 0.96 + i * 0.75
    b.box([0, y, -10.13], [4, 0.105, 0.48], wood)
    b.light([0, y + 0.045, -9.89], [3.92, 0.025, 0.02], 0xffc880)
    for (let j = 0; j < 20; j++) {
      const n = i * 85 + j + room.angle
      const h = 0.29 + rand(n) * 0.32
      b.box(
        [(j - 9.5) * 0.191, y + h * 0.5 + 0.053, -10.12],
        [0.165, h, 0.29],
        shades[Math.floor(rand(n + 23) * 5.99)],
      )
      b.box([(j - 9.5) * 0.191, y + h * 0.72, -9.964], [0.14, 0.024, 0.016], brass)
    }
  }
  for (const x of [-1.97, -0.68, 0.68, 1.97]) b.box([x, 2.8, -9.9], [0.071, 3.72, 0.08], gilt)
}
function counter(b: Builder) {
  b.box([0, 0.55, -8.97], [3.45, 1.08, 0.82], navy)
  for (const y of [0.15, 0.84, 0.99]) b.box([0, y, -8.97], [3.47, 0.055, 0.86], gilt)
  b.box([0, 1.09, -8.97], [3.67, 0.14, 1.01], wood)
  for (const x of [-1.38, 1.38]) {
    b.rod([x, 1.36, -8.93], [0.059, 0.44, 0.059], gilt)
    b.globe([x, 1.62, -8.93], 0.155)
  }
}

function seat(b: Builder, at: V) {
  const [x, , z] = at
  b.box([x, 0.21, z], [1.68, 0.35, 0.85], walnut)
  b.box([x, 0.462, z], [1.73, 0.19, 0.91], 0x246469)
  b.box([x, 0.77, z - 0.42], [1.8, 0.78, 0.26], 0x194c54)
  b.box([x, 1.18, z - 0.42], [1.9, 0.065, 0.27], gilt)
  for (const edge of [-0.89, 0.89]) {
    b.box([x + edge, 0.61, z], [0.16, 0.41, 0.92], 0x235562)
    b.box([x + edge, 0.83, z], [0.18, 0.05, 0.97], gilt)
  }
  for (let n = -3; n <= 3; n++) b.box([x + n * 0.24, 0.87, z - 0.279], [0.02, 0.52, 0.02], 0x366c73)
}
function lounge(b: Builder, angle: number) {
  b.orient((angle * Math.PI) / 180)
  seat(b, [0, 0, -10.56])
  b.rod([0, 0.31, -9.31], [0.175, 0.62, 0.175], gilt)
  b.rod([0, 0.67, -9.31], [1.3, 0.09, 1.3], wood)
  b.rod([0, 0.73, -9.31], [1.28, 0.045, 1.28], brass)
  b.globe([0, 0.91, -9.31], 0.136)
  for (const s of [-1, 1]) {
    const x = s * 1.41
    b.rod([x, 0.39, -10.04], [0.61, 0.78, 0.61], navy)
    b.rod([x, 0.74, -10.04], [0.67, 0.11, 0.67], gilt)
    for (let n = -4; n <= 4; n++) {
      const h = 1.6 - 0.18 * Math.abs(n)
      b.put('leaf', {
        at: [x + n * 0.11, 0.69 + h / 2, -10.04 + Math.sin(n) * 0.16],
        size: [0.26, h, 0.22],
        paint: n % 2 ? 0x418266 : 0x235d56,
        tilt: -n * 0.215,
      })
    }
  }
}
function chandelier(b: Builder) {
  for (const [r, h] of [
    [2.3, 6.27],
    [1.67, 5.77],
    [1.1, 5.37],
  ]) {
    b.ring(r, h, { width: 0.085, color: gilt })
    b.ring(r, h - 0.1, { width: 0.02, color: 0xffebbe, lit: true })
    for (let i = 0; i < 20; i++) {
      b.orient((i * tau) / 20)
      b.rod([0, h + 0.41, -r], [0.03, 0.82, 0.03], brass)
      b.globe([0, h - 0.23, -r], 0.095)
    }
  }
  for (let i = 0; i < 24; i++) {
    b.orient((i * tau) / 24)
    b.box([0, 6.65, -7], [0.11, 0.16, 9.9], gilt)
  }
}
export function hall() {
  const b = new Builder()
  panorama(b)
  for (const r of rooms.slice(1)) portal(b, r)
  for (const angle of [78, -78, 146, -146, 180]) lounge(b, angle)
  const top = new Builder()
  chandelier(top)
  const roof = top.finish()
  roof.traverse((o) => {
    o.castShadow = false
  })
  roof.name = 'chandelier'
  b.root.add(roof)
  return b.finish()
}
