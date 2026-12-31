import * as T from 'three'
import { actor } from './cast'
import { mount } from './mounts'
import { wood, brass } from '../../src/lib/scenery/kurta/scenery'
export type O = T.Object3D
export type V = [number, number, number]
export const part = (o: O, n: string) => o.getObjectByName(n)!
export const pos = (o: O) => o.getWorldPosition(new T.Vector3())
export function mesh(
  ...[p, name, c, g, x, y, z]: [
    p: O,
    name: string,
    c: number,
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
  ]
) {
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }))
  m.name = name
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  p.add(m)
  return m
}
export function egg(
  ...[p, name, c, x, y, z, a, b, d]: [
    p: O,
    name: string,
    c: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
  ]
) {
  return mesh(p, name, c, new T.SphereGeometry(1, 20, 14).scale(a, b, d), x, y, z)
}
export function box(
  ...[p, name, c, x, y, z, a, b, d]: [
    p: O,
    name: string,
    c: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
  ]
) {
  return mesh(p, name, c, new T.BoxGeometry(a, b, d), x, y, z)
}
export function line(
  ...[p, name, c, r, ...pts]: [p: O, name: string, c: number, r: number, ...pts: V[]]
) {
  return mesh(
    p,
    name,
    c,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))),
      pts.length * 5,
      r,
      8,
    ),
    0,
    0,
    0,
  )
}
export function lock(...[p, c, a, b, d, w]: [p: O, c: number, a: V, b: V, d: V, w: number]) {
  const curve = new T.QuadraticBezierCurve3(
    ...([a, b, d].map((v) => new T.Vector3(...v)) as [T.Vector3, T.Vector3, T.Vector3]),
  )
  const g = new T.TubeGeometry(curve, 12, w, 10),
    v = g.attributes.position
  for (let j = 0; j <= 12; j++) {
    const center = curve.getPointAt(j / 12)
    for (let i = 0; i < 11; i++) {
      const k = j * 11 + i,
        q = new T.Vector3()
          .fromBufferAttribute(v, k)
          .sub(center)
          .multiplyScalar(0.02 + Math.pow(1 - j / 12, 0.64))
          .add(center)
      v.setXYZ(k, q.x, q.y, q.z)
    }
  }
  g.computeVertexNormals()
  mesh(p, 'Mèche effilée', c, g, 0, 0, 0)
}
export const dark = 0x30222a,
  cream = 0xffedcc
export function loaded(...[p, x, z, yaw]: [p: O, x: number, z: number, yaw: number]) {
  const o = mount(p, true, x, z, yaw),
    cargo = part(o, 'Paquetage')
  o.scale.setScalar(1.09)
  for (const m of [...cargo.children])
    if (['Couverture roulée', 'Lien'].includes(m.name)) cargo.remove(m)
  for (let j = 0; j < 2; j++) {
    const y = 0.8 + j * 0.42
    egg(cargo, 'Ballot de toile', j ? 0xe8c897 : 0xb78660, 0, y, -0.12, 0.64, 0.267, 0.53)
    for (const s of [-1, 1]) {
      const belt = mesh(
        cargo,
        'Lien de chanvre',
        wood,
        new T.TorusGeometry(1, 0.044, 8, 36),
        s * 0.26,
        y,
        -0.12,
      )
      belt.rotation.y = Math.PI / 2
      belt.scale.set(0.49, 0.26, 0.45)
    }
  }
  for (const s of [-1, 1]) {
    line(
      cargo,
      'Sangle de bât',
      0x56372b,
      0.036,
      [s * 0.7, -0.14, -0.12],
      [s * 0.65, 0.61, -0.12],
      [s * 0.55, 1.33, -0.12],
      [0, 1.493, -0.12],
    )
    box(cargo, 'Boucle de la sangle', brass, s * 0.69, 0.42, -0.12, 0.05, 0.13, 0.115)
  }
  return o
}
export function traveller(
  ...[p, i, x, z, yaw]: [p: O, i: number, x: number, z: number, yaw: number]
) {
  const o = actor(p, i, x, z, yaw)
  return dressTraveller(o, i)
}
export function dressTraveller(o: O, i: number) {
  const t = part(o, 'torso')
  if (i) {
    for (const s of [-1, 1])
      line(
        t,
        'Bretelle du porte-documents',
        0xbd8e5a,
        0.022,
        [s * 0.14, 0.339, -0.1],
        [s * 0.14, 0.37, 0.025],
        [s * 0.127, 0.286, 0.148],
        [s * 0.12, 0.028, 0.204],
      )
    box(t, 'Pochette de Pairo', wood, 0, 0.033, 0.212, 0.352, 0.244, 0.092)
    box(t, 'Rabat en cuir', 0xcb9764, 0, 0.08, 0.269, 0.363, 0.141, 0.04)
    for (const s of [-1, 1]) box(t, 'Attache', brass, s * 0.112, 0.013, 0.294, 0.034, 0.064, 0.014)
  } else {
    for (let k = -2; k <= 2; k++)
      line(
        t,
        'Bandoulière de toile',
        cream,
        0.014,
        [0.143 + k * 0.018, 0.31, -0.118],
        [0.146 + k * 0.018, 0.36, 0.025],
        [0.12 + k * 0.018, 0.266, 0.17],
        [-0.045 + k * 0.018, 0.024, 0.213],
        [-0.225 + k * 0.018, -0.22, 0.13],
      )
    egg(t, 'Besace de voyage', 0xe8cc97, -0.244, -0.269, 0.066, 0.148, 0.213, 0.208).rotation.z =
      -0.42
  }
  return o
}
