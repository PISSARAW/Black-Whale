import * as T from 'three'
export type XYZ = [number, number, number]
export type Parent = T.Object3D
export const pi = Math.PI
export function group(p: Parent, name: string, [x, y, z]: XYZ = [0, 0, 0]) {
  const g = new T.Group()
  g.name = name
  g.position.set(x, y, z)
  p.add(g)
  return g
}
const shapes = {
  box: new T.BoxGeometry(),
  oval: new T.SphereGeometry(1, 20, 14),
  rock: new T.DodecahedronGeometry(1, 0),
  leaf: new T.IcosahedronGeometry(1, 0),
  rod: new T.CylinderGeometry(1, 1, 1, 12),
  cone: new T.CylinderGeometry(0.56, 1, 1, 12),
  tip: new T.ConeGeometry(1, 1, 9),
}
const paints = new Map<number, T.MeshStandardMaterial>()
export function form(
  p: Parent,
  type: keyof typeof shapes,
  { colour: c, at: [x, y, z], size: [a, b, d] }: { colour: number; at: XYZ; size: XYZ },
) {
  if (!paints.has(c))
    paints.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: 0.89,
        flatShading: type === 'rock' || type === 'leaf',
      }),
    )
  const m = new T.Mesh(shapes[type], paints.get(c))
  m.position.set(x, y, z)
  m.scale.set(a, b, d)
  m.castShadow = m.receiveShadow = true
  p.add(m)
  return m
}
export function line(
  p: Parent,
  c: number,
  {
    from: a,
    to: b,
    radius: r,
    taper = false,
  }: { from: XYZ; to: XYZ; radius: number; taper?: boolean },
) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a))
  const m = form(p, taper ? 'cone' : 'rod', {
    colour: c,
    at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
    size: [r, v.length(), r],
  })
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return m
}
export function arc(p: Parent, c: number, { path, radius: r }: { path: XYZ[]; radius: number }) {
  for (let i = 1; i < path.length; i++) line(p, c, { from: path[i - 1], to: path[i], radius: r })
}
export function batch(p: T.Group) {
  const buckets = new Map<string, T.Mesh[]>()
  p.updateMatrixWorld(true)
  p.traverse((o) => {
    if (o instanceof T.Mesh) {
      const k = o.geometry.uuid + o.material.uuid
      if (!buckets.has(k)) buckets.set(k, [])
      buckets.get(k)!.push(o)
    }
  })
  const inv = p.matrixWorld.clone().invert()
  p.clear()
  for (const ms of buckets.values()) {
    const m = new T.InstancedMesh(ms[0].geometry, ms[0].material, ms.length)
    ms.forEach((v, i) => m.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, v.matrixWorld)))
    m.castShadow = m.receiveShadow = true
    p.add(m)
  }
}
