import { grass } from './grass'
import * as T from 'three'
export type XYZ = [number, number, number]
type Item = { pos: XYZ; size: XYZ; color: number; rotation: XYZ | T.Quaternion }
export class Scenery {
  parts = {
    grass: [] as Item[],
    box: [] as Item[],
    leaf: [] as Item[],
    round: [] as Item[],
    pole: [] as Item[],
    cone: [] as Item[],
  }
  barriers: { x: number; z: number; w: number; d: number }[] = []
  block([x, z]: [number, number], [w, d]: [halfWidth: number, halfDepth: number]) {
    this.barriers.push({ x, z, w, d })
  }
  add(
    kind: keyof Scenery['parts'],
    pos: XYZ,
    {
      size,
      color,
      rotation = [0, 0, 0],
    }: { size: XYZ; color: number; rotation?: XYZ | T.Quaternion },
  ) {
    this.parts[kind].push({ pos, size, color, rotation })
  }
  beam(
    a: XYZ,
    b: XYZ,
    { radius: r, color: c, tip: end = r }: { radius: number; color: number; tip?: number },
  ) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a))
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize())
    this.add(
      end === r ? 'pole' : 'cone',
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      { size: [r, dir.length(), r], color: c, rotation: q },
    )
  }
  build(group: T.Group) {
    const geometries = {
      grass,
      box: () => new T.BoxGeometry(),
      leaf: () =>
        new T.IcosahedronGeometry(
          1,
          this.parts.leaf.length < 650 ? 2 : this.parts.leaf.length < 2800 ? 1 : 0,
        ),
      round: () => new T.DodecahedronGeometry(1),
      pole: () => new T.CylinderGeometry(1, 1, 1, 9),
      cone: () => new T.CylinderGeometry(0.13, 1, 1, 7),
    }
    const o = new T.Object3D()
    for (const key of Object.keys(geometries) as (keyof typeof geometries)[]) {
      const items = this.parts[key]
      if (!items.length) continue
      const mat = new T.MeshStandardMaterial({ roughness: key === 'leaf' ? 0.74 : 0.86 })
      if (key === 'grass') {
        mat.side = T.DoubleSide
        mat.vertexColors = true
      }
      mat.userData.earthShape = key
      const mesh = new T.InstancedMesh(geometries[key](), mat, items.length)
      items.forEach(({ pos, size, color, rotation }, i) => {
        o.position.set(...pos)
        o.scale.set(...size)
        if (Array.isArray(rotation)) o.rotation.set(...rotation, 'YXZ')
        else o.quaternion.copy(rotation)
        o.updateMatrix()
        mesh.setMatrixAt(i, o.matrix)
        mesh.setColorAt(i, new T.Color(color))
      })
      group.add(mesh)
    }
  }
}
