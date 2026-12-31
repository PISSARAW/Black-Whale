import * as T from 'three'
import { type SetPiece, hash, grove, tau, tree } from '../exam/kit'
const stone = 0x59494a
function grotto(p: SetPiece) {
  for (let j = 0; j < 12; j++) {
    const z = 4 + j * 2
    for (let k = 0; k <= 10; k++) {
      const a = (k * Math.PI) / 10,
        r = 10 + hash(j, k)
      p.add('round', [r * Math.cos(a), r * Math.sin(a), z], {
        size: [3.3, 3.8, 3.5],
        color: k % 2 ? stone : 0x685751,
        rotation: [j, k, 0],
      })
    }
  }
  for (let i = -5; i <= 5; i++) p.add('leaf', [i * 2, 3, 26], { size: [4, 9, 4], color: stone })
  for (let j = 0; j < 6; j++)
    for (let k = -3; k <= 3; k++) {
      const x = k * 1.72,
        z = 6 + j * 2.7,
        y = 3.55 + hash(k, j) * 1.44
      p.beam([x, y, z], [x, 9, z], { radius: 0.085, color: 0x966453 })
      p.add('leaf', [x, y, z], { size: [0.67, 1.29, 0.71], color: j % 2 ? 0xb5c879 : 0xe9d296 })
      for (const s of [-1, 1])
        p.beam([x, y + 1.23, z], [x + s * 0.62, y, z], { radius: 0.058, color: stone })
    }
  p.box([0, 0.01, 14], [16, 0.045, 22], 0x735245)
  const glow = new T.PointLight(0xffb662, 46, 18)
  glow.position.set(0, 3.5, 15)
  p.root.add(glow)
}
export function beach(p: SetPiece) {
  p.base(0x2989a1, -0.17, 540)
  p.box([0, -0.32, 22], [154, 0.64, 82], 0xefd39a)
  p.limit = (x, z) => Math.abs(x) < 40 && z > -18.6 && z < 22 && (z < 1 || Math.abs(x) < 6.6)
  for (let j = 0; j < 170; j++) {
    const x = hash(j, 3) * 105 - 52,
      z = -19.2 - hash(j, 5) ** 2 * 19
    p.add('leaf', [x, -0.15, z], { size: [1 + hash(j, 6) * 3, 0.06, 0.22], color: 0xe8ffff })
  }
  for (let i = 0; i < 80; i++) {
    const x = (i % 2 ? 1 : -1) * (11 + hash(i, 8) * 39)
    p.add('leaf', [x, 1, 6 + hash(i, 7) * 15], {
      size: [7, 5 + hash(i, 2) * 9, 6],
      color: 0x696052,
      rotation: [0, i, 0],
    })
    tree(p, [x, 7, 10 + hash(i, 7) * 15], 10)
  }
  for (let i = 0; i < 46; i++) {
    const x = hash(i, 7) * 70 - 35,
      z = -16 + hash(i, 6) * 13
    p.add('round', [x, 0.04, z], { size: [0.39, 0.19, 0.28], color: i % 2 ? 0xa78a71 : 0xe5bc8a })
  }
  grotto(p)
}
export function nest(p: SetPiece) {
  p.base(0x69763a)
  grove(p, (x, z) => Math.hypot(x, z - 13) < 21 || Math.abs(x) < 13)
  p.block([0, 16], [12, 11])
  for (let j = 0; j < 25; j++) {
    const y = j * 1.75,
      r = 12 * (1 - (j / 26) ** 2)
    p.add('round', [Math.sin(j * 0.43), y, 16], {
      size: [r, 4, r],
      color: j % 3 ? 0x72422e : 0x89543b,
      rotation: [0, j * 0.63, 0],
    })
  }
  for (let i = 0; i < 340; i++) {
    const a = i * 0.108,
      y = i * 0.13,
      r = 12.3 * (1 - (y / 45) ** 2)
    p.add('leaf', [r * Math.sin(a) + Math.sin(y * 0.245), y, 16 + r * Math.cos(a)], {
      size: [1.84, 1.22, 1.7],
      color: i % 3 ? 0x975534 : 0xbf7945,
      rotation: [0, a, 0.27],
    })
  }
  for (let i = 0; i < 22; i++) {
    const a = (i * tau) / 22
    if (Math.sin(a) < -0.94) continue
    p.beam(
      [Math.cos(a) * 18, -0.34, 16 + Math.sin(a) * 18],
      [Math.cos(a) * 9, 13, 16 + Math.sin(a) * 9],
      { radius: 1.9, color: 0x603e2b, tip: 0 },
    )
  }
  p.add('round', [0, 3, 3.5], { size: [3.1, 5, 1.65], color: 0x2d1c25 })
  p.block([0, 3], [3.2, 1.7])
}
function crater(p: SetPiece) {
  const g = new T.PlaneGeometry(340, 340, 260, 260).rotateX(-Math.PI / 2)
  const pos = g.getAttribute('position'),
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i) - 3)
    const depth = Math.max(0, Math.min(1, (15 - r) / 6))
    pos.setY(i, -depth * 10)
    colors.push(
      ...new T.Color(0xb38b65)
        .multiplyScalar((1 - depth * 0.85) * (0.9 + 0.16 * hash(i, 8)))
        .toArray(),
    )
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  p.root.add(new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })))
}
export function range(p: SetPiece) {
  crater(p)
  p.mist = 205
  for (let j = 0; j < 76; j++) {
    const a = j * 2.4,
      r = 56 + hash(j, 44) * 55
    p.add('leaf', [Math.cos(a) * r, -2, Math.sin(a) * r], {
      size: [13, 7 + hash(j, 3) * 28, 13],
      color: j % 2 ? 0x906951 : 0xb18466,
      rotation: [0, a, 0],
    })
  }
  for (let j = 0; j < 100; j++) {
    const a = (j * tau) / 100,
      r = 14 + hash(j, 4) * 2
    p.add('round', [Math.cos(a) * r, 0.01, 3 + Math.sin(a) * r], {
      size: [1.3, hash(j, 4) * 0.75, 1.2],
      color: 0x6a483d,
    })
  }

  p.limit = (x, z) => Math.hypot(x, z - 3) > 16.8 && Math.abs(z) < 48 && Math.abs(x) < 45
  for (const s of [-1, 1]) {
    p.box([s * 15, 4, 36], [19, 8, 12], 0x736962)
    p.block([s * 15, 36], [9.8, 6.3])
    p.box([s * 15, 6, 29.8], [17, 1.44, 0.42], 0x282430)
    for (let i = 0; i < 7; i++) p.box([s * (8 + i * 2.2), 6, 29.5], [0.13, 1.5, 0.3], 0xaba197)
  }
  p.box([0, 5, 36], [12, 10, 12], 0x4c4947)
  p.block([0, 36], [6.4, 6.3])
  p.box([0, 3, 29.8], [9, 6, 0.45], 0x191c24)
}
