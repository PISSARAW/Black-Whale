import * as T from 'three'
import type { Point } from '../../src/lib/scenery/princes/shots'

const fabric = new T.MeshStandardMaterial({ color: 0xe9ddc9, roughness: 0.88, side: T.DoubleSide })
const braid = new T.MeshStandardMaterial({ color: 0xb29973, roughness: 0.82, side: T.DoubleSide })
const thread = new T.MeshStandardMaterial({ color: 0x7d644b, roughness: 0.78 })
const cuffs = new T.MeshStandardMaterial({ color: 0x4c3a3b, roughness: 0.87 })

function surface(
  rows: readonly Point[],
  vertex: (row: Point, u: number) => Point,
  material: T.Material = fabric,
) {
  const across = 40
  const points: number[] = []
  const indices: number[] = []
  for (const [row, shape] of rows.entries()) {
    for (let column = 0; column <= across; column++) {
      points.push(...vertex(shape, column / across))
      if (row === 0 || column === 0) continue
      const current = row * (across + 1) + column
      const previous = current - across - 1
      indices.push(previous, previous - 1, current, previous - 1, current - 1, current)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new T.Mesh(geometry, material)
}

function embroidery(points: Point[], width: number) {
  const curve = new T.CatmullRomCurve3(points.map((point) => new T.Vector3(...point)))
  const vertices: number[] = []
  const triangles: number[] = []
  for (let i = 0; i <= 20; i++) {
    const { x, y, z } = curve.getPoint(i / 20)
    vertices.push(x - width, y, z, x + width, y, z)
    if (i > 0) triangles.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(triangles)
  geometry.computeVertexNormals()
  const band = new T.Mesh(geometry, braid)
  for (const t of [0.18, 0.37, 0.55, 0.73, 0.9]) {
    const center = curve.getPoint(t)
    const curl = Array.from({ length: 22 }, (_, i) => {
      const phase = i / 21
      const angle = Math.PI * phase * 2.45
      return center
        .clone()
        .add(
          new T.Vector3(
            width * phase * 0.8 * Math.cos(angle),
            width * phase * 1.02 * Math.sin(angle),
            0.0025,
          ),
        )
    })
    band.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(curl), 24, 0.00155, 4), thread))
  }
  return band
}

function sleeve(profile: Array<[number, number]>, material: T.Material) {
  const points = profile.map(([radius, y]) => new T.Vector2(radius, y))
  const mesh = new T.Mesh(new T.LatheGeometry(points, 28), material)
  mesh.scale.z = 1.07
  return mesh
}

export function dressCollector(root: T.Object3D) {
  const torso = root.getObjectByName('torso')!
  for (const part of torso.children) part.visible = false
  for (const name of [
    'hoodie-zipper',
    'hoodie-pocket',
    'hoodie-drawstrings',
    'tserriednich-bag-strap',
    'tserriednich-shoulder-bag',
  ]) {
    const part = root.getObjectByName(name)
    if (part) part.visible = false
  }
  const bodice = surface(
    [
      [0.35, 0.245, 0.12],
      [0.27, 0.27, 0.16],
      [0.14, 0.253, 0.174],
      [0.02, 0.21, 0.16],
      [-0.14, 0.224, 0.166],
    ],
    ([y, width, depth], u) => {
      const angle = u * Math.PI * 2
      const x = Math.sin(angle)
      const front = Math.cos(angle)
      const neckline =
        y === 0.35 && front > 0 ? 0.088 * (1 - T.MathUtils.smoothstep(Math.abs(x), 0.37, 0.64)) : 0
      return [x * width, y - neckline, front * depth + 0.012]
    },
  )
  const chest = surface(
    [
      [0.407, 0.067, 0.053],
      [0.35, 0.119, 0.091],
      [0.296, 0.128, 0.115],
      [0.254, 0.11, 0.128],
    ],
    ([y, width, depth], u) => {
      const x = u * 2 - 1
      return [x * width, y, depth + 0.013 * (1 - x * x)]
    },
    new T.MeshStandardMaterial({ color: 0xe6b79b, roughness: 0.83, side: T.DoubleSide }),
  )
  torso.add(bodice, chest)

  for (const side of [-1, 1]) {
    torso.add(
      embroidery(
        [
          [side * 0.133, 0.349, 0.126],
          [side * 0.128, 0.268, 0.156],
          [side * 0.121, 0.198, 0.178],
          [side * 0.096, 0.115, 0.188],
          [side * 0.057, 0.052, 0.187],
        ],
        0.026,
      ),
    )
    const shoulder = root.getObjectByName(side === -1 ? 'shoulder-left' : 'shoulder-right')!
    const elbow = shoulder.getObjectByName(side === -1 ? 'elbow-left' : 'elbow-right')!
    for (const part of shoulder.children) if (!part.name) part.visible = false
    for (const part of elbow.children) {
      if (!part.name || part.name === 'sleeve-cuff') part.visible = false
    }
    shoulder.add(
      sleeve(
        [
          [0.097, -0.382],
          [0.126, -0.27],
          [0.137, -0.11],
          [0.105, 0.05],
          [0.025, 0.092],
        ],
        fabric,
      ),
    )
    elbow.add(
      sleeve(
        [
          [0.056, -0.265],
          [0.078, -0.22],
          [0.103, -0.13],
          [0.122, -0.04],
          [0.1, 0.07],
        ],
        fabric,
      ),
      sleeve(
        [
          [0.049, -0.309],
          [0.054, -0.297],
          [0.062, -0.246],
        ],
        cuffs,
      ),
    )
    const hip = root.getObjectByName(side === -1 ? 'hip-left' : 'hip-right')!
    const knee = hip.getObjectByName(side === -1 ? 'knee-left' : 'knee-right')!
    // The full skirt replaces the trousers. Only the wrapped ankles and shoes sit below its hem.
    for (const part of [...hip.children, ...knee.children]) if (!part.name) part.visible = false
    knee.add(
      sleeve(
        [
          [0.054, -0.46],
          [0.065, -0.416],
          [0.057, -0.378],
          [0.069, -0.316],
        ],
        fabric,
      ),
    )
  }
  const pendant = new T.Mesh(new T.BoxGeometry(0.013, 0.042, 0.016), thread)
  pendant.position.set(0, 0.24, 0.18)
  torso.add(
    pendant,
    embroidery(
      [
        [0, 0.047, 0.187],
        [0, -0.045, 0.195],
        [0, -0.151, 0.211],
      ],
      0.032,
    ),
  )

  const skirt = surface(
    [
      [-0.123, 0.216, 0.153],
      [-0.21, 0.271, 0.246],
      [-0.33, 0.389, 0.5],
      [-0.405, 0.432, 0.598],
      [-0.55, 0.444, 0.589],
      [-0.71, 0.455, 0.543],
    ],
    ([y, width, depth], u) => {
      const x = u * 2 - 1
      const fall = T.MathUtils.smoothstep(-y, 0.23, 0.69)
      const fold = 0.028 * fall * Math.sin(17 * x + 2.5 * y)
      return [x * width, y - 0.057 * (1 - x * x) * fall, depth * (1 - 0.17 * x ** 4) + fold]
    },
  )
  torso.add(skirt)
}
