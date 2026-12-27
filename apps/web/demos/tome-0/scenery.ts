import * as T from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../src/lib/tour/banquetDetailBuilder'
export const wood = 0x664334,
  brass = 0xc89954,
  linen = 0xf2deb1,
  ink = 0x283c42,
  pine = 0x305958,
  red = 0xad503d
export const palette = [red, pine, 0xc18942, 0x48677f, 0x824858, 0x66805c]
export const tau = Math.PI * 2
export class SetBuilder extends BanquetDetailBuilder {
  constructor() {
    super(T)
  }
  seed = 91
  rand() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  block(
    ...[c, x, y, z, w, h, d, rotation = [0, 0, 0]]: [
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      rotation?: Point3,
    ]
  ) {
    this.box([w, h, d], { at: [x, y, z], colour: c, rotation })
  }
  post(
    ...[c, x, y, z, r, h, top = r, rotation = [0, 0, 0]]: [
      c: number,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
      top?: number,
      rotation?: Point3,
    ]
  ) {
    this.add(new T.CylinderGeometry(top, r, h, 12), { at: [x, y, z], colour: c, rotation })
  }
  stone(
    ...[c, x, y, z, w, h, d, detail = 0]: [
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      detail?: number,
    ]
  ) {
    this.add(new T.IcosahedronGeometry(1, detail).scale(w, h, d), {
      at: [x, y, z],
      colour: c,
      rotation: [0, this.rand() * tau, 0],
    })
  }
  beam(...[c, a, b, r]: [c: number, a: Point3, b: Point3, r: number]) {
    const start = new T.Vector3(...a),
      dir = new T.Vector3(...b).sub(start),
      mid = start.addScaledVector(dir, 0.5)
    const geo = new T.CylinderGeometry(r, r, dir.length(), 8)
    geo.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()),
    )
    this.add(geo, { at: [mid.x, mid.y, mid.z], colour: c })
  }
  glow(
    ...[c, x, y, z, w, h, d]: [
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ]
  ) {
    this.box([w, h, d], { colour: c, at: [x, y, z], glow: true })
  }
  mount(
    ...[p, name, x = 0, y = 0, z = 0, yaw = 0]: [
      p: T.Object3D,
      name: string,
      x?: number,
      y?: number,
      z?: number,
      yaw?: number,
    ]
  ) {
    const g = this.finish(name)
    g.position.set(x, y, z)
    g.rotation.y = yaw
    g.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.castShadow = !(o.material instanceof T.MeshBasicMaterial)
        o.receiveShadow = true
      }
    })
    p.add(g)
    return g
  }
}
export function book(
  ...[b, x, y, z, c, a = 0]: [b: SetBuilder, x: number, y: number, z: number, c: number, a?: number]
) {
  b.block(c, x, y + 0.04, z, 0.36, 0.078, 0.26, [0, a, 0])
  b.block(linen, x, y + 0.04, z + 0.006, 0.346, 0.052, 0.264, [0, a, 0])
}
export function windowFrame(
  ...[b, x, y, z, w, h, lit = false]: [
    b: SetBuilder,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    lit?: boolean,
  ]
) {
  b.block(ink, x, y, z, w + 0.14, h + 0.14, 0.12)
  if (lit) b.glow(0xffe6b1, x, y, z + 0.065, w, h, 0.018)
  else b.block(0x56737a, x, y, z + 0.06, w, h, 0.02)
  for (const i of [-1, 0, 1]) b.block(wood, x + i * w * 0.49, y, z + 0.09, 0.045, h, 0.064)
  b.block(wood, x, y + h * 0.17, z + 0.086, w, 0.05, 0.07)
  b.block(linen, x, y - h * 0.5, z + 0.105, w + 0.24, 0.105, 0.23)
}
