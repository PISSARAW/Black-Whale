import * as T from 'three'
import type { CostumeContext } from '../../src/lib/scenery/meteor-city/cast/castModel'

export type V = [number, number, number]
export type Host = T.Object3D

export function part(
  ...[parent, name, color, geometry, at = [0, 0, 0], flat = false]: [
    parent: Host,
    name: string,
    color: number,
    geometry: T.BufferGeometry,
    at?: V,
    flat?: boolean,
  ]
) {
  const options = { color, side: T.DoubleSide }
  const m = new T.Mesh(
    geometry,
    flat ? new T.MeshBasicMaterial(options) : new T.MeshLambertMaterial(options),
  )
  m.name = name
  m.position.set(...at)
  parent.add(m)
  return m
}
export function line(
  ...[parent, name, color, width, pts]: [
    parent: Host,
    name: string,
    color: number,
    width: number,
    pts: V[],
  ]
) {
  return part(
    parent,
    name,
    color,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
      Math.max(14, pts.length * 2),
      width,
      7,
    ),
  )
}
export function cloth(
  ...[p, name, c, rows, depth = 0.82]: [
    p: Host,
    name: string,
    c: number,
    rows: number[][],
    depth?: number,
  ]
) {
  const m = part(
    p,
    name,
    c,
    new T.LatheGeometry(
      rows.map(([y, r]) => new T.Vector2(r, y)),
      40,
    ),
  )
  m.scale.z = depth
  return m
}
// A lock has a rounded spine, two bevelled edges and a fine tip.
export function lock(
  ...[p, c, pts, width, side = false]: [p: Host, c: number, pts: V[], width: number, side?: boolean]
) {
  const path = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)))
  const verts: number[] = [],
    tri: number[] = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      mid = path.getPoint(t),
      tangent = path.getTangent(t)
    const across = new T.Vector3()
      .crossVectors(tangent, new T.Vector3(side ? Math.sign(mid.x) : 0, 0, side ? 0 : 1))
      .normalize()
    const normal = new T.Vector3().crossVectors(across, tangent).normalize()
    const r = width * (0.69 + 0.55 * Math.sin(t * Math.PI)) * (1 - t ** 3.25) + 0.0001
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      verts.push(
        ...mid
          .clone()
          .addScaledVector(across, Math.cos(a) * r)
          .addScaledVector(normal, Math.sin(a) * r * 0.38)
          .toArray(),
      )
      if (i) {
        const v = i * 8 + j,
          n = i * 8 + ((j + 1) % 8)
        tri.push(v - 8, n - 8, v, v, n - 8, n)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  part(p, 'Mèche', c, geo)
}
export function hair(head: Host, dark: boolean) {
  const g = head.getObjectByName('manga-layered-hair')!
  g.clear()
  g.scale.setScalar(1)
  const colors = dark
    ? [0x301b20, 0x422523, 0x29191c, 0x512f29]
    : [0xf3d573, 0xffe795, 0xe7be55, 0xffeda1]
  const cap = new T.SphereGeometry(1, 56, 25, 0, Math.PI * 2, 0, Math.PI * 0.89)
  const attr = cap.getAttribute('position')
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i),
      y = attr.getY(i),
      z = attr.getZ(i)
    const lift = T.MathUtils.smoothstep(z, 0.08, 0.77)
    const rise = lift * T.MathUtils.smoothstep(-y, -0.25, 0.78)
    const side = T.MathUtils.smoothstep(Math.abs(x), 0.31, 0.86)
    attr.setXYZ(
      i,
      x * (dark ? 0.235 : 0.222),
      0.063 +
        y * 0.244 +
        rise * 0.246 +
        (dark ? 0.114 * side * T.MathUtils.smoothstep(-y, 0.01, 0.64) : 0),
      z * 0.238 - 0.024,
    )
  }
  cap.computeVertexNormals()
  part(g, 'Calotte', colors[0], cap)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const a = 1.02 + j * 0.285,
        dx = s * Math.sin(a),
        dz = Math.cos(a)
      const end = dark ? -0.019 - 0.012 * Math.cos(j) : -0.112 - 0.052 * Math.sin(j * 2.15)
      lock(
        g,
        colors[(j + 1) % 3],
        [
          [dx * 0.109, 0.238, dz * 0.127 - 0.018],
          [dx * 0.201, 0.153, dz * 0.218 - 0.015],
          [dx * 0.213, 0.044, dz * 0.229 - 0.016],
          [dx * (dark ? 0.175 : 0.184), end, dz * 0.192 - 0.051],
        ],
        dark ? 0.046 : 0.051,
        Math.abs(dx) > 0.65,
      )
    }
    if (!dark) {
      lock(
        g,
        colors[1],
        [
          [s * 0.113, 0.211, 0.085],
          [s * 0.188, 0.132, 0.113],
          [s * 0.177, 0.01, 0.101],
          [s * 0.152, -0.165, 0.093],
        ],
        0.035,
        true,
      )
      lock(
        g,
        colors[0],
        [
          [s * 0.125, 0.203, 0.013],
          [s * 0.223, 0.117, 0.021],
          [s * 0.218, -0.044, 0.012],
          [s * 0.183, -0.147, -0.046],
        ],
        0.032,
        true,
      )
    }
  }
  const tips = dark
    ? [-0.187, -0.157, -0.119, -0.087, -0.048, -0.014, 0.028, 0.064, 0.092, 0.13, 0.177]
    : [-0.185, -0.152, -0.109, -0.072, -0.015, 0.031, 0.067, 0.115, 0.156, 0.198]
  tips.forEach((x, j) => {
    const end = (
      dark
        ? [0.012, 0.062, 0.083, 0.05, 0.059, 0.089, 0.056, 0.043, 0.075, 0.054, 0.017]
        : [-0.054, 0.015, 0.064, 0.04, 0.004, 0.058, 0.031, 0.072, 0.046, -0.016]
    )[j]
    const z = 0.207 - 0.085 * (x / 0.193) ** 2
    const sweep = dark ? 0.024 * Math.cos(j * 0.43) : 0.033 * Math.cos(j * 1.63) + 0.014
    lock(
      g,
      colors[[1, 0, 1, 2, 0, 1, 0, 1, 0, 2, 1][j]],
      [
        [x * 0.49 + 0.024, 0.251, 0.069],
        [x * 0.68 + 0.046, 0.188, z * 0.88 + 0.022],
        [x + sweep, 0.112, z + 0.012],
        [x, end, z - 0.003],
      ],
      dark ? 0.025 : 0.029,
    )
  })
  if (dark) {
    // The highlight follows the fringe, split where the locks change direction.
    for (const [a, b] of [
      [-1.22, -0.63],
      [-0.574, -0.22],
      [-0.164, 0.42],
      [0.477, 0.74],
      [0.81, 1.22],
    ]) {
      const pts: V[] = Array.from({ length: 12 }, (_, k) => {
        const t = a + ((b - a) * k) / 11
        return [0.237 * Math.sin(t), 0.163 + 0.009 * Math.sin(t * 8), 0.233 * Math.cos(t) - 0.005]
      })
      lock(g, 0x805448, pts, 0.009)
    }
    for (const s of [-1, 1]) {
      const ear = part(
        g,
        'Oreille',
        0xf2c5a3,
        new T.SphereGeometry(1, 16, 12),
        [s * 0.174, -0.038, 0.023],
        true,
      )
      ear.scale.set(0.031, 0.044, 0.024)
    }
  }
}
export function face({ rig }: CostumeContext, dark: boolean) {
  const h = rig.head
  h.scale.multiplyScalar(dark ? 1.14 : 1.115)
  hair(h, dark)
  for (const s of [-1, 1]) {
    const suffix = s < 0 ? 'left' : 'right'
    const eye = h.getObjectByName('face-eye-' + suffix)!
    eye.position.set(s * 0.068, 0.002, 0.175)
    eye.scale.set(dark ? 0.97 : 1.035, dark ? 1.22 : 1.28, 1)
    const pupil = eye.getObjectByName('eye-pupil')!
    pupil.scale.set(0.97, 1.16, 1)
    const tint = part(
      pupil,
      'Iris',
      dark ? 0x774938 : 0x51677b,
      new T.RingGeometry(0.012, 0.0185, 32),
      [0, 0, 0.0021],
      true,
    )
    tint.scale.y = 1.02
    const brow = h.getObjectByName('face-brow-' + suffix)!
    brow.position.y = 0.056
    brow.rotation.z = s * (dark ? -0.06 : 0.19)
    const glint = part(
      pupil,
      'Reflet',
      0xfff9df,
      new T.CircleGeometry(0.0048, 16),
      [-0.006, 0.009, 0.0035],
      true,
    )
    glint.scale.y = 1.25
  }
  const mouth = h.getObjectByName('face-mouth') as T.Mesh
  const corners = dark ? 0.045 : 0.032
  const curve = new T.QuadraticBezierCurve3(
    new T.Vector3(-corners, 0.003, -0.003),
    new T.Vector3(0, dark ? -0.018 : 0.008, 0.002),
    new T.Vector3(corners, 0.003, -0.003),
  )
  mouth.geometry = new T.TubeGeometry(curve, 24, 0.0026, 6)
  mouth.position.set(0, -0.093, 0.174)
}
