import * as T from 'three'
import { water } from '../whale/land'
import { type SetPiece, wood, cream, red, glass, iron, grove, hills, lawn, tau, hash } from './kit'
function lodge(p: SetPiece, [x, y, z]: [number, number, number], roof: number) {
  p.block([x, z], [4.4, 3.35])
  p.box([x, y + 2, z], [8, 5.1, 6], cream)
  for (let j = 0; j < 10; j++) p.box([x, y + 4.6 + j * 0.21, z], [8 - j * 0.8, 0.24, 6], cream)
  for (const i of [-1, 1]) {
    p.add('box', [x + i * 2.15, y + 5.52, z], {
      size: [5.3, 0.32, 7.44],
      color: roof,
      rotation: [0, 0, -i * 0.49],
    })
    p.box([x + i * 3.89, y + 2.2, z - 3], [0.23, 4.56, 0.23], wood)
    p.box([x + i * 2.5, y + 2.2, z - 3.1], [1.68, 1.9, 0.18], wood)
    p.box([x + i * 2.5, y + 2.2, z - 3.22], [1.43, 1.64, 0.1], glass)
    p.box([x + i * 2.5, y + 2.2, z - 3.3], [1.42, 0.09, 0.08], cream)
    p.box([x + i * 2.5, y + 2.2, z - 3.3], [0.09, 1.59, 0.08], cream)
    for (const k of [-1, 1])
      p.box([x + i * 2.5 + k * 0.99, y + 2.2, z - 3.16], [0.35, 1.91, 0.16], roof)
  }
  for (const h of [0.3, 4.38]) p.box([x, y + h, z], [8.2, 0.23, 6.21], wood)
  p.box([x, y + 1.52, z - 3.12], [1.95, 3.04, 0.23], wood)
  p.box([x, y + 1.43, z - 3.25], [1.62, 2.83, 0.08], 0x965e38)
  p.add('round', [x - 0.59, y + 1.44, z - 3.34], { size: [0.11, 0.11, 0.11], color: 0xffca63 })
  p.box([x + 2.4, y + 5.81, z + 0.9], [0.76, 2.86, 0.8], 0x925847)
}
function ship(p: SetPiece, x: number, z: number) {
  for (let i = -10; i <= 10; i++) {
    const w = 3.35 - i * i * 0.029
    p.box([x, 0.09, z + i], [w * 2, 3.8, 1.02], wood)
    p.box([x, 1.46, z + i], [w * 2 + 0.16, 0.19, 1.03], cream)
    p.box([x, 2, z + i], [w * 2 + 0.28, 0.19, 1.04], 0xb9844d)
  }
  for (const k of [-1, 1]) {
    const a = z + 4 * k
    p.beam([x, 2, a], [x, 18 + k, a], { radius: 0.16, color: wood })
    for (const h of [9, 14]) {
      p.beam([x, h, a - 3.6], [x, h, a + 3.6], { radius: 0.11, color: wood })
      for (let j = 0; j < 10; j++)
        p.box(
          [x + 0.53 * Math.sin(j * 0.33), h - 0.42 * j - 0.25, a],
          [0.15, 0.52, 6.46],
          j === 2 ? red : cream,
        )
    }
    p.box([x, 16.58 + k, a + 1.44], [0.08, 1.26, 3], 0xc74935)
    for (const side of [-1, 1])
      p.beam([x, 16, a], [x + side * 2.2, 2, z + side * 6], { radius: 0.046, color: iron })
  }
}
export function harbour(p: SetPiece) {
  const sea = water(false)
  sea.position.y = -1
  p.root.add(sea)
  p.box([0, -1.05, 29], [112, 2.1, 72], 0xcbb694)
  p.box([0, -0.17, -6.5], [112, 0.34, 1], 0x887b6a)
  p.limit = (x, z) =>
    (Math.abs(x) < 2.78 && z > -35 && z < 0) || (Math.abs(x) < 49 && z > -6.68 && z < 40)
  for (let j = 0; j < 66; j++) {
    const z = -7 - j * 0.43
    p.box([0, -0.17, z], [6, 0.34, 0.423], j % 3 ? 0xb57d4a : 0xbf915d)
    if (j % 8 === 0)
      for (const x of [-2.9, 2.9]) {
        p.add('pole', [x, -0.45, z], { size: [0.2, 3.2, 0.2], color: wood })
        p.add('pole', [x, 0.93, z], { size: [0.21, 0.17, 0.21], color: cream })
        if (j < 64) p.beam([x, 0.78, z], [x, 0.78, z - 3.44], { radius: 0.052, color: 0xe3cd8c })
      }
  }
  ship(p, -9, -18)
  ship(p, 12, -24)
  for (let i = -4; i <= 4; i++) if (i) lodge(p, [i * 9, 0, 9], i % 2 ? red : glass)
  for (const side of [-1, 1]) {
    p.box([side * 4, 4, 5], [1, 8, 1], wood)
    p.box([side * 4, 8, 5], [1.65, 0.42, 1.67], red)
  }
  p.box([0, 6.9, 5], [9, 1.73, 0.4], wood)
  p.sign([0, 6.9, 4.76], 'DÔLLÉ', { width: 8.4, bg: '#235669', fg: '#ffedba' })
  hills(p)
}
function hill(p: SetPiece) {
  p.floor = (x, z) => -Math.min(11, Math.max(0, Math.hypot(x, z - 5) - 12) * 0.36)
  const g = new T.PlaneGeometry(145, 145, 128, 128).rotateX(-Math.PI / 2)
  const pos = g.getAttribute('position'),
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i)
    pos.setY(i, p.floor(x, z))
    const c = new T.Color(Math.abs(x) < 2.1 && z < 4 ? 0xd9b47a : 0x88aa4b).multiplyScalar(
      0.82 + 0.26 * hash(i, 8),
    )
    colors.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  const ground = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }))
  ground.receiveShadow = true
  p.root.add(ground)
}
export function cedar(p: SetPiece) {
  hill(p)
  grove(p, (x, z) => Math.abs(x) < 16 || (z < -7 && Math.abs(x) < 27))
  lawn(p, (x, z) => Math.abs(x) < 2.2 || Math.hypot(x, z - 7) < 6)
  lodge(p, [0, 0, 6], 0x713b29)
  p.block([1, 14], [3, 3])
  p.add('pole', [1, 14, 14], { size: [2.65, 29, 2.65], color: 0x614431 })
  for (let i = 0; i < 32; i++) {
    const a = i * 2.4,
      r = 12 - i * 0.28,
      y = 16 + i * 0.66
    const x = 1 + r * Math.cos(a),
      z = 14 + r * Math.sin(a)
    p.beam([1, y - 4, 14], [x, y, z], { radius: 0.81, color: wood, tip: 0 })
    p.add('leaf', [x, y, z], {
      size: [r * 0.64, 3.8, r * 0.62],
      color: i % 2 ? 0x20503d : 0x367248,
      rotation: [0, a, 0],
    })
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    p.beam([1, 4, 14], [1 + Math.cos(a) * 7, 0, 14 + Math.sin(a) * 7], {
      radius: 1.22,
      color: wood,
      tip: 0,
    })
  }
  p.add('cone', [1, 37, 14], { size: [4.3, 11, 4.3], color: 0x396b38 })
  hills(p)
}
export function quiz(p: SetPiece) {
  p.base(0xc9a175)
  shutters(p)
  hills(p)
  for (const side of [-1, 1])
    for (let i = -3; i <= 3; i++) lodge(p, [side * 9.5, 0, i * 7.6], 0x5b4b42)
  for (let i = -5; i <= 5; i++) {
    p.box([i * 1.03, 2, 6], [1, 4, 0.34], i % 2 ? 0x795137 : 0x8e6643)
    p.box([i * 1.03, 4.1, 6], [1.04, 0.24, 0.8], iron)
  }
  p.block([0, 6], [6, 0.5])
  p.box([0, 4.9, 6], [12, 0.42, 2], 0x453636)
  for (const side of [-1, 1]) {
    p.box([side * 4.55, 2.5, 5], [0.45, 5, 0.46], wood)
    p.box([side * 3, 2.46, 4.75], [1.3, 3.32, 0.1], 0x963c26)
    p.sign([side * 3, 2.65, 4.67], side < 0 ? 'B' : 'A', {
      width: 1.22,
      bg: '#963c26',
      fg: '#fff2c4',
    })
  }
  p.box([0, 0.31, 3], [6, 0.62, 3], wood)
  p.block([0, 3], [3.1, 1.65])
  p.box([0, 1.12, 3], [1.8, 1, 1.3], red)
  p.box([0, 2.02, 3.6], [1.82, 1.9, 0.19], red)
  for (const side of [-1, 1]) p.box([side * 0.94, 1.48, 3], [0.22, 0.44, 1.46], 0xd79842)
}

function shutters(p: SetPiece) {
  for (const i of [-1, 1])
    for (let j = -3; j <= 3; j++) {
      const z = j * 7.6
      p.box([i * 5.42, 2.21, z], [0.17, 2.26, 2.66], wood)
      for (let k = 0; k < 8; k++) p.box([i * 5.3, 1.27 + k * 0.27, z], [0.15, 0.23, 2.51], 0x805939)
      for (const h of [0.39, 3.99]) p.box([i * 5.37, h, z], [0.31, 0.21, 6.16], wood)
      for (const t of [-1, 1]) p.box([i * 5.36, 2.18, z + t * 2.7], [0.24, 4.36, 0.18], wood)
      p.add('box', [i * 5.09, 3.63, z], {
        size: [0.9, 0.2, 3.25],
        color: 0x674331,
        rotation: [0, 0, i * 0.32],
      })
    }
  for (let j = 0; j < 3; j++) {
    const z = -2 - j * 6
    p.beam([-5.8, 5, z], [5.8, 5, z], { radius: 0.04, color: iron })
    for (let i = -5; i <= 5; i++)
      p.add('cone', [i * 0.97, 4.65, z], {
        size: [0.32, 0.68, 0.09],
        color: i % 2 ? red : cream,
        rotation: [0, 0, Math.PI],
      })
  }
}
