import {
  Mesh,
  SkinnedMesh,
  Matrix4,
  Matrix3,
  Vector3,
  Color,
  type MeshBasicMaterial,
  type BufferGeometry,
  type Group,
  type OrthographicCamera,
} from 'three'
type Surface = Mesh<BufferGeometry, MeshBasicMaterial>
const cache = new WeakMap<Surface, ReturnType<typeof meshData>>()
function meshData(p: Surface) {
  const g = p.geometry
  if (!g.attributes.normal) g.computeVertexNormals()
  const { position, normal, color } = g.attributes,
    m = p.material
  const count = position.count,
    buf = new Float32Array(count * 9)
  const v = new Vector3(),
    co = new Color()
  const base = m.color?.clone() ?? new Color(0x8597c2)
  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(position, i)
    if (p instanceof SkinnedMesh) p.applyBoneTransform(i, v)
    v.toArray(buf, i * 9)
    v.fromBufferAttribute(normal, i).toArray(buf, i * 9 + 3)
    co.copy(base)
    if (m.vertexColors && color) co.fromBufferAttribute(color, i).multiply(base)
    co.convertLinearToSRGB().toArray(buf, i * 9 + 6)
  }
  return { buf, index: g.index?.array, side: m.side }
}

// Fallback for phones and browsers with hardware acceleration switched off.
// Use the same meshes, camera and technique transforms, including face culling.
export function softwareFrame(stage: Group, camera: OrthographicCamera, canvas: HTMLCanvasElement) {
  const w = canvas.width,
    h = canvas.height
  const rgba = new Uint8ClampedArray(w * h * 4)
  const depth = new Float32Array(w * h).fill(100)
  const projection = new Matrix4().multiplyMatrices(
    camera.projectionMatrix,
    camera.matrixWorldInverse,
  )
  const nmat = new Matrix3()
  const pos = new Vector3(),
    norm = new Vector3()
  stage.updateMatrixWorld(true)
  const meshes: Surface[] = []
  stage.traverseVisible((p) => {
    if (p instanceof Mesh && p.material.opacity > 0.015) meshes.push(p)
  })
  meshes.sort(
    (a, b) =>
      Number(a.material.transparent) - Number(b.material.transparent) ||
      a.renderOrder - b.renderOrder,
  )
  for (const p of meshes) {
    let data = cache.get(p)
    if (!data) {
      data = meshData(p)
      cache.set(p, data)
    }
    const { buf, index, side } = data
    const mx = new Matrix4().multiplyMatrices(projection, p.matrixWorld)
    nmat.getNormalMatrix(new Matrix4().multiplyMatrices(camera.matrixWorldInverse, p.matrixWorld))
    const points = new Float32Array((buf.length / 9) * 6)
    const opacity = p.material.opacity
    function project() {
      for (let i = 0, j = 0; i < buf.length; i += 9, j += 6) {
        pos.fromArray(buf, i).applyMatrix4(mx)
        norm
          .fromArray(buf, i + 3)
          .applyMatrix3(nmat)
          .normalize()
        points[j] = ((pos.x + 1) * w) / 2
        points[j + 1] = ((1 - pos.y) * h) / 2
        points[j + 2] = pos.z
        const lambert = Math.max(0, -norm.x * 0.43 + norm.y * 0.69 + norm.z * 0.58)
        const light = 0.685 + 0.34 * lambert + 0.09 * norm.y
        const rim = Math.pow(1 - Math.abs(norm.z), 3) * (0.5 + 0.5 * norm.y) * 28
        const spec =
          Math.pow(Math.max(0, -norm.x * 0.246 + norm.y * 0.39 + norm.z * 0.887), 22) * 19
        for (let c = 0; c < 3; c++)
          points[j + 3 + c] = buf[i + 6 + c] * 255 * light + (rim + spec) * (side === 1 ? 0.08 : 1)
      }
    }
    project()
    function culled(det: number) {
      return Math.abs(det) < 0.00001 || (side === 1 && det < 0) || (side === 0 && det > 0)
    }
    function triangle(a: number, b: number, c: number) {
      const x0 = points[a],
        y0 = points[a + 1],
        x1 = points[b],
        y1 = points[b + 1],
        x2 = points[c],
        y2 = points[c + 1]
      const dx = x1 - x0,
        dy = y1 - y0,
        sx = x2 - x0,
        sy = y2 - y0,
        det = dx * sy - sx * dy
      if (culled(det)) return
      const xlo = Math.max(0, Math.ceil(Math.min(x0, x1, x2))),
        xhi = Math.min(w - 1, Math.floor(Math.max(x0, x1, x2)))
      const ylo = Math.max(0, Math.ceil(Math.min(y0, y1, y2))),
        yhi = Math.min(h - 1, Math.floor(Math.max(y0, y1, y2)))
      for (let y = ylo; y <= yhi; y++)
        for (let x = xlo; x <= xhi; x++) {
          const u = ((x - x0) * sy - (y - y0) * sx) / det
          if (u < 0) continue
          const v = ((y - y0) * dx - (x - x0) * dy) / det,
            l = 1 - u - v
          if (v < 0 || l < 0) continue
          const at = y * w + x,
            z = l * points[a + 2] + u * points[b + 2] + v * points[c + 2]
          if (z >= depth[at]) continue
          if (p.material.depthWrite !== false) depth[at] = z
          const o = at * 4,
            alpha = opacity + (rgba[o + 3] / 255) * (1 - opacity)
          for (let k = 0; k < 3; k++) {
            const channel = l * points[a + k + 3] + u * points[b + k + 3] + v * points[c + k + 3]
            rgba[o + k] = (channel * opacity + rgba[o + k] * (alpha - opacity)) / alpha
          }
          rgba[o + 3] = alpha * 255
        }
    }
    if (index) {
      for (let t = 0; t < index.length; t += 3)
        triangle(6 * index[t], 6 * index[t + 1], 6 * index[t + 2])
    } else {
      for (let a = 0; a < points.length; a += 18) triangle(a, a + 6, a + 12)
    }
  }
  canvas.getContext('2d')?.putImageData(new ImageData(rgba, w, h), 0, 0)
}
