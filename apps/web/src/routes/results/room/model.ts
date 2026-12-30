import * as T from 'three'

export type P = [number, number, number]
export type Tint = number | T.Material
export const ink = 0x201c2b,
  gold = 0xe9b864,
  cream = 0xfff3da,
  skin = 0xd99065
export function group(parent: T.Object3D, at: P = [0, 0, 0]) {
  const g = new T.Group()
  g.position.set(...at)
  parent.add(g)
  return g
}
export function mesh(
  parent: T.Object3D,
  shape: T.BufferGeometry,
  { color, at = [0, 0, 0] }: { color: Tint; at?: P },
) {
  const m =
    typeof color === 'number'
      ? new T.MeshStandardMaterial({ color, roughness: 0.72, side: T.DoubleSide })
      : color
  const obj = new T.Mesh(shape, m)
  obj.position.set(...at)
  parent.add(obj)
  return obj
}
export function oval(parent: T.Object3D, at: P, { size, color }: { size: P; color: Tint }) {
  const obj = mesh(parent, new T.SphereGeometry(1, 24, 16), { color, at })
  obj.scale.set(...size)
  return obj
}
export function line(parent: T.Object3D, pts: P[], { r, color }: { r: number; color: Tint }) {
  const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
  return mesh(parent, new T.TubeGeometry(curve, Math.max(6, pts.length * 4), r, 7, false), {
    color,
  })
}
export function ring(
  parent: T.Object3D,
  at: P,
  { r, width, color }: { r: number; width: number; color: Tint },
) {
  return mesh(parent, new T.TorusGeometry(r, width, 8, 48), { color, at })
}
export function panel(parent: T.Object3D, pts: P[], color: Tint) {
  const g = new T.BufferGeometry().setFromPoints(pts.map((p) => new T.Vector3(...p)))
  const indices = []
  for (let i = 2; i < pts.length; i++) indices.push(0, i - 1, i)
  g.setIndex(indices)
  g.computeVertexNormals()
  return mesh(parent, g, { color })
}
// Horizontal, elliptical cross-sections, specified from the chin or waist upwards.
export function form(parent: T.Object3D, rows: [number, number, number, number?][], color: Tint) {
  const pos: number[] = [],
    triangles: number[] = []
  const n = 36
  rows.forEach(([y, w, d, z = 0], i) => {
    for (let j = 0; j < n; j++) {
      const a = (2 * Math.PI * j) / n
      pos.push(Math.sin(a) * w, y, Math.cos(a) * d + z)
      if (!i) continue
      const k = (i - 1) * n + j,
        l = (i - 1) * n + ((j + 1) % n)
      triangles.push(k, l, k + n, l, l + n, k + n)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(triangles)
  g.computeVertexNormals()
  return mesh(parent, g, { color })
}
export function limb(
  parent: T.Object3D,
  [a, b]: [P, P],
  { ra, rb, color }: { ra: number; rb: number; color: Tint },
) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b)
  const obj = mesh(parent, new T.CylinderGeometry(rb, ra, start.distanceTo(end), 20), { color })
  obj.position.lerpVectors(start, end, 0.5)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize())
  return obj
}
