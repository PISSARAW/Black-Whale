import { cloudBelt } from './mist'
import * as T from 'three'
import { type SetPiece, hash, tau, tree, wood, cream, iron, glass } from '../exam/kit'
import { noise } from '../../nature/field'
import { smooth } from '../../urban/approach'

// A stylised volcanic profile, compressed to the ground viewer's local scale.
export function kukuru(p: SetPiece, z: number) {
  const rows = 48,
    cols = 120,
    vertices = [],
    colors = [],
    index = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = (tau * i) / cols,
        t = j / rows
      const folds = Math.sin(13 * a + t * 3) * 0.068 + Math.sin(31 * a - t * 2) * 0.036
      const r = (102 * Math.pow(1 - t, 1.3) + 12) * (1 + folds + 0.09 * noise(i * 0.083, t * 3))
      const y = t * 87 - 3 + (hash(i, j) - 0.5) * 1.8
      vertices.push(r * Math.sin(a), y, z + r * Math.cos(a))
      const color = new T.Color(0x235444)
        .lerp(new T.Color(0x3e3442), smooth(0.19, 0.62, t))
        .multiplyScalar(0.69 + noise(i * 0.31, t * 11) * 0.72)
      colors.push(color.r, color.g, color.b)
      if (j < rows) {
        const k = j * cols + i,
          next = j * cols + ((i + 1) % cols)
        index.push(k, next, k + cols, next, next + cols, k + cols)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  p.root.add(new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })))
  p.add('pole', [0, 82.6, z], { size: [12.68, 1, 12.68], color: 0x423e49 })
  cloudBelt(p, z)
}
export function coach(p: SetPiece, x: number, z: number) {
  p.block([x, z], [1.87, 5.6])
  p.box([x, 1.83, z], [3.3, 2.77, 10.48], 0xf3d79a)
  p.box([x, 3.28, z], [3.23, 0.22, 10.35], 0xe9b968)
  p.box([x, 1.12, z], [3.36, 0.53, 10.56], 0xa6322c)
  p.box([x, 2.28, z - 5.27], [2.98, 1.36, 0.09], 0x294654)
  p.box([x, 0.62, z - 5.34], [3.4, 0.25, 0.19], iron)
  p.box([x, 2.27, z - 5.33], [0.082, 1.42, 0.09], cream)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      p.box([x + s * 1.66, 2.32, z - 4.25 + j * 1.7], [0.06, 1.35, 1.51], glass)
    p.add('round', [x + s * 1.25, 1.1, z - 5.35], { size: [0.19, 0.19, 0.09], color: 0xffebbc })
    for (const k of [-1, 1]) {
      p.add('pole', [x + s * 1.55, 0.61, z + k * 3.63], {
        size: [0.62, 0.38, 0.62],
        color: 0x242934,
        rotation: [0, 0, Math.PI / 2],
      })
      p.add('pole', [x + s * 1.77, 0.61, z + k * 3.63], {
        size: [0.33, 0.09, 0.33],
        color: 0xaab3b4,
        rotation: [0, 0, Math.PI / 2],
      })
    }
  }
}
function village(p: SetPiece) {
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 3; j++) {
      if (!i) continue
      const x = i * 9,
        z = j * 10 - 8,
        y = p.floor(x, z),
        h = 3 + Math.floor(hash(i, j) * 3) * 2.65
      p.box([x, y + h / 2 - 0.48, z], [7.81, h + 1, 7.77], i % 2 ? 0xf0d4ae : 0xc7b9ac)
      p.block([x, z], [4.2, 4.24])
      for (const s of [-1, 1]) {
        p.add('box', [x + 2 * s, y + h + 0.92, z], {
          size: [4.89, 0.34, 8.52],
          color: j % 2 ? 0x435768 : 0x914936,
          rotation: [0, 0, -s * 0.44],
        })
        for (let k = 1.86; k < h; k += 2.65)
          p.box([x + s * 2.39, y + k, z - 3.93], [1.35, 1.56, 0.16], glass)
      }
      p.box([x, y + 1.23, z - 3.93], [1.73, 2.46, 0.17], wood)
      for (let k = 0; k < 8; k++)
        p.box([x, y + h + k * 0.24, z], [7.85 - k * 0.94, 0.26, 7.68], cream)
    }
}
function road(p: SetPiece) {
  const g = new T.PlaneGeometry(200, 190, 140, 160).rotateX(-Math.PI / 2),
    pos = g.getAttribute('position'),
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i)
    pos.setY(i, p.floor(x, z))
    const c = new T.Color(Math.abs(x) < 4.4 ? 0xb7aa8a : 0x68934a).multiplyScalar(
      0.75 + noise(x * 0.22, z * 0.21) * 0.48,
    )
    colors.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }))
  mesh.receiveShadow = true
  p.root.add(mesh)
}
export function region(p: SetPiece) {
  p.mist = 545
  p.floor = (_, z) => 19 * (1 - smooth(-54, -14, z))
  p.limit = (x, z) => Math.abs(x) < 45 && z > -67 && z < 57
  road(p)
  kukuru(p, 199)
  village(p)
  coach(p, -3, 23)
  p.sign([-3, 3.03, 17.66], 'DENTORA', { width: 2.4, bg: '#42332d', fg: '#fff3ce' })
  for (const x of [-1, 1]) {
    p.box([x * 4.68, 1.91, 17], [0.15, 3.82, 0.15], iron)
    p.block([x * 4.68, 17], [0.29, 0.29])
  }
  p.box([4.68, 3.41, 17], [3.55, 1.26, 0.15], iron)
  p.sign([4.68, 3.41, 16.9], 'DENTORA', { width: 3.44, bg: '#1d5359', fg: '#fff1d2' })
  forestEdge(p)
  railing(p)
}
function forestEdge(p: SetPiece) {
  for (let i = 0; i < 640; i++) {
    const x = hash(i, 4) * 164 - 82,
      z = hash(i, 17) * 156 - 65
    if (Math.abs(x) < 9 || (z < 20 && Math.abs(x) < 52) || (z > 32 && z < 64 && Math.abs(x) < 19))
      continue
    tree(p, [x, p.floor(x, z), z], 5 + hash(i, 6) * 8)
  }
  for (let i = 0; i < 95; i++) {
    const x = hash(i, 5) * 115 - 57,
      z = 65 + hash(i, 27) * 20
    tree(p, [x, 0, z], 3 + hash(i, 42) * 5)
  }
}
function railing(p: SetPiece) {
  for (const s of [-1, 1])
    for (let i = 0; i < 18; i++) {
      const z = -55 + i * 2.15,
        x = s * 4.51,
        y = p.floor(x, z)
      p.add('pole', [x, y + 0.56, z], { size: [0.09, 1.26, 0.09], color: wood })
      p.beam([x, y + 1, z], [x, p.floor(x, z + 2.15) + 1, z + 2.15], { radius: 0.064, color: wood })
    }
}
