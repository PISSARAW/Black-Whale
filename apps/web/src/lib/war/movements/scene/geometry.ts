import * as T from 'three'
import type { Point } from '../projection'
import type { Atlas } from '../model'

export type Plan = Atlas['plans'][string]
export function metres(p: Point) {
  return new T.Vector2((p.x - 500) * 0.35, (p.y - 300) * 0.35)
}

// Decode the two existing Ship geometry layers. Outlines use the chart frame,
// while doors and fixtures already use the walk's metre coordinates.
export function paths(path: string, chart = true) {
  return path
    .split('M')
    .slice(1)
    .map((group) =>
      group
        .replace('Z', '')
        .split('L')
        .map((pair) => {
          const [x, y] = pair.split(',').map(Number)
          return chart ? metres({ x, y }) : new T.Vector2(x, y)
        }),
    )
}

type Box = {
  x: number
  y: number
  z: number
  width: number
  height: number
  depth: number
  rotation: number
  tint: number
}
export class Solids {
  private readonly items: Box[] = []
  add(item: Box) {
    this.items.push(item)
  }
  build(material: T.Material, geometry: T.BufferGeometry = new T.BoxGeometry()) {
    const batch = new T.InstancedMesh(geometry, material, this.items.length)
    const temp = new T.Object3D()
    const color = new T.Color()
    this.items.forEach((v, i) => {
      temp.position.set(v.x, v.y, v.z)
      temp.rotation.y = v.rotation
      temp.scale.set(v.width, v.height, v.depth)
      temp.updateMatrix()
      batch.setMatrixAt(i, temp.matrix)
      batch.setColorAt(i, color.setHex(v.tint))
    })
    return batch
  }
}

export function plank(a: T.Vector2, b: T.Vector2) {
  const length = a.distanceTo(b)
  const rotation = Math.atan2(a.y - b.y, b.x - a.x)
  return (
    batch: Solids,
    dimensions: { y: number; depth: number; height: number; tint: number },
    strip?: { offset: number; width: number },
  ) => {
    const mid = a.clone().lerp(b, strip?.offset ?? 0.5)
    batch.add({ x: mid.x, z: mid.y, width: strip?.width ?? length, rotation, ...dimensions })
  }
}

export function slab(points: T.Vector2[][], material: T.Material) {
  const vertices: number[] = [],
    indices: number[] = []
  for (const polygon of points) {
    const triangles = T.ShapeUtils.triangulateShape(polygon, [])
    const start = vertices.length / 3
    for (const p of polygon) vertices.push(p.x, 0, p.y)
    for (const [a, b, c] of triangles) indices.push(a + start, c + start, b + start)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const uv = vertices.filter((_, i) => i % 3 !== 1).map((n) => n / 3.6)
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return new T.Mesh(geo, material)
}

export function texture(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  draw(canvas.getContext('2d')!)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

export function release(root: T.Object3D) {
  const materials = new Set<T.Material>()
  root.removeFromParent()
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return
    if (node instanceof T.InstancedMesh) node.dispose()
    if (!node.geometry.userData.sharedHuman) node.geometry.dispose()
    for (const m of [node.material].flat()) materials.add(m)
  })
  for (const material of materials) {
    if (material instanceof T.MeshStandardMaterial || material instanceof T.MeshBasicMaterial)
      material.map?.dispose()
    material.dispose()
  }
}
