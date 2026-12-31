import {
  Shape,
  Mesh,
  MeshLambertMaterial,
  ExtrudeGeometry,
  Vector2,
  InstancedMesh,
  type PerspectiveCamera,
  type Group,
} from 'three'
import {
  coastlines,
  lake,
  atlasWidth,
  atlasHeight,
  groundScale,
  aspect,
  antokiba,
  masadora,
  dorias,
  limeiro,
  rubicuta,
  soufrabi,
  bunzen,
  aiai,
  port,
  terrainRoutes,
  type Point,
  type MapPoint,
} from '@black-whale/island-kit/geography'
import { inside } from '../../journey/coasts'
import { SetPiece, hash } from '../exam/kit'

// Use the detailed island atlas for the regional flyover. Its paper map
// and its walkable world use different scales along the north-south axis.
const unit = 0.051
function point({ x, y }: Point): MapPoint {
  return [
    (x / groundScale - atlasWidth / 2) * unit,
    (y / groundScale / aspect - atlasHeight / 2) * unit,
  ]
}
function plate(p: SetPiece, ring: MapPoint[], color: number) {
  const shape = new Shape(
    ring.map(([x, z]) => new Vector2((x - atlasWidth / 2) * unit, (atlasHeight / 2 - z) * unit)),
  )
  const geo = new ExtrudeGeometry(shape, { depth: 0.38, bevelEnabled: false })
  const land = new Mesh(geo, new MeshLambertMaterial({ color }))
  land.rotation.x = -Math.PI / 2
  land.position.y = -0.12
  p.root.add(land)
  return land
}
function roads(p: SetPiece) {
  for (const trail of terrainRoutes) {
    for (let i = 1; i < trail.length; i++) {
      const [x, z] = point(trail[i - 1]),
        [u, v] = point(trail[i])
      p.beam([x, 0.32, z], [u, 0.32, v], { radius: 0.065, color: 0xf1d893 })
    }
  }
}
function forests(p: SetPiece) {
  const mainland = coastlines.reduce((a, b) => (a.length > b.length ? a : b))
  for (let i = 0; i < 3200; i++) {
    const u = hash(i, 8) * atlasWidth,
      v = hash(i, 9) * atlasHeight
    if (!inside([u, v], mainland) || inside([u, v], lake)) continue
    const x = (u - atlasWidth / 2) * unit,
      z = (v - atlasHeight / 2) * unit
    const h = 0.16 + 0.72 * hash(i, 5)
    p.add('leaf', [x, 0.25, z], { size: [0.34, h, 0.36], color: i % 2 ? 0x47754f : 0x64984f })
  }
}
function settlements(p: SetPiece) {
  for (const town of [
    antokiba,
    masadora,
    dorias,
    limeiro,
    rubicuta,
    soufrabi,
    bunzen,
    aiai,
    port,
  ]) {
    const [x, z] = point(town)
    p.add('pole', [x, 0.49, z], { size: [0.68, 0.54, 0.68], color: 0xe8c491 })
    for (let j = 0; j < 5; j++) {
      const u = x + Math.sin(j * 2.4) * 0.43,
        v = z + Math.cos(j * 2.4) * 0.43
      p.box([u, 0.95, v], [0.32, 0.56, 0.32], 0xffe6bb)
      p.add('cone', [u, 1.43, v], {
        size: [0.34, 0.5, 0.34],
        color: town === masadora ? 0xcc4283 : 0xad4736,
      })
    }
  }
}
export function overview(group: Group, shore: Group) {
  const p = new SetPiece()
  for (const ring of coastlines) plate(p, ring, 0x9ab660)
  plate(p, lake, 0x37b9cd).position.y += 0.045
  forests(p)
  roads(p)
  settlements(p)
  p.build(p.root)
  const local = group.children.filter((o) => o === shore || o instanceof InstancedMesh)
  group.add(p.root)
  return (camera: PerspectiveCamera, height: number) => {
    const high = height > 29
    for (const o of local) o.visible = !high
    p.root.visible = high
    if (high) {
      camera.position.set(0, height, 0.01)
      camera.lookAt(0, 0, 0)
    }
  }
}
