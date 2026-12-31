import * as T from 'three'
import layout from './boards.txt?raw'
import { part, pos } from './returnCast'
import { type XYZ } from '../../src/lib/scenery/kurta/forms'

export type O = T.Object3D
export const roles: Record<string, string> = {
  N: 'candidate',
  K: 'kurapika',
  P: 'pairo',
  D: 'lukso-elder',
  S: 'sheila',
  F: 'pere',
  M: 'mere',
  A: 'examinateur',
  T: 'bretelles',
  J: 'fourrure',
  L: 'meneur',
  W: 'temoin',
  H: 'accompagnatrice',
  U: 'voisine-panier',
  V: 'voisine-chignon',
  Y: 'villageois-boucles',
  Z: 'villageois-gilet',
  B: 'candidat-clair',
  C: 'candidat-brun',
  Q: 'aide-lunettes',
  R: 'aide-chale',
  G: 'aide-tablier',
  I: 'aide-moustache',
}
export const pi = Math.PI,
  rad = pi / 180
export const panels = new Map<string, string[]>()
for (const line of layout.trim().split(/\r?\n/)) {
  const page = line.slice(0, 2)
  line
    .slice(3)
    .split('|')
    .forEach((data, i) =>
      panels.set('P' + page + '.' + String(i + 1).padStart(2, '0'), data.trim().split(/\s+/)),
    )
}
export type Frame = {
  eye: T.Vector3
  at: T.Vector3
  fov: number
  ratio: number
  near: number
  roll: number
}
export const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const head = (o: O) => part(o, 'manga-face').parent!
export const matches = (list: string, value: string) => list.split(' ').includes(value)
export function pigment(
  ...[p, g, c, name, x, y, z]: [
    p: O,
    g: T.BufferGeometry,
    c: number,
    name: string,
    x: number,
    y: number,
    z: number,
  ]
) {
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }))
  m.name = name
  m.position.set(x, y, z)
  m.userData.panel = true
  p.add(m)
  return m
}
export function stroke(
  ...[p, a, b, c, r = 0.003, color = 0x39212a]: [
    p: O,
    a: XYZ,
    b: XYZ,
    c: XYZ,
    r?: number,
    color?: number,
  ]
) {
  const curve = new T.QuadraticBezierCurve3(v(...a), v(...b), v(...c))
  return pigment(p, new T.TubeGeometry(curve, 18, r, 6), color, 'Trait', 0, 0, 0)
}
export function actors(root: O) {
  const byRole = new Map<string, O>()
  root.traverse((n) => {
    if (n.userData.role && !byRole.has(n.userData.role)) byRole.set(n.userData.role, n)
  })
  return (code: string) => byRole.get(roles[code])
}
export function direction(theta: number, phi: number) {
  return v(Math.sin(theta) * Math.cos(phi), Math.sin(phi), Math.cos(theta) * Math.cos(phi))
}
export function frame(
  ...[at, dir, span, ratio, fov = 30, near = 0.018, roll = 0]: [
    at: T.Vector3,
    dir: T.Vector3,
    span: number,
    ratio: number,
    fov?: number,
    near?: number,
    roll?: number,
  ]
): Frame {
  const d = span / (2 * Math.tan((fov * rad) / 2))
  return { eye: at.clone().addScaledVector(dir, d), at, fov, ratio, near, roll }
}
export function isolate(root: O, selected: O[], black: boolean) {
  const keep = new Set<O>()
  for (const item of selected) for (let q: O | null = item; q; q = q.parent) keep.add(q)
  root.traverse((m) => {
    if (!keep.has(m) && m.userData.role) m.visible = false
  })
  if (black) for (const obj of root.children) if (!keep.has(obj)) obj.visible = false
}
export function facePoint(o: O) {
  return head(o).localToWorld(v(0, -0.006, 0.08))
}
export function focus(o: O, what: string) {
  if (what === 'e') return head(o).localToWorld(v(0, 0.01, 0.147))
  if (what === 'l') return pos(part(o, 'face-mouth') || head(o))
  if (what === 'j') return pos(part(o, 'foot-right') || o)
  if (what === 'h') return pos(part(o, 'hand-right') || part(o, 'elbow-right') || o)
  return facePoint(o)
}
// Per-panel lens magnification, screen anchor (%), head roll and eye direction.
import corrections from './ajustements.txt?raw'
export const marks = new Map<string, number[]>()
for (const line of corrections.trim().split('\n')) {
  const [page, ...entries] = line.trim().split(/\s+/)
  entries.forEach((s, i) =>
    marks.set('P' + page + '.' + String(i + 1).padStart(2, '0'), s.split(',').map(Number)),
  )
}
if (marks.size !== panels.size || [...panels.keys()].some((k) => !marks.has(k)))
  throw Error('Repères de cadrage incomplets')
