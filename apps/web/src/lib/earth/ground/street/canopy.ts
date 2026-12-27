import {
  CanvasTexture,
  Color,
  DoubleSide,
  InstancedMesh,
  IcosahedronGeometry,
  MeshStandardMaterial,
  Matrix4,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
  type Scene,
} from 'three'
import { hash } from '../../nature/field'

// A forked twig with shaded pairs of leaves. Alpha testing keeps depth correct
// when the camera passes under overlapping layers of the crown.
function twig(ctx: CanvasRenderingContext2D, index: number) {
  ctx.save()
  ctx.translate(128, 236 - index * 18)
  ctx.rotate((index % 2 ? 1 : -1) * (0.48 + hash(index, 41) * 0.88))
  ctx.strokeStyle = '#66513b'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(8, -48, 0, -103)
  ctx.stroke()
  for (let i = 0; i < 13; i++) {
    const seed = index * 13 + i
    const s = i % 2 ? 1 : -1
    ctx.save()
    ctx.translate(3 + s * 8, -10 - i * 7)
    ctx.rotate(s * (0.55 + hash(seed, 1) * 0.84))
    const light = 42 + hash(seed, 3) * 35
    ctx.fillStyle = 'hsl(' + (73 + hash(seed, 4) * 24) + ',39%,' + light + '%)'
    ctx.beginPath()
    ctx.moveTo(0, 1)
    ctx.bezierCurveTo(-13, -12, -6, -19, 0, -27)
    ctx.bezierCurveTo(7, -18, 11, -8, 0, 1)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}
function spray() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  for (let i = 0; i < 10; i++) twig(ctx, i)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
// Some imported city models group their crowns by paint instead of shape.
function foliage(mesh: InstancedMesh) {
  const material = mesh.material
  if (!(material instanceof MeshStandardMaterial)) return false
  if (material.userData.earthShape === 'leaf') return true
  const { r, g, b } = material.color
  return mesh.geometry instanceof IcosahedronGeometry && g > r * 1.2 && g > b * 1.2
}
function crowns(scene: Scene) {
  const list: Matrix4[] = []
  const matrix = new Matrix4()
  scene.updateMatrixWorld(true)
  scene.traverseVisible((o) => {
    if (!(o instanceof InstancedMesh) || !foliage(o)) return
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, matrix)
      matrix.premultiply(o.matrixWorld)
      const m = matrix.elements
      if (
        m[13] < 1.4 ||
        m[13] > 16 ||
        Math.hypot(m[12], m[14]) > 75 ||
        matrix.getMaxScaleOnAxis() < 0.65
      )
        continue
      list.push(matrix.clone())
    }
  })
  return list
    .sort(
      (a, b) =>
        Math.hypot(a.elements[12], a.elements[14]) - Math.hypot(b.elements[12], b.elements[14]),
    )
    .slice(0, 270)
}
const layers = 42
function scatter(batch: InstancedMesh, matrix: Matrix4, index: number) {
  const o = new Object3D(),
    radius = matrix.getMaxScaleOnAxis()
  const normal = new Vector3()
  for (let i = 0; i < layers; i++) {
    const n = index * layers + i
    const a = 2.39996 * i + index,
      y = ((i + 0.5) * 2) / layers - 1
    const r = Math.sqrt(1 - y * y)
    normal.set(r * Math.cos(a), y, r * Math.sin(a))
    o.position
      .copy(normal)
      .multiplyScalar(0.88 + 0.19 * hash(n, 7))
      .applyMatrix4(matrix)
    o.rotation.set(hash(n, 9) * 2 - 1, a + hash(n, 2) * 2, hash(n, 3) * 6.28)
    o.scale.setScalar(Math.min(1.37, radius * (0.58 + 0.42 * hash(n, 5))))
    o.updateMatrix()
    batch.setMatrixAt(n, o.matrix)
    batch.setColorAt(n, new Color(0x90b66c).multiplyScalar(0.88 + 0.42 * y + 0.39 * hash(n, 17)))
  }
}
export function canopy(scene: Scene) {
  if (typeof document === 'undefined') return
  const list = crowns(scene)
  if (!list.length) return
  const map = spray()
  if (!map) return
  const material = new MeshLambertMaterial({ map, side: DoubleSide, alphaTest: 0.39 })
  const batch = new InstancedMesh(new PlaneGeometry(), material, list.length * layers)
  list.forEach((matrix, i) => scatter(batch, matrix, i))
  batch.receiveShadow = true
  batch.name = 'street-canopy'
  scene.add(batch)
  return {
    frame(level: number) {
      batch.visible = level > 54
    },
    dispose() {
      batch.removeFromParent()
      batch.geometry.dispose()
      material.dispose()
      map.dispose()
      batch.dispose()
    },
  }
}
